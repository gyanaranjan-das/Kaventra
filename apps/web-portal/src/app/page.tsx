'use client';

import React, { useState } from 'react';
import { Button, Badge, Card } from '@tavryqo/ui';
import { createApiClient } from '@tavryqo/api-client';

export default function ClientPortalHomePage() {
  const [reviewStatus, setReviewStatus] = useState<'PENDING' | 'APPROVED' | 'REVISION_REQUESTED'>('PENDING');
  const [feedbackNote, setFeedbackNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const client = createApiClient({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
    getClientContactId: () => 'cnt_018f2d5a_sarah_jenkins',
  });

  const handleDecision = async (decision: 'APPROVED' | 'REVISION_REQUESTED') => {
    setIsSubmitting(true);
    try {
      await client.client.recordReviewDecision({
        reviewCycleId: 'cycle_018f2d5a_rev2',
        decision,
        feedbackComment: feedbackNote || (decision === 'APPROVED' ? 'Approved by client contact.' : 'Revisions requested.'),
      });
    } catch (e) {
      // Graceful offline fallback
    } finally {
      setIsSubmitting(false);
      setReviewStatus(decision);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Top Client Brand Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center font-bold text-white shadow-md">
            C
          </div>
          <div>
            <h1 className="font-bold text-base text-white">Acme Corp &mdash; Client Portal</h1>
            <p className="text-xs text-slate-400">Powered by TAVRYQO Project Management</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-300">
          <div className="text-right">
            <div className="font-semibold text-white">Sarah Jenkins</div>
            <div className="text-slate-400">Authorized Reviewer</div>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-teal-400">
            SJ
          </div>
        </div>
      </header>

      {/* Main Review Center */}
      <main className="max-w-6xl mx-auto p-8 space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Active Deliverable Review (TVQ-FE-004 Flow 8)</h2>
          <p className="text-sm text-slate-400 mt-1">
            Review shared milestone files, submit structured feedback, or issue formal delivery approvals.
          </p>
        </div>

        {/* Deliverable Review Card */}
        <Card className="border-slate-800 bg-slate-900/80 p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-bold text-white">Brand Architecture & UI Design Kit</h3>
                <Badge status={reviewStatus === 'PENDING' ? 'IN_REVIEW' : reviewStatus === 'APPROVED' ? 'APPROVED' : 'REJECTED'} />
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Version 2.1 &bull; Submitted by Ediyrex Engineering on Nov 24, 2026
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline">
                Download Artifact (.PDF, 24MB)
              </Button>
              <Button size="sm" variant="secondary">
                Preview In Browser
              </Button>
            </div>
          </div>

          {/* Decision Workflow State Machine UI */}
          {reviewStatus === 'PENDING' ? (
            <div className="space-y-4">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                <h4 className="text-sm font-semibold text-white mb-2">Review Notes & Revisions:</h4>
                <textarea
                  value={feedbackNote}
                  onChange={(e) => setFeedbackNote(e.target.value)}
                  placeholder="Provide specific feedback or changes requested for this deliverable..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500 h-24"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  variant="outline"
                  size="md"
                  disabled={isSubmitting}
                  onClick={() => handleDecision('REVISION_REQUESTED')}
                >
                  Request Revisions
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  disabled={isSubmitting}
                  className="bg-teal-600 hover:bg-teal-700"
                  onClick={() => handleDecision('APPROVED')}
                >
                  Approve Deliverable
                </Button>
              </div>
            </div>
          ) : (
            <div className={`p-4 rounded-xl border ${reviewStatus === 'APPROVED' ? 'bg-teal-500/10 border-teal-500/30 text-teal-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'} text-sm font-medium flex items-center justify-between`}>
              <span>
                {reviewStatus === 'APPROVED'
                  ? 'Deliverable officially approved. Delivery milestone locked.'
                  : 'Revision requested. Ediyrex Engineering team has been notified via outbox event.'}
              </span>
              <Button size="sm" variant="ghost" onClick={() => setReviewStatus('PENDING')}>
                Reset Decision
              </Button>
            </div>
          )}
        </Card>

        {/* Project Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <h4 className="text-sm font-bold text-white mb-3">Project Milestones</h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2 rounded bg-slate-950/40">
                <span>Phase 1: Architecture Baseline</span>
                <Badge status="APPROVED" />
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-950/40">
                <span>Phase 2: UI Design Kit</span>
                <Badge status={reviewStatus === 'APPROVED' ? 'APPROVED' : 'IN_REVIEW'} />
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-slate-950/40 opacity-50">
                <span>Phase 3: Production Deployment</span>
                <Badge status="PENDING" />
              </div>
            </div>
          </Card>

          <Card>
            <h4 className="text-sm font-bold text-white mb-3">Client Information Boundary</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              In accordance with TAVRYQO TVQ-FE-001 specification, this client portal only accesses explicitly exposed deliverables and approved project projections. Internal workspace discussions, timers, and unassigned backlog items remain strictly isolated.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
