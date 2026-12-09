import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { Check, ShieldCheck, Trash2, UserPlus, X } from 'lucide-react';
import { DEPARTMENTS, type AdminRecord } from '../types/civic';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  grantAdminAccess,
  revokeAdminAccess,
  subscribeAdminRecords,
} from '../lib/civicService';

interface StaffDirectoryModalProps {
  user: User;
  onClose: () => void;
}

export function StaffDirectoryModal({
  user,
  onClose,
}: StaffDirectoryModalProps) {
  const [records, setRecords] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uidInput, setUidInput] = useState('');
  const [roleTitle, setRoleTitle] = useState('Department Reviewer');
  const [department, setDepartment] = useState<string>(DEPARTMENTS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isPrimaryAdmin = user.email === BOOTSTRAPPED_ADMIN_EMAIL;

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    if (!isPrimaryAdmin) {
      setLoading(false);
      return;
    }
    const unsub = subscribeAdminRecords(
      (rows) => {
        setRecords(rows);
        setLoading(false);
      },
      (err) => {
        setErrorMsg(err.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [isPrimaryAdmin]);

  async function handleGrant(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setSubmitting(true);
    try {
      await grantAdminAccess(uidInput, roleTitle, department);
      setUidInput('');
      setStatusMsg('Authorized municipal staff member added.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to authorize staff ID.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRevoke(adminUid: string) {
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      await revokeAdminAccess(adminUid);
      setStatusMsg('Staff access revoked.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to revoke staff access.'
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-dir-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#DFDBD2] rounded-lg w-full max-w-2xl p-6 sm:p-8 shadow-lg space-y-6">
        <div className="flex items-center justify-between border-b border-[#DFDBD2] pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#1B3B6F]" />
            <h2
              id="staff-dir-title"
              className="font-serif text-xl font-semibold text-[#1C1917]"
            >
              Authorized Municipal Staff Directory
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close staff directory"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md text-[#57534E] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-xs text-[#7F1D1D]">
            {errorMsg}
          </div>
        )}

        {statusMsg && (
          <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md text-xs text-[#14532D] flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="p-4 bg-[#F8F6F1] border border-[#DFDBD2] rounded-md text-xs text-[#57534E] leading-relaxed">
          <strong className="text-[#1C1917]">Primary City Administrator:</strong>{' '}
          {BOOTSTRAPPED_ADMIN_EMAIL}. Additional department staff can sign in
          with Google, copy their User ID from the login prompt, and be granted
          triage permissions below.
        </div>

        <form onSubmit={handleGrant} className="space-y-4">
          <h3 className="text-sm font-semibold text-[#1C1917]">
            Authorize Department Staff Member
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="staff-uid"
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Google Account User ID (UID)
              </label>
              <input
                id="staff-uid"
                type="text"
                required
                value={uidInput}
                onChange={(e) => setUidInput(e.target.value)}
                placeholder="Paste verified staff UID (alphanumeric)"
                className="w-full min-h-[40px] px-3 py-1.5 text-sm font-mono bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
              />
            </div>
            <div>
              <label
                htmlFor="staff-role"
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Official Title
              </label>
              <input
                id="staff-role"
                type="text"
                required
                maxLength={80}
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
              />
            </div>
            <div>
              <label
                htmlFor="staff-dept"
                className="block text-xs font-medium text-[#57534E] mb-1"
              >
                Assigned Department
              </label>
              <select
                id="staff-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] disabled:opacity-50 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>
                {submitting ? 'Authorizing...' : 'Authorize Staff ID'}
              </span>
            </button>
          </div>
        </form>

        {isPrimaryAdmin && (
          <div className="pt-4 border-t border-[#DFDBD2]">
            <h3 className="text-sm font-semibold text-[#1C1917] mb-3">
              Delegated Staff Records ({records.length})
            </h3>
            {loading ? (
              <p className="text-xs text-[#57534E]">Loading directory...</p>
            ) : records.length === 0 ? (
              <p className="text-xs text-[#57534E]">
                No delegated staff IDs added yet.
              </p>
            ) : (
              <ul className="divide-y divide-[#DFDBD2] border border-[#DFDBD2] rounded-md">
                {records.map((rec) => (
                  <li
                    key={rec.uid}
                    className="p-3.5 flex items-center justify-between gap-4 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[#1C1917]">
                        {rec.roleTitle}
                        {rec.department ? ` · ${rec.department}` : ''}
                      </div>
                      <div className="font-mono text-[#57534E] truncate">
                        {rec.uid}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRevoke(rec.uid)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#7F1D1D] hover:bg-[#FEF2F2] rounded-md shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Revoke</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
