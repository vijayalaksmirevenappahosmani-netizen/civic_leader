import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Copy,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { PortalMode } from '../types/civic';

interface PortalLoginModalProps {
  user: User | null;
  isAdmin: boolean;
  initialWarningUid?: string | null;
  onClose: () => void;
  onLoginForPortal: (mode: PortalMode) => Promise<void>;
  onSwitchToResident: () => void;
  onSignOut: () => Promise<void>;
}

export function PortalLoginModal({
  user,
  isAdmin,
  initialWarningUid,
  onClose,
  onLoginForPortal,
  onSwitchToResident,
  onSignOut,
}: PortalLoginModalProps) {
  const [busyPortal, setBusyPortal] = useState<PortalMode | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  async function handlePortalClick(mode: PortalMode) {
    setErrorMsg(null);
    setBusyPortal(mode);
    try {
      await onLoginForPortal(mode);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to complete sign-in.'
      );
    } finally {
      setBusyPortal(null);
    }
  }

  async function handleCopyUid(uid: string) {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-login-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#DFDBD2] rounded-lg w-full max-w-3xl p-6 sm:p-8 shadow-lg">
        <div className="flex items-start justify-between gap-4 border-b border-[#DFDBD2] pb-4 mb-6">
          <div>
            <p className="text-xs font-medium text-[#57534E] mb-1">
              Karnataka Janaspandana Access
            </p>
            <h2
              id="portal-login-title"
              className="font-serif text-2xl font-semibold text-[#1C1917]"
            >
              Choose your Civic Portal
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portal selector"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md text-[#57534E] hover:text-[#1C1917] hover:bg-[#F8F6F1] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-6 p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-sm text-[#7F1D1D]"
          >
            {errorMsg}
          </div>
        )}

        {/* Staff Verification Notice when non-staff tries Staff Login */}
        {user && !isAdmin && initialWarningUid && (
          <div className="mb-6 p-4 bg-[#EFECE4] border border-[#DFDBD2] rounded-lg space-y-3">
            <div className="flex items-start gap-2.5 text-sm text-[#9A3412] font-semibold">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Municipal Staff Authorization Required</span>
            </div>
            <p className="text-xs text-[#292524] leading-relaxed">
              Signed in as <strong>{user.email}</strong>. This account is
              verified for the <strong>Public Resident Portal</strong>, but is
              not yet listed in the Municipal Staff Registry. Ask your City
              Clerk administrator to authorize your User ID below:
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <code className="px-2.5 py-1.5 bg-white border border-[#DFDBD2] rounded text-xs font-mono text-[#1C1917]">
                {initialWarningUid}
              </code>
              <button
                type="button"
                onClick={() => void handleCopyUid(initialWarningUid)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium bg-white border border-[#DFDBD2] rounded-md hover:border-[#1B3B6F] cursor-pointer"
              >
                {copiedUid ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#14532D]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy ID</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onSwitchToResident}
                className="px-3 py-1.5 min-h-[36px] text-xs font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] cursor-pointer"
              >
                Continue as Public Resident
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Login 1: Public & Resident Portal */}
          <div className="border border-[#DFDBD2] rounded-lg p-6 bg-[#F8F6F1] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#1B3B6F] mb-3">
                <Users className="w-5 h-5" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide">
                  Citizen & Community Access
                </span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1C1917] mb-2">
                Public Citizen Login
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed mb-4">
                For Karnataka citizens proposing civic improvements across
                districts and tracking Sakala review follow-through.
              </p>
              <ul className="space-y-2 text-xs text-[#292524] mb-6">
                <li>· Submit public or confidential Janaspandana suggestions</li>
                <li>· Endorse community priorities across 11+ districts</li>
                <li>· Post citizen notes and download acknowledgement slips</li>
                <li>· Save home district & English/Kannada language settings</li>
              </ul>
            </div>

            <button
              type="button"
              disabled={busyPortal !== null}
              onClick={() => void handlePortalClick('resident')}
              className="w-full px-4 py-2.5 min-h-[44px] text-sm font-medium bg-white border border-[#1B3B6F] text-[#1B3B6F] rounded-md hover:bg-[#1B3B6F] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {busyPortal === 'resident'
                ? 'Signing In...'
                : user
                  ? 'Enter Public Citizen Portal'
                  : 'Sign In as Public Citizen'}
            </button>
          </div>

          {/* Login 2: Government Staff Portal */}
          <div className="border border-[#DFDBD2] rounded-lg p-6 bg-white flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#1B3B6F] mb-3">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide">
                  Authorized Nodal Officer Access
                </span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1C1917] mb-2">
                Government Staff Login
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed mb-4">
                For Karnataka department officers, PWD engineers, and ULB nodal
                staff managing the Janaspandana inbox.
              </p>
              <ul className="space-y-2 text-xs text-[#292524] mb-6">
                <li>· Review public and confidential district submissions</li>
                <li>· Update Sakala status from Submitted through Completed</li>
                <li>· Publish signed Official Nodal Officer Responses</li>
                <li>· Manage authorized department staff registry</li>
              </ul>
            </div>

            <button
              type="button"
              disabled={busyPortal !== null}
              onClick={() => void handlePortalClick('staff')}
              className="w-full px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] transition-colors cursor-pointer disabled:opacity-50"
            >
              {busyPortal === 'staff'
                ? 'Verifying Staff Access...'
                : user && isAdmin
                  ? 'Enter Government Staff Portal'
                  : 'Sign In as Government Staff'}
            </button>
          </div>
        </div>

        {user && (
          <div className="mt-6 pt-4 border-t border-[#DFDBD2] flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
            <span>
              Currently signed in as{' '}
              <strong className="text-[#1C1917]">{user.email}</strong>
            </span>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="font-medium text-[#1B3B6F] hover:underline underline-offset-4 cursor-pointer"
            >
              Sign out to switch Google account
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
