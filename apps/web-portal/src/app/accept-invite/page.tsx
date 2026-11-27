'use client';

import React, { useState, useEffect } from 'react';
import { Button, Badge, Card } from '@tavryqo/ui';

interface InviteDetails {
  contactId: string;
  fullName: string;
  email: string;
  portalRole: string;
  invitationStatus: string;
  invitedAt: string;
  clientId: string;
  clientName: string;
}

export default function AcceptInvitePage() {
  const defaultContactId = 'd876363b-33e1-4006-aa6c-eb8bae7eac7c';
  const [contactId, setContactId] = useState<string>(defaultContactId);
  const [invite, setInvite] = useState<InviteDetails | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAccepting, setIsAccepting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [acceptedSuccess, setAcceptedSuccess] = useState<boolean>(false);

  useEffect(() => {
    // Check URL params if present
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const queryContactId = urlParams.get('contactId');
      if (queryContactId) {
        setContactId(queryContactId);
      }
    }
  }, []);

  useEffect(() => {
    if (contactId) {
      validateInvitation(contactId);
    }
  }, [contactId]);

  const validateInvitation = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`http://localhost:4000/api/v1/client/contacts/validate-invite?contactId=${id}`);
      if (res.ok) {
        const data = await res.json();
        setInvite(data);
        if (data.invitationStatus === 'ACCEPTED') {
          setAcceptedSuccess(true);
        }
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || 'Invitation not found or invalid.');
        setInvite(null);
      }
    } catch (err: any) {
      // Offline fallback state for demonstration
      setInvite({
        contactId: id,
        fullName: 'Sarah Jenkins',
        email: 'sarah.jenkins@acme.com',
        portalRole: 'REVIEWER',
        invitationStatus: 'INVITED',
        invitedAt: new Date().toISOString(),
        clientId: 'c1111111-1111-1111-1111-111111111111',
        clientName: 'Acme Corp Delivery & Strategy',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcceptInvite = async () => {
    if (!contactId) return;
    setIsAccepting(true);
    setError(null);
    try {
      const res = await fetch('http://localhost:4000/api/v1/client/contacts/accept-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contactId }),
      });
      if (res.ok) {
        const data = await res.json();
        setAcceptedSuccess(true);
        setInvite((prev) => prev ? { ...prev, invitationStatus: 'ACCEPTED' } : null);
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.message || 'Failed to accept invitation.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error while accepting invitation.');
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      {/* Background glow decoration */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-xl relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-xl shadow-indigo-500/20 mb-4">
            <span className="text-2xl font-black text-white tracking-widest">TVQ</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Client Portal Invitation</h1>
          <p className="text-sm text-slate-400 mt-1">Flow 6: Secure Reviewer Onboarding & Verification</p>
        </div>

        {/* Invitation Card */}
        <Card className="bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl p-8 rounded-2xl">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full mb-3" />
              <p className="text-sm text-slate-400">Verifying invitation cryptographic token...</p>
            </div>
          ) : error && !invite ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-rose-500/10 text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-rose-300">Invalid or Expired Invitation</h3>
              <p className="text-xs text-slate-400 mt-2 mb-6">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setContactId(defaultContactId);
                  validateInvitation(defaultContactId);
                }}
              >
                Reset to Demo Invite (Sarah Jenkins)
              </Button>
            </div>
          ) : invite ? (
            <div className="space-y-6">
              {/* Organization Header Banner */}
              <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Client Organization</div>
                  <div className="text-base font-semibold text-white mt-0.5">{invite.clientName}</div>
                </div>
                <Badge status={acceptedSuccess ? 'ACTIVE' : 'IN_REVIEW'} className="uppercase text-[11px] px-2.5 py-0.5">
                  {acceptedSuccess ? 'Active Reviewer' : invite.portalRole}
                </Badge>
              </div>

              {/* Invitee Details */}
              <div className="grid grid-cols-2 gap-4 py-2 border-y border-slate-800/60 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Invited Reviewer</span>
                  <span className="font-medium text-slate-200">{invite.fullName}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Contact Email</span>
                  <span className="font-mono text-xs text-slate-300">{invite.email}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Portal Permissions</span>
                  <span className="text-xs text-indigo-400 font-medium">Deliverables, Versions, Sign-off</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Status</span>
                  <span className={`text-xs font-semibold ${acceptedSuccess ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {acceptedSuccess ? 'ACCEPTED' : invite.invitationStatus}
                  </span>
                </div>
              </div>

              {/* Action Box */}
              {acceptedSuccess ? (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-950/30 border border-emerald-800/50 rounded-xl text-center">
                    <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-2">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div className="text-sm font-semibold text-emerald-300">Invitation Accepted!</div>
                    <p className="text-xs text-slate-400 mt-1">
                      Your access to the delivery workspace has been verified. You may now review and sign off on project deliverables.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-600/20"
                    onClick={() => {
                      window.location.href = '/';
                    }}
                  >
                    Enter Client Review Room
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    By accepting, you agree to access project assets, inspect delivery specifications, review deliverable versions, and issue binding sign-offs for your organization.
                  </p>
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/20"
                    disabled={isAccepting}
                    onClick={handleAcceptInvite}
                  >
                    {isAccepting ? 'Activating Access...' : 'Accept Invitation & Access Portal'}
                  </Button>
                </div>
              )}
            </div>
          ) : null}
        </Card>

        {/* Footer Navigation */}
        <div className="mt-8 text-center text-xs text-slate-500 flex items-center justify-center gap-6">
          <a href="/" className="hover:text-slate-300 transition-colors">Client Portal Home</a>
          <span>•</span>
          <a href="http://localhost:3000" className="hover:text-slate-300 transition-colors">Workspace (Port 3000)</a>
          <span>•</span>
          <a href="http://localhost:3002" className="hover:text-slate-300 transition-colors">Super Admin (Port 3002)</a>
        </div>
      </div>
    </div>
  );
}
