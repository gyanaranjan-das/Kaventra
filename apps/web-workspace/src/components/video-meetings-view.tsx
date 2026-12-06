'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface ScheduledMeeting {
  id: string;
  title: string;
  dateTime: string;
  durationMinutes: number;
  host: string;
  participants: string;
  meetingUrl?: string;
  status: 'SCHEDULED' | 'LIVE' | 'ENDED';
}

export interface MeetingRecording {
  id: string;
  title: string;
  recordedAt: string;
  sizeLabel: string;
  url: string;
}

interface VideoMeetingsViewProps {
  workspaceId: string;
  currentUserName: string;
  teamMembers?: Array<{ id: string; displayName: string; email: string }>;
}

export function VideoMeetingsView({
  workspaceId,
  currentUserName,
  teamMembers = [],
}: VideoMeetingsViewProps) {
  const storageKey = `kaventra:meetings:${workspaceId}`;
  const [meetings, setMeetings] = useState<ScheduledMeeting[]>([]);
  const [recordings, setRecordings] = useState<MeetingRecording[]>([]);

  const [showSchedule, setShowSchedule] = useState(false);
  const [title, setTitle] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [participants, setParticipants] = useState('');
  const [meetingUrl, setMeetingUrl] = useState('');

  // Active call state
  const [activeMeeting, setActiveMeeting] = useState<ScheduledMeeting | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setMeetings(parsed);
      }
    } catch {}
  }, [storageKey]);

  const persistMeetings = (next: ScheduledMeeting[]) => {
    setMeetings(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  };

  const stopAllStreams = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;
    screenStreamRef.current = null;
    setScreenSharing(false);
    setIsRecording(false);
  };

  useEffect(() => {
    return () => stopAllStreams();
  }, []);

  const startCall = async (meeting: ScheduledMeeting) => {
    setMediaError(null);
    setActiveMeeting(meeting);
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        mediaStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setMicOn(true);
        setCamOn(true);
      }
    } catch {
      setMediaError('Camera or microphone permission unavailable — joined in audio/listen-ready mode.');
      setCamOn(false);
    }
  };

  const toggleMic = () => {
    const tracks = mediaStreamRef.current?.getAudioTracks() || [];
    const next = !micOn;
    tracks.forEach((t) => {
      t.enabled = next;
    });
    setMicOn(next);
  };

  const toggleCam = () => {
    const tracks = mediaStreamRef.current?.getVideoTracks() || [];
    const next = !camOn;
    tracks.forEach((t) => {
      t.enabled = next;
    });
    setCamOn(next);
  };

  const toggleScreenShare = async () => {
    if (screenSharing) {
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
      setScreenSharing(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      screenStreamRef.current = stream;
      if (screenVideoRef.current) {
        screenVideoRef.current.srcObject = stream;
      }
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        setScreenSharing(false);
        screenStreamRef.current = null;
      });
      setScreenSharing(true);
    } catch {
      setMediaError('Screen sharing was cancelled or is not supported in this browser.');
    }
  };

  const toggleRecording = () => {
    if (isRecording && recorderRef.current) {
      recorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    const targetStream = screenStreamRef.current || mediaStreamRef.current;
    if (!targetStream || typeof MediaRecorder === 'undefined') {
      setMediaError('Enable camera, microphone, or screen share before recording.');
      return;
    }

    recordedChunksRef.current = [];
    const recorder = new MediaRecorder(targetStream);
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) recordedChunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const sizeKb = Math.max(1, Math.round(blob.size / 1024));
      setRecordings((prev) => [
        {
          id: `rec-${Date.now()}`,
          title: activeMeeting?.title || 'Workspace Meeting Recording',
          recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sizeLabel: sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
          url,
        },
        ...prev,
      ]);
    };
    recorder.start();
    recorderRef.current = recorder;
    setIsRecording(true);
  };

  const leaveCall = () => {
    stopAllStreams();
    setActiveMeeting(null);
  };

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: ScheduledMeeting = {
      id: `mtg-${Date.now()}`,
      title: title.trim(),
      dateTime: dateTime || new Date(Date.now() + 3600000).toISOString().slice(0, 16),
      durationMinutes,
      host: currentUserName,
      participants: participants.trim() || `${teamMembers.length || 1} workspace members`,
      meetingUrl: meetingUrl.trim() || undefined,
      status: 'SCHEDULED',
    };
    persistMeetings([item, ...meetings]);
    setTitle('');
    setDateTime('');
    setParticipants('');
    setMeetingUrl('');
    setShowSchedule(false);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Video Meetings</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Host audio/video calls, share your screen, record sessions, and schedule team meetings.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {(process.env.NEXT_PUBLIC_CAL_BOOKING_URL || process.env.NEXT_PUBLIC_CAL_URL) && (
            <a
              href={process.env.NEXT_PUBLIC_CAL_BOOKING_URL || process.env.NEXT_PUBLIC_CAL_URL}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-700"
            >
              Book via Cal.com
            </a>
          )}
          <button
            type="button"
            onClick={() => setShowSchedule(true)}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Schedule Meeting
          </button>
          <button
            type="button"
            onClick={() =>
              startCall({
                id: `instant-${Date.now()}`,
                title: 'Instant Team Huddle',
                dateTime: new Date().toISOString(),
                durationMinutes: 30,
                host: currentUserName,
                participants: `${teamMembers.length || 1} workspace members`,
                status: 'LIVE',
              })
            }
            className="px-4 py-2 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white text-xs font-semibold cursor-pointer"
          >
            Start Instant Meeting
          </button>
        </div>
      </div>

      {/* Active Call Stage */}
      {activeMeeting && (
        <div className="bg-slate-950 text-white rounded-2xl p-5 border border-slate-800 shadow-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm font-bold">{activeMeeting.title}</span>
              {isRecording && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold">
                  ● REC
                </span>
              )}
            </div>
            <span className="text-xs text-slate-400">Host: {activeMeeting.host}</span>
          </div>

          {mediaError && (
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
              {mediaError}
            </div>
          )}

          <div className={`grid gap-4 ${screenSharing ? 'grid-cols-1 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
            {screenSharing && (
              <div className="lg:col-span-2 bg-slate-900 rounded-xl overflow-hidden border border-slate-800 aspect-video flex items-center justify-center">
                <video ref={screenVideoRef} autoPlay playsInline className="w-full h-full object-contain" />
              </div>
            )}
            <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-800 aspect-video relative flex items-center justify-center">
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className={`w-full h-full object-cover ${camOn ? 'block' : 'hidden'}`}
              />
              {!camOn && (
                <div className="w-16 h-16 rounded-full bg-[#7042F5] text-white font-bold text-lg flex items-center justify-center">
                  {currentUserName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <span className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded-md bg-black/60 text-[11px] font-medium">
                {currentUserName} (You) {!micOn && '• Muted'}
              </span>
            </div>
          </div>

          {/* Call Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={toggleMic}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                micOn ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-rose-600 text-white'
              }`}
            >
              {micOn ? 'Mute Mic' : 'Unmute Mic'}
            </button>
            <button
              type="button"
              onClick={toggleCam}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                camOn ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-rose-600 text-white'
              }`}
            >
              {camOn ? 'Stop Video' : 'Start Video'}
            </button>
            <button
              type="button"
              onClick={toggleScreenShare}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                screenSharing ? 'bg-indigo-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'
              }`}
            >
              {screenSharing ? 'Stop Sharing' : 'Share Screen'}
            </button>
            <button
              type="button"
              onClick={toggleRecording}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                isRecording ? 'bg-rose-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'
              }`}
            >
              {isRecording ? 'Stop Recording' : 'Record'}
            </button>
            <button
              type="button"
              onClick={leaveCall}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
            >
              Leave Call
            </button>
          </div>
        </div>
      )}

      {/* Scheduled Meetings & Recordings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Scheduled Meetings</h2>
          {meetings.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No meetings scheduled yet. Click <strong>Schedule Meeting</strong> or <strong>Start Instant Meeting</strong>.
            </div>
          ) : (
            <div className="space-y-3">
              {meetings.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{m.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {new Date(m.dateTime).toLocaleString()} • {m.durationMinutes} min • {m.participants}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {m.meetingUrl && /^https?:\/\//i.test(m.meetingUrl) && (
                      <a
                        href={m.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl border border-[#7042F5]/30 bg-[#EDE7FF]/50 hover:bg-[#EDE7FF] text-[#5425DC] text-xs font-semibold transition"
                      >
                        Open External Link
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => startCall(m)}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      Join Call
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Meeting Recordings</h2>
          {recordings.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Recordings captured during meetings will appear here for download.
            </div>
          ) : (
            <div className="space-y-2.5">
              {recordings.map((rec) => (
                <div key={rec.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">{rec.title}</div>
                    <div className="text-[11px] text-slate-500">{rec.recordedAt} • {rec.sizeLabel}</div>
                  </div>
                  <a
                    href={rec.url}
                    download={`${rec.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webm`}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-indigo-600 hover:bg-indigo-50 shrink-0"
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Schedule Modal */}
      {showSchedule && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSchedule(false);
          }}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form onSubmit={handleSchedule} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Schedule Team Meeting</h3>
              <button type="button" onClick={() => setShowSchedule(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">✕</button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Meeting Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter meeting title"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  value={dateTime}
                  onChange={(e) => setDateTime(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (min)</label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white"
                >
                  <option value={15}>15 min</option>
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Participants / Channel</label>
              <input
                type="text"
                value={participants}
                onChange={(e) => setParticipants(e.target.value)}
                placeholder="Enter participant names or channel"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">External Meeting Link (Optional)</label>
              <input
                type="url"
                value={meetingUrl}
                onChange={(e) => setMeetingUrl(e.target.value)}
                placeholder="Enter Google Meet, Zoom, or Cal.com URL"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSchedule(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] text-white text-xs font-semibold cursor-pointer"
              >
                Save Meeting
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
