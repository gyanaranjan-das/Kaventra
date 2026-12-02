'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ClientDeliverable,
  postClientDiscussionMessage,
  resolvePortalOrg,
  submitClientReviewDecision,
  usePortalBootstrap,
} from '../../../../../lib/portal-data';

type ProjectTab = 'overview' | 'timeline' | 'deliverables' | 'discussions' | 'updates';

export default function ClientProjectDetailsPage({
  params,
}: {
  params: { organizationSlug: string; projectId: string };
}) {
  const { data, refetch } = usePortalBootstrap();
  const org = resolvePortalOrg(data?.organizations, params.organizationSlug);
  const currentUser = data?.user || { fullName: 'Client Reviewer', clientAccount: org.clientAccountName };
  const accent = org.branding.accentColor || '#7042F5';

  const orgProjects = (data?.projects || []).filter((p) => p.organizationSlug === org.organizationSlug);
  const project =
    orgProjects.find((p) => p.id === params.projectId) ||
    orgProjects[0] || {
      id: params.projectId,
      organizationSlug: org.organizationSlug,
      name: 'Project',
      description: 'No active client-visible project details found yet.',
      status: 'In Progress' as const,
      progress: 0,
      startDate: 'TBD',
      dueDate: 'TBD',
      nextMilestone: 'TBD',
      nextMilestoneDue: 'TBD',
      lastUpdated: '',
      projectContact: org.organizationName,
    };

  const [activeTab, setActiveTab] = useState<ProjectTab>('overview');
  const [deliverables, setDeliverables] = useState<ClientDeliverable[]>([]);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [decisionMessage, setDecisionMessage] = useState('');

  const projectDiscussion = (data?.discussions || []).find((d) => d.projectId === project.id);
  const [messages, setMessages] = useState(projectDiscussion?.messages || []);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    setDeliverables((data?.deliverables || []).filter((d) => d.projectId === project.id));
    setMessages((data?.discussions || []).find((d) => d.projectId === project.id)?.messages || []);
  }, [data, project.id]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const tab = sp.get('tab') as ProjectTab | null;
      if (tab && ['overview', 'timeline', 'deliverables', 'discussions', 'updates'].includes(tab)) {
        setActiveTab(tab);
      }
    }
  }, []);

  const milestones = (data?.milestones || []).filter((m) => m.projectId === project.id);

  const handleReviewDecision = async (
    deliverableId: string,
    reviewCycleId: string | undefined,
    decision: 'APPROVED' | 'REVISION_REQUESTED'
  ) => {
    setSubmittingId(deliverableId);
    try {
      if (reviewCycleId) {
        await submitClientReviewDecision({
          reviewCycleId,
          decision,
          feedbackComment:
            feedbackNote ||
            (decision === 'APPROVED' ? 'Approved by client reviewer.' : 'Changes requested by client.'),
        });
      }
      setDeliverables((prev) =>
        prev.map((d) =>
          d.id === deliverableId
            ? { ...d, status: decision === 'APPROVED' ? 'Approved' : 'Changes Requested' }
            : d
        )
      );
      setDecisionMessage(
        decision === 'APPROVED'
          ? 'Deliverable approved. The organization team has been notified.'
          : 'Revision request submitted to the organization team.'
      );
      refetch();
    } catch (err) {
      setDecisionMessage(err instanceof Error ? err.message : 'Unable to submit review decision.');
    } finally {
      setFeedbackNote('');
      setSubmittingId(null);
      setTimeout(() => setDecisionMessage(''), 3500);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    const text = replyText.trim();
    setMessages((prev) => [
      ...prev,
      {
        id: `dm-${Date.now()}`,
        sender: currentUser.fullName,
        role: currentUser.clientAccount,
        time: 'Just now',
        text,
        isClient: true,
      },
    ]);
    setReplyText('');
    if (projectDiscussion?.id) {
      await postClientDiscussionMessage(projectDiscussion.id, text).catch(() => {});
      refetch();
    }
  };

  return (
    <div className="space-y-6">
      {/* Back to Projects Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#7C857E]">
        <Link href={`/o/${org.organizationSlug}/projects`} className="hover:text-[#202522] font-semibold">
          ← Back to Projects
        </Link>
        <span>/</span>
        <span className="text-[#202522] font-bold">{project.name}</span>
      </div>

      {/* Section 1 & 2: Project Header + Summary */}
      <div className="bg-white border border-[#E7EAE6] rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-[#202522] tracking-tight">{project.name}</h1>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EEF0EC] text-[#59615C]">
                {project.status}
              </span>
            </div>
            <p className="text-xs text-[#59615C] leading-relaxed">{project.description}</p>
          </div>

          <div className="text-xs text-right shrink-0">
            <div className="text-[#7C857E]">Project Contact</div>
            <div className="font-bold text-[#202522] mt-0.5">{project.projectContact}</div>
            <div className="text-[11px] text-[#7C857E]">{org.organizationName}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#E7EAE6] text-xs">
          <div>
            <div className="text-[#7C857E] mb-1">Approved Progress</div>
            <div className="font-bold text-[#202522]">{project.progress}%</div>
          </div>
          <div>
            <div className="text-[#7C857E] mb-1">Start Date</div>
            <div className="font-semibold text-[#202522]">{project.startDate}</div>
          </div>
          <div>
            <div className="text-[#7C857E] mb-1">Expected Completion</div>
            <div className="font-semibold text-[#202522]">{project.dueDate}</div>
          </div>
          <div>
            <div className="text-[#7C857E] mb-1">Next Milestone</div>
            <div className="font-semibold" style={{ color: accent }}>{project.nextMilestone}</div>
          </div>
        </div>

        {/* Section 3: Project Navigation Tabs */}
        <div className="flex flex-wrap gap-1 pt-2 border-t border-[#E7EAE6] text-xs font-semibold">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'timeline', label: 'Timeline' },
              { id: 'deliverables', label: 'Deliverables' },
              { id: 'discussions', label: 'Discussions' },
              { id: 'updates', label: 'Updates' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl transition ${
                activeTab === t.id
                  ? 'bg-[#202522] text-white font-bold'
                  : 'text-[#59615C] hover:bg-[#F1F3F0]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {decisionMessage && (
        <div className="p-3.5 rounded-xl bg-[#E8F5E9] border border-[#C8E6C9] text-[#1F8754] text-xs font-semibold">
          {decisionMessage}
        </div>
      )}

      {/* TAB A: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-[#E7EAE6] rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#202522]">Published Project Summary</h2>
            <p className="text-xs text-[#59615C] leading-relaxed">{project.description}</p>
            <div className="pt-2">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#59615C]">Overall Completion</span>
                <span className="text-[#202522]">{project.progress}%</span>
              </div>
              <div className="w-full bg-[#EEF0EC] rounded-full h-2">
                <div className="h-2 rounded-full" style={{ width: `${project.progress}%`, backgroundColor: accent }} />
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E7EAE6] rounded-2xl p-6 space-y-3">
            <h2 className="text-sm font-bold text-[#202522]">Deliverables Ready</h2>
            {deliverables.length === 0 ? (
              <p className="text-xs text-[#7C857E]">No deliverables published yet.</p>
            ) : (
              deliverables.map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-[#F6F7F4] border border-[#E7EAE6] text-xs space-y-1">
                  <div className="font-bold text-[#202522]">{d.title}</div>
                  <div className="text-[11px] text-[#59615C]">{d.version} • {d.status}</div>
                </div>
              ))
            )}
            <button
              onClick={() => setActiveTab('deliverables')}
              className="text-xs font-bold hover:underline"
              style={{ color: accent }}
            >
              Open Deliverables →
            </button>
          </div>
        </div>
      )}

      {/* TAB B: MILESTONES & TIMELINE */}
      {activeTab === 'timeline' && (
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-[#202522]">Published Milestones & Timeline</h2>
          {milestones.length === 0 ? (
            <p className="text-xs text-[#7C857E]">No milestones published for this project yet.</p>
          ) : (
            <div className="space-y-3">
              {milestones.map((m) => (
                <div key={m.id} className="p-4 rounded-xl border border-[#E7EAE6] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[#202522]">{m.title}</div>
                    <div className="text-[11px] text-[#59615C] mt-0.5">{m.description}</div>
                  </div>
                  <div className="text-right text-xs">
                    <div className="font-semibold text-[#202522]">{m.dueDate}</div>
                    <span className="inline-block mt-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#EEF0EC] text-[#59615C]">
                      {m.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB C: DELIVERABLES */}
      {activeTab === 'deliverables' && (
        <div className="space-y-4">
          {deliverables.length === 0 ? (
            <div className="bg-white border border-[#E7EAE6] rounded-2xl p-8 text-center text-xs text-[#7C857E]">
              No deliverables have been published for this project yet.
            </div>
          ) : (
            deliverables.map((d) => (
              <div key={d.id} className="bg-white border border-[#E7EAE6] rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-base font-bold text-[#202522]">{d.title}</h3>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          d.status === 'Approved'
                            ? 'bg-[#E8F5E9] text-[#1F8754]'
                            : d.status === 'Changes Requested'
                            ? 'bg-[#FFEBEE] text-[#C43D42]'
                            : 'bg-[#E9EDFF] text-[#2446C9]'
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>
                    <div className="text-xs text-[#7C857E] mt-1">
                      {d.version} • {d.fileType} ({d.fileSize}) • Submitted {d.submittedAt}
                    </div>
                    <p className="text-xs text-[#59615C] mt-2">{d.notes}</p>
                  </div>

                  <button
                    onClick={() => setDecisionMessage(`Preparing secure download for ${d.title}...`)}
                    className="px-3.5 py-2 rounded-xl border border-[#D7DDD7] text-xs font-semibold text-[#202522] hover:bg-[#F1F3F0]"
                  >
                    Download ({d.fileSize})
                  </button>
                </div>

                {d.status === 'Awaiting Review' && (
                  <div className="pt-4 border-t border-[#E7EAE6] space-y-3">
                    <textarea
                      value={feedbackNote}
                      onChange={(e) => setFeedbackNote(e.target.value)}
                      placeholder="Add optional review notes or requested changes..."
                      className="w-full p-3 rounded-xl border border-[#D7DDD7] text-xs text-[#202522] h-20 focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        disabled={submittingId === d.id}
                        onClick={() => handleReviewDecision(d.id, d.reviewCycleId, 'REVISION_REQUESTED')}
                        className="px-4 py-2 rounded-xl border border-[#D7DDD7] text-xs font-semibold text-[#59615C] hover:bg-[#F1F3F0]"
                      >
                        Request Changes
                      </button>
                      <button
                        disabled={submittingId === d.id}
                        onClick={() => handleReviewDecision(d.id, d.reviewCycleId, 'APPROVED')}
                        className="px-4 py-2 rounded-xl text-white text-xs font-semibold"
                        style={{ backgroundColor: accent }}
                      >
                        {submittingId === d.id ? 'Submitting...' : 'Approve Deliverable'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB D: DISCUSSIONS */}
      {activeTab === 'discussions' && (
        <div className="bg-white border border-[#E7EAE6] rounded-2xl overflow-hidden flex flex-col h-[460px]">
          <div className="p-4 border-b border-[#E7EAE6]">
            <h2 className="text-sm font-bold text-[#202522]">Client-Visible Project Discussion</h2>
          </div>
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.length === 0 ? (
              <p className="text-xs text-[#7C857E] text-center py-8">No messages in this project discussion yet.</p>
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`flex flex-col ${m.isClient ? 'items-end' : 'items-start'}`}>
                  <div className="text-[11px] text-[#7C857E] mb-1">
                    <span className="font-bold text-[#202522]">{m.sender}</span> • {m.time}
                  </div>
                  <div
                    className={`p-3 rounded-2xl text-xs max-w-md ${
                      m.isClient
                        ? 'bg-[#202522] text-white'
                        : 'bg-[#F6F7F4] border border-[#E7EAE6] text-[#202522]'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))
            )}
          </div>
          <form onSubmit={handleSendReply} className="p-3 border-t border-[#E7EAE6] flex gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a message to the project team..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#D7DDD7] text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-white text-xs font-semibold"
              style={{ backgroundColor: accent }}
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* TAB E: PUBLISHED UPDATES */}
      {activeTab === 'updates' && (
        <div className="bg-white border border-[#E7EAE6] rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-[#202522]">Published Project Updates</h2>
          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#F6F7F4] border border-[#E7EAE6]">
              <div className="font-bold text-[#202522]">Deliverable submitted for review</div>
              <div className="text-[#59615C] mt-0.5">Brand Architecture & UI Design Kit (v2.1) published.</div>
              <div className="text-[10px] text-[#7C857E] mt-1">2 hours ago</div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F7F4] border border-[#E7EAE6]">
              <div className="font-bold text-[#202522]">Project progress updated to {project.progress}%</div>
              <div className="text-[#59615C] mt-0.5">Next milestone: {project.nextMilestone} ({project.nextMilestoneDue}).</div>
              <div className="text-[10px] text-[#7C857E] mt-1">Yesterday</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
