import React from 'react';

export function ProductPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E7E9F0] bg-white shadow-xl shadow-slate-900/5">
      {/* Top Window Chrome */}
      <div className="flex items-center justify-between border-b border-[#E7E9F0] bg-[#F7F8FC] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
        </div>
        <span className="text-[11px] font-medium text-[#667085]">
          KAVENTRA Organization Workspace &middot; Acme Core Studio
        </span>
        <span className="rounded-full bg-[#6D3DF5]/10 px-2 py-0.5 text-[10px] font-semibold text-[#6D3DF5]">
          Live Workspace
        </span>
      </div>

      {/* Simulated Real App Layout */}
      <div className="grid md:grid-cols-[200px_1fr]">
        <div className="hidden border-r border-[#E7E9F0] bg-[#F7F8FC]/60 p-4 md:block">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#6D3DF5] text-xs font-bold text-white">
              K
            </span>
            <span className="text-xs font-bold text-[#15172A]">KAVENTRA</span>
          </div>
          <div className="mt-5 space-y-1.5 text-xs">
            {['Overview', 'Projects', 'My Tasks', 'Team', 'Team Chat', 'Files & Vault', 'Client Portal'].map(
              (nav, idx) => (
                <div
                  key={nav}
                  className={`rounded-lg px-2.5 py-1.5 font-medium ${
                    idx === 1 ? 'bg-[#15172A] text-white' : 'text-[#667085]'
                  }`}
                >
                  {nav}
                </div>
              )
            )}
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-[#667085]">
                Acme Core / Projects / Project Apollo
              </div>
              <div className="mt-0.5 text-base font-bold text-[#15172A]">
                Q4 Product &amp; Client Delivery Board
              </div>
            </div>
            <div className="flex gap-1.5 text-[11px] font-medium">
              <span className="rounded-md bg-[#6D3DF5] px-2.5 py-1 text-white">Kanban</span>
              <span className="rounded-md border border-[#E7E9F0] px-2.5 py-1 text-[#667085]">
                Timeline
              </span>
              <span className="rounded-md border border-[#E7E9F0] px-2.5 py-1 text-[#667085]">
                Capacity
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                col: 'To Do',
                items: [
                  { title: 'Finalize Q4 Architecture Spec', tag: 'HIGH' },
                  { title: 'Client Portal Brand Review', tag: 'MEDIUM' },
                ],
              },
              {
                col: 'In Progress',
                items: [
                  { title: 'API Contract Validation', tag: 'HIGH' },
                  { title: 'Milestone Sign-off Workflow', tag: 'MEDIUM' },
                ],
              },
              {
                col: 'Approved / Done',
                items: [
                  { title: 'Workspace Onboarding Flow', tag: 'DELIVERED' },
                  { title: 'Security & Passkey Setup', tag: 'DELIVERED' },
                ],
              },
            ].map((column) => (
              <div
                key={column.col}
                className="rounded-xl border border-[#E7E9F0] bg-[#F7F8FC]/70 p-3"
              >
                <div className="mb-2.5 flex items-center justify-between text-xs font-semibold text-[#171A2B]">
                  <span>{column.col}</span>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-[#667085]">
                    {column.items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {column.items.map((card) => (
                    <div
                      key={card.title}
                      className="rounded-lg border border-[#E7E9F0] bg-white p-2.5 shadow-sm"
                    >
                      <div className="text-xs font-medium text-[#171A2B]">{card.title}</div>
                      <span className="mt-1.5 inline-block rounded bg-[#6D3DF5]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#6D3DF5]">
                        {card.tag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
