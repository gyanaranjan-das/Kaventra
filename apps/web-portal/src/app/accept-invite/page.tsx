'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface InviteDetails {
  contactId: string;
  fullName: string;
  email: string;
  portalRole: string;
  invitationStatus: string;
  invitedAt: string;
  clientId: string;
  clientName: string;
  hasAccount?: boolean;
}

export default function AcceptInvitePage() {
  const [contactId, setContactId] = useState<string>('');
  const [inputCode, setInputCode] = useState<string>('');
  const [invite, setInvite] = useState<InviteDetails | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [password, setPassword] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAccepting, setIsAccepting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const validateInvitation = async (idToValidate: string) => {
    const trimmed = idToValidate.trim();
    if (!trimmed) {
      setError('Please enter your invited email address or invitation ID.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setInvite(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/client/contacts/validate-invite?contactId=${encodeURIComponent(trimmed)}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'This invitation link is invalid or has expired.');
      }

      setContactId(data.contactId || trimmed);
      setInvite(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to verify invitation.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/v1/auth/session`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated && data?.user?.email) {
          setSessionEmail(String(data.user.email).toLowerCase());
        }
      })
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const urlContactId = params.get('contactId');
    if (urlContactId && urlContactId.trim()) {
      setInputCode(urlContactId.trim());
      validateInvitation(urlContactId.trim());
    }
  }, []);

  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    validateInvitation(inputCode);
  };

  const isAlreadySignedInAsInvitee =
    Boolean(invite && sessionEmail && sessionEmail === invite.email.toLowerCase());

  const handleAcceptAndEnter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactId || !invite) return;

    setIsAccepting(true);
    setError(null);

    try {
      if (!isAlreadySignedInAsInvitee) {
        if (!invite.hasAccount) {
          if (password.length < 12) {
            throw new Error('Password must be at least 12 characters.');
          }
          const regRes = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: invite.email,
              password,
              displayName: invite.fullName || invite.email.split('@')[0],
            }),
          });
          if (!regRes.ok) {
            const regErr = await regRes.json().catch(() => ({}));
            throw new Error(regErr.message || 'Could not create your portal account.');
          }
        } else if (!password) {
          throw new Error('Please enter your account password to continue.');
        }

        const loginRes = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: invite.email,
            password,
          }),
        });
        if (!loginRes.ok) {
          const loginErr = await loginRes.json().catch(() => ({}));
          throw new Error(loginErr.message || 'Invalid password for this account.');
        }
      }

      if (invite.invitationStatus !== 'ACCEPTED') {
        const acceptRes = await fetch(`${API_BASE_URL}/api/v1/client/contacts/accept-invite`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contactId }),
        });
        if (!acceptRes.ok) {
          const acceptErr = await acceptRes.json().catch(() => ({}));
          throw new Error(acceptErr.message || 'Failed to accept invitation.');
        }
      }

      window.location.href = '/select-organization';
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to complete invitation.');
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFBFA] flex flex-col items-center justify-center px-4 py-12 text-[#17192B]">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <img
            src="/kaventra-logo.png"
            alt="Kaventra"
            className="h-9 w-auto mb-4"
          />
          <h1 className="text-2xl font-semibold tracking-tight text-[#17192B]">
            Client Portal Invitation
          </h1>
          <p className="text-sm text-[#667085] mt-1.5">
            Verify and accept your organization invitation to access project deliverables.
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white border border-[#E6E8EF] rounded-2xl p-8 shadow-sm">
          {isLoading ? (
            <div className="py-10 flex flex-col items-center text-center">
              <div className="w-8 h-8 rounded-full border-2 border-[#7042F5] border-t-transparent animate-spin mb-3" />
              <p className="text-sm font-medium text-[#17192B]">Verifying invitation...</p>
              <p className="text-xs text-[#667085] mt-1">Checking your access details</p>
            </div>
          ) : invite ? (
            <form onSubmit={handleAcceptAndEnter} className="space-y-5">
              {/* Organization Summary */}
              <div className="p-4 rounded-xl bg-[#F8F9FC] border border-[#E6E8EF] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                    Client Organization
                  </div>
                  <div className="text-base font-semibold text-[#17192B] truncate mt-0.5">
                    {invite.clientName}
                  </div>
                </div>
                <span className="shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[#7042F5]/10 text-[#7042F5] border border-[#7042F5]/20">
                  {invite.portalRole}
                </span>
              </div>

              {/* Invitee Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#E6E8EF] text-sm">
                <div>
                  <span className="text-xs text-[#667085] block">Invited Reviewer</span>
                  <span className="font-medium text-[#17192B] mt-0.5 block">
                    {invite.fullName}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#667085] block">Email</span>
                  <span className="font-medium text-[#17192B] mt-0.5 block break-all">
                    {invite.email}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#667085] block">Access Scope</span>
                  <span className="text-xs font-medium text-[#475467] mt-0.5 block">
                    Deliverables, Milestones & Sign-off
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#667085] block">Status</span>
                  <span className="text-xs font-semibold mt-0.5 block text-amber-600">
                    {invite.invitationStatus}
                  </span>
                </div>
              </div>

              {!isAlreadySignedInAsInvitee && (
                <div>
                  <label
                    htmlFor="portal-password"
                    className="block text-xs font-medium text-[#344054] mb-1.5"
                  >
                    {invite.hasAccount ? 'Account Password' : 'Create Portal Password'}
                  </label>
                  <input
                    id="portal-password"
                    type="password"
                    required
                    minLength={invite.hasAccount ? 1 : 12}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      invite.hasAccount
                        ? 'Enter your password'
                        : 'Create a password (at least 12 characters)'
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D0D5DD] bg-white text-sm text-[#17192B] placeholder:text-[#98A2B3] focus:outline-none focus:ring-2 focus:ring-[#7042F5]/20 focus:border-[#7042F5]"
                  />
                  <p className="text-xs text-[#667085] mt-1.5">
                    {invite.hasAccount
                      ? 'An account already exists for this email. Enter your password to sign in and accept.'
                      : 'Set a password for your Client Portal account so you can enter directly.'}
                  </p>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isAccepting}
                className="w-full h-11 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {isAccepting
                  ? 'Activating Access...'
                  : 'Accept & Enter Client Portal'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleManualVerify} className="space-y-5">
              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5">
                  <svg
                    className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  <div>
                    <p className="text-xs font-semibold text-rose-900">Invitation not verified</p>
                    <p className="text-xs text-rose-700 mt-0.5">{error}</p>
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="invitation-id"
                  className="block text-xs font-medium text-[#344054] mb-1.5"
                >
                  Email or Invitation ID
                </label>
                <input
                  id="invitation-id"
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Enter your invited email address or invitation ID"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D0D5DD] bg-white text-sm text-[#17192B] placeholder:text-[#98A2B3] focus:outline-none focus:ring-2 focus:ring-[#7042F5]/20 focus:border-[#7042F5]"
                />
                <p className="text-xs text-[#667085] mt-1.5">
                  Enter the email address you were invited with, or paste your invitation ID.
                </p>
              </div>

              <button
                type="submit"
                disabled={!inputCode.trim()}
                className="w-full h-11 rounded-xl bg-[#7042F5] hover:bg-[#5E33D6] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Verify Invitation
              </button>
            </form>
          )}
        </div>

        {/* Footer Links */}
        <div className="mt-6 flex items-center justify-center gap-4 text-xs text-[#667085]">
          <Link href="/login" className="hover:text-[#17192B] font-medium transition-colors">
            Sign in instead
          </Link>
          <span className="text-[#D0D5DD]">•</span>
          <Link href="/select-organization" className="hover:text-[#17192B] font-medium transition-colors">
            Choose workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
