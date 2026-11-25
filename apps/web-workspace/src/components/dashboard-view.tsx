'use client';

import React, { useState } from 'react';
import { Badge, Button } from '@tavryqo/ui';

interface DashboardViewProps {
  onOpenProjectWorkspace: (projectId?: string) => void;
  onOpenMyTasks: () => void;
  onOpenNewProjectModal: () => void;
}

export function DashboardView({
  onOpenProjectWorkspace,
  onOpenMyTasks,
  onOpenNewProjectModal,
}: DashboardViewProps) {
  const [taskFilter, setTaskFilter] = useState<'today' | 'tomorrow' | 'upcoming'>('today');
  const [scheduleFilter, setScheduleFilter] = useState<'meetings' | 'task'>('meetings');

  // Interactive task completion states
  const [tasks, setTasks] = useState([
    {
      id: 't-01',
      title: 'Mobile App Redesign',
      deadline: 'Jan 15, 2026',
      status: 'In Progress',
      completed: false,
      filter: 'today',
      avatars: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces'],
    },
    {
      id: 't-02',
      title: 'Wireframe design',
      deadline: 'Jan 15, 2026',
      status: 'In Progress',
      completed: false,
      filter: 'today',
      avatars: ['https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces'],
    },
    {
      id: 't-03',
      title: 'Credit Report Website',
      deadline: 'Jan 15, 2026',
      status: 'In Progress',
      completed: false,
      filter: 'today',
      avatars: ['https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces'],
    },
    {
      id: 't-04',
      title: 'Design System Component Audit',
      deadline: 'Jan 16, 2026',
      status: 'In Progress',
      completed: false,
      filter: 'tomorrow',
      avatars: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces'],
    },
    {
      id: 't-05',
      title: 'Client Portal Deliverable Verification',
      deadline: 'Jan 20, 2026',
      status: 'Review',
      completed: false,
      filter: 'upcoming',
      avatars: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces'],
    },
  ]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  };

  const filteredTasks = tasks.filter((t) => t.filter === taskFilter);

  // Active Projects
  const activeProjects = [
    {
      id: 'p-apollo',
      name: 'Mobile App Redesign',
      status: 'In Progress',
      description: 'The goal of this project was to redesign an existing mobile application to improve usability, visual clarity, and client onboarding.',
      deadline: 'Jan 15, 2026',
      progress: 65,
      subtasks: 14,
      activities: 123,
      avatars: [
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
      ],
    },
    {
      id: 'p-web',
      name: 'Website Design',
      status: 'In Progress',
      description: 'The goal of this project was to redesign an existing website application to improve usability, visual clarity, and responsiveness.',
      deadline: 'Jan 15, 2026',
      progress: 65,
      subtasks: 8,
      activities: 84,
      avatars: [
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces',
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
      ],
    },
  ];

  // Team Members
  const teamMembers = [
    {
      name: 'Esther Howard',
      email: 'estherhroe@gmail.com',
      role: 'Data Analyst Lead',
      status: 'Online',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=64&h=64&fit=crop&crop=faces',
    },
    {
      name: 'Leslie Alexander',
      email: 'lesliealex@gmail.com',
      role: 'Product Executive',
      status: 'Online',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces',
    },
    {
      name: 'Kristin Watson',
      email: 'kristinwatson@gmail.com',
      role: 'Interaction Designer',
      status: 'Online',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=64&h=64&fit=crop&crop=faces',
    },
    {
      name: 'Jane Cooper',
      email: 'janecooper@gmail.com',
      role: 'Design Lead',
      status: 'Online',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Overview Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Overview</h1>
          <p className="text-xs text-slate-500 font-medium">Welcome back, Gyan • Workspace overview and current sprint progress</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenNewProjectModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold text-sm shadow-sm transition-all hover:shadow"
          >
            <span>+</span>
            <span>New Project</span>
          </button>
          <button className="w-10 h-10 rounded-full border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-600 transition">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </button>
          <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces"
              alt="Gyan Profile"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* 4 Metric KPI Summary Cards (Matching Image 1) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Projects */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </span>
              <span className="text-xs font-semibold text-slate-500">Total Projects</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">12</div>
            <div className="text-[11px] text-slate-400 mt-1">from last month</div>
          </div>
        </div>

        {/* Card 2: In Progress */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </span>
              <span className="text-xs font-semibold text-slate-500">In Progress</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">7</div>
            <div className="text-[11px] text-slate-400 mt-1">from last month</div>
          </div>
        </div>

        {/* Card 3: Completed */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <span className="text-xs font-semibold text-slate-500">Completed</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">3</div>
            <div className="text-[11px] text-slate-400 mt-1">from last month</div>
          </div>
        </div>

        {/* Card 4: Overdue */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                </svg>
              </span>
              <span className="text-xs font-semibold text-slate-500">Overdue</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">1</div>
            <div className="text-[11px] text-slate-400 mt-1">from last month</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Left 2/3 Content, Right 1/3 Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Project Overview Cards */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Project Overview</h2>
              <button className="text-slate-400 hover:text-slate-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeProjects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => onOpenProjectWorkspace(proj.id)}
                  className="cursor-pointer border border-slate-200/80 hover:border-indigo-300 rounded-xl p-4 transition-all hover:shadow-sm group bg-white"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-orange-600">{proj.status}</span>
                    <span className="text-slate-400 group-hover:text-slate-600">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition mb-1">
                    {proj.name}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                    {proj.description}
                  </p>

                  <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-3">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Deadline: {proj.deadline}</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center text-xs font-semibold mb-1">
                      <span className="text-slate-500">Progress</span>
                      <span className="text-slate-900">{proj.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full transition-all"
                        style={{ width: `${proj.progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Footer Avatars & Counts */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div className="flex -space-x-1.5">
                      {proj.avatars.map((av, idx) => (
                        <img
                          key={idx}
                          src={av}
                          alt="Assignee"
                          className="w-6 h-6 rounded-full border-2 border-white object-cover"
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <span>{proj.subtasks} subtasks</span>
                      <span>{proj.activities} activities</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* My Tasks Section */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <h2 className="text-base font-bold text-slate-900">My Tasks</h2>
                <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600">
                  <button
                    onClick={() => setTaskFilter('today')}
                    className={`px-3 py-1 rounded-md transition ${taskFilter === 'today' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'hover:text-slate-900'}`}
                  >
                    Today
                  </button>
                  <button
                    onClick={() => setTaskFilter('tomorrow')}
                    className={`px-3 py-1 rounded-md transition ${taskFilter === 'tomorrow' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'hover:text-slate-900'}`}
                  >
                    Tomorrow
                  </button>
                  <button
                    onClick={() => setTaskFilter('upcoming')}
                    className={`px-3 py-1 rounded-md transition ${taskFilter === 'upcoming' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'hover:text-slate-900'}`}
                  >
                    Upcoming
                  </button>
                </div>
              </div>

              <button
                onClick={onOpenMyTasks}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition"
              >
                View All Tasks
              </button>
            </div>

            {/* Tasks List */}
            <div className="space-y-3">
              {filteredTasks.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No tasks scheduled for this period.
                </div>
              ) : (
                filteredTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 transition group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={t.completed}
                        onChange={() => toggleTask(t.id)}
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                      />
                      <span className={`text-sm font-semibold truncate ${t.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                        {t.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>Deadline: {t.deadline}</span>
                      </span>

                      <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                        {t.status}
                      </span>

                      <div className="hidden sm:flex -space-x-1.5">
                        {t.avatars.map((av, idx) => (
                          <img
                            key={idx}
                            src={av}
                            alt="Assignee"
                            className="w-6 h-6 rounded-full border-2 border-white object-cover"
                          />
                        ))}
                      </div>

                      <button className="text-slate-400 hover:text-slate-600 p-1">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col) */}
        <div className="space-y-6">
          {/* Schedule / Upcoming Deadlines */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Schedule</h2>
              <button className="text-slate-400 hover:text-slate-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>

            <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600 mb-5">
              <button
                onClick={() => setScheduleFilter('meetings')}
                className={`flex-1 py-1 rounded-md text-center transition ${scheduleFilter === 'meetings' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'hover:text-slate-900'}`}
              >
                Meetings
              </button>
              <button
                onClick={() => setScheduleFilter('task')}
                className={`flex-1 py-1 rounded-md text-center transition ${scheduleFilter === 'task' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'hover:text-slate-900'}`}
              >
                Task
              </button>
            </div>

            {/* Feature Meeting Card */}
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 mb-3">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-slate-900">Userflow planning</h4>
                <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  Coming Soon
                </span>
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Google Meet
                </span>
              </div>

              <div className="text-xs text-slate-400 mb-4 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Start At: 11:00 AM - 01:00 PM</span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200/60">
                <div className="flex -space-x-1.5">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=64&h=64&fit=crop&crop=faces"
                    alt="Attendee"
                    className="w-6 h-6 rounded-full border-2 border-white object-cover"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=faces"
                    alt="Attendee"
                    className="w-6 h-6 rounded-full border-2 border-white object-cover"
                  />
                </div>
                <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition">
                  View Details
                </button>
              </div>
            </div>
          </div>

          {/* Team Members List */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Team Members</h2>
              <button className="text-slate-400 hover:text-slate-600 p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              {teamMembers.map((member, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"></span>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{member.name}</h4>
                      <p className="text-[11px] text-slate-400">{member.email}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] font-semibold text-slate-500 block">{member.role}</span>
                    <span className="text-[10px] font-bold text-emerald-600">{member.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
