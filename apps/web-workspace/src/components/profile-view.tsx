'use client';

import React, { useState } from 'react';

export function ProfileView() {
  const [name, setName] = useState('Gyanaranjan Das');
  const [email, setEmail] = useState('dasgyanaranjan835@gmail.com');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-2">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Profile & Preferences</h1>
        <p className="text-xs text-slate-500 font-medium">Personal account details, notification preferences, and display styling</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-6">
        {saved && (
          <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl font-semibold">
            Profile preferences updated successfully.
          </div>
        )}

        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces"
            alt="Avatar"
            className="w-16 h-16 rounded-full object-cover border-2 border-indigo-200"
          />
          <div>
            <h3 className="text-base font-bold text-slate-900">{name}</h3>
            <p className="text-xs text-slate-400">{email}</p>
            <span className="inline-block mt-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
              ORGANIZATION_OWNER
            </span>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <h4 className="text-xs font-bold text-slate-900 mb-2">Notification Preferences</h4>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-indigo-600 border-slate-300" />
                <span>Email me when a task is assigned to me or due soon</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-indigo-600 border-slate-300" />
                <span>Realtime browser push notifications on client deliverable approvals</span>
              </label>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
