import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Download,
  Edit3,
  Lock,
  MessageSquare,
  ShieldCheck,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEPARTMENTS,
  FIELD_LIMITS,
  IMPACT_SCOPES,
  NEIGHBORHOODS,
  SUGGESTION_STATUSES,
  TERMINAL_STATUSES,
  type CommentRecord,
  type Department,
  type ImpactScope,
  type PortalLanguage,
  type Suggestion,
  type SuggestionStatus,
} from '../types/civic';
import {
  addComment,
  deleteSuggestion,
  subscribeSuggestionComments,
  triageSuggestionAsStaff,
  updateSuggestionByAuthor,
} from '../lib/civicService';
import {
  getDepartmentLabel,
  getElapsedDays,
  getScopeLabel,
} from '../lib/i18n';
import { StatusMark } from './StatusMark';

interface SuggestionDetailModalProps {
  suggestion: Suggestion;
  user: User | null;
  isAdmin: boolean;
  isEndorsed: boolean;
  lang?: PortalLanguage;
  onClose: () => void;
  onToggleEndorse: (suggestion: Suggestion) => Promise<void>;
  onSignIn: () => Promise<void>;
}

function formatDate(ts?: { toDate?: () => Date }): string {
  if (!ts?.toDate) return 'Just now';
  return ts.toDate().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function SuggestionDetailModal({
  suggestion,
  user,
  isAdmin,
  isEndorsed,
  lang = 'en',
  onClose,
  onToggleEndorse,
  onSignIn,
}: SuggestionDetailModalProps) {
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  // Author edit state (only when status === 'Submitted')
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(suggestion.title);
  const [editDept, setEditDept] = useState<Department>(suggestion.department);
  const [editNeighborhood, setEditNeighborhood] = useState(
    suggestion.neighborhood
  );
  const [editLocation, setEditLocation] = useState(
    suggestion.locationDetail || ''
  );
  const [editScope, setEditScope] = useState<ImpactScope>(
    suggestion.impactScope
  );
  const [editDesc, setEditDesc] = useState(suggestion.description);
  const [savingEdit, setSavingEdit] = useState(false);

  // Confirm delete state (no window.confirm)
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  // Staff triage state
  const [staffStatus, setStaffStatus] = useState<SuggestionStatus>(
    suggestion.status
  );
  const [staffDept, setStaffDept] = useState<Department>(suggestion.department);
  const [staffScope, setStaffScope] = useState<ImpactScope>(
    suggestion.impactScope
  );
  const [staffResponse, setStaffResponse] = useState(
    suggestion.officialResponse || ''
  );
  const [staffResponder, setStaffResponder] = useState(
    suggestion.officialResponderName ||
      user?.displayName ||
      'Municipal Review Board'
  );
  const [savingTriage, setSavingTriage] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setEditTitle(suggestion.title);
    setEditDept(suggestion.department);
    setEditNeighborhood(suggestion.neighborhood);
    setEditLocation(suggestion.locationDetail || '');
    setEditScope(suggestion.impactScope);
    setEditDesc(suggestion.description);
    setStaffStatus(suggestion.status);
    setStaffDept(suggestion.department);
    setStaffScope(suggestion.impactScope);
    setStaffResponse(suggestion.officialResponse || '');
  }, [suggestion]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    const canReadComments =
      suggestion.visibility === 'public' ||
      (user && (user.uid === suggestion.authorId || isAdmin));
    if (!canReadComments) return;

    const unsub = subscribeSuggestionComments(
      suggestion,
      isAdmin,
      (rows) => setComments(rows),
      (err) => setErrorMsg(err.message)
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suggestion.id, suggestion.visibility, suggestion.authorId, user, isAdmin]);

  const isAuthor = Boolean(user && user.uid === suggestion.authorId);
  const canAuthorEdit = isAuthor && suggestion.status === 'Submitted';
  const isTerminal = TERMINAL_STATUSES.includes(suggestion.status);

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setActionMsg(null);
    setSavingEdit(true);
    try {
      await updateSuggestionByAuthor(suggestion.id, {
        title: editTitle,
        description: editDesc,
        department: editDept,
        neighborhood: editNeighborhood,
        locationDetail: editLocation,
        impactScope: editScope,
      });
      setIsEditing(false);
      setActionMsg('Proposal details updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleWithdraw() {
    setErrorMsg(null);
    setWithdrawing(true);
    try {
      await deleteSuggestion(suggestion.id);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Withdrawal failed.');
      setWithdrawing(false);
    }
  }

  async function handleTriageSave(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setActionMsg(null);
    setSavingTriage(true);
    try {
      await triageSuggestionAsStaff(suggestion.id, {
        status: staffStatus,
        department: staffDept,
        impactScope: staffScope,
        officialResponse: staffResponse,
        responderName: staffResponder,
      });
      setActionMsg('Municipal triage decision recorded.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Triage update failed.');
    } finally {
      setSavingTriage(false);
    }
  }

  async function handlePostComment(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);
    setPostingComment(true);
    try {
      await addComment(user, suggestion, commentBody, isAdmin);
      setCommentBody('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to post note.'
      );
    } finally {
      setPostingComment(false);
    }
  }

  function handleDownloadAcknowledgement() {
    const lines = [
      'GOVERNMENT OF KARNATAKA — JANASPANDANA CIVIC ACKNOWLEDGEMENT',
      '====================================================================',
      `Docket Reference Code : ${suggestion.referenceCode}`,
      `Current Status        : ${suggestion.status}`,
      `District / Zone       : ${suggestion.neighborhood}`,
      `Nodal Department      : ${getDepartmentLabel(suggestion.department, 'en')}`,
      `Jurisdiction Scope    : ${suggestion.impactScope}`,
      `Location Detail       : ${suggestion.locationDetail || 'Not specified'}`,
      `Filed By              : ${suggestion.authorDisplayName}`,
      `Submitted On          : ${formatDate(suggestion.createdAt)}`,
      `Last Updated          : ${formatDate(suggestion.updatedAt)}`,
      `Sakala Review Target  : Within 15 calendar days of submission`,
      '',
      'PROPOSAL TITLE:',
      suggestion.title,
      '',
      'PROPOSAL DETAILS:',
      suggestion.description,
      '',
      suggestion.officialResponse
        ? `OFFICIAL MUNICIPAL RESPONSE (${suggestion.officialResponderName || 'Nodal Officer'}):\n${suggestion.officialResponse}`
        : 'OFFICIAL MUNICIPAL RESPONSE: Pending Nodal Officer Review',
      '====================================================================',
      'Janaspandana Helpline: 1902 | Vidhana Soudha Civic Cell, Bengaluru',
    ];
    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${suggestion.referenceCode}-acknowledgement.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setActionMsg('Downloaded official Janaspandana acknowledgement slip.');
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[1px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-suggestion-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#DFDBD2] rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-lg">
        {/* Sticky Dialog Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#DFDBD2] px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
            <span className="font-mono tabular-nums font-medium text-[#1C1917]">
              {suggestion.referenceCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>{suggestion.department}</span>
            <span aria-hidden="true">·</span>
            <span>{suggestion.neighborhood}</span>
            {suggestion.visibility === 'private' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#9A3412] font-medium">
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  Private to City Hall
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close suggestion details"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md text-[#57534E] hover:text-[#1C1917] hover:bg-[#F8F6F1] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-sm text-[#7F1D1D]"
            >
              {errorMsg}
            </div>
          )}

          {actionMsg && (
            <div
              role="status"
              className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md text-sm text-[#14532D] flex items-center gap-2"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>{actionMsg}</span>
            </div>
          )}

          {/* Main Proposal Content or Author Edit Mode */}
          {isEditing ? (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  minLength={FIELD_LIMITS.titleMin}
                  maxLength={FIELD_LIMITS.titleMax}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">
                    Department
                  </label>
                  <select
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value as Department)}
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">
                    Neighborhood
                  </label>
                  <select
                    value={editNeighborhood}
                    onChange={(e) => setEditNeighborhood(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
                  >
                    {NEIGHBORHOODS.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">
                    Impact Scope
                  </label>
                  <select
                    value={editScope}
                    onChange={(e) =>
                      setEditScope(e.target.value as ImpactScope)
                    }
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
                  >
                    {IMPACT_SCOPES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Street / Facility Location
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.locationDetailMax}
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Proposal Description
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={FIELD_LIMITS.descriptionMin}
                  maxLength={FIELD_LIMITS.descriptionMax}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 min-h-[40px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] cursor-pointer"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 min-h-[40px] text-sm font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <StatusMark status={suggestion.status} lang={lang} />
                <span className="text-xs text-[#57534E]">
                  Filed by {suggestion.authorDisplayName} ·{' '}
                  {formatDate(suggestion.createdAt)} ·{' '}
                  {getScopeLabel(suggestion.impactScope, lang)}
                  {(() => {
                    const days = getElapsedDays(suggestion.createdAt);
                    if (
                      days !== null &&
                      (suggestion.status === 'Submitted' ||
                        suggestion.status === 'Under Review')
                    ) {
                      return ` · Day ${days} of 15-Day Sakala SLA`;
                    }
                    return '';
                  })()}
                </span>
              </div>

              <h2
                id="modal-suggestion-title"
                className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-snug mb-3"
              >
                {suggestion.title}
              </h2>

              {suggestion.locationDetail && (
                <p className="text-xs font-medium text-[#57534E] mb-4">
                  Location: {suggestion.locationDetail}
                </p>
              )}

              <p className="text-base text-[#292524] leading-relaxed whitespace-pre-line mb-6">
                {suggestion.description}
              </p>

              {/* Action Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#DFDBD2]">
                <div className="flex flex-wrap items-center gap-3">
                  {suggestion.visibility === 'public' && (
                    <button
                      type="button"
                      disabled={isTerminal}
                      onClick={() => {
                        if (!user) {
                          void onSignIn();
                        } else {
                          void onToggleEndorse(suggestion);
                        }
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        isEndorsed
                          ? 'bg-[#1B3B6F] border-[#1B3B6F] text-white'
                          : 'bg-white border-[#DFDBD2] text-[#1C1917] hover:border-[#1B3B6F]'
                      }`}
                    >
                      <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                      <span>{isEndorsed ? 'Endorsed' : 'Endorse'}</span>
                      <span className="font-mono tabular-nums">
                        ({suggestion.endorsementCount})
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleDownloadAcknowledgement}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#1C1917] bg-[#F8F6F1] border border-[#DFDBD2] rounded-md hover:border-[#1B3B6F] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Acknowledgement Slip</span>
                  </button>

                  {canAuthorEdit && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#1C1917] bg-[#F8F6F1] border border-[#DFDBD2] rounded-md hover:border-[#1B3B6F] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  )}
                </div>

                {(canAuthorEdit || isAdmin) && (
                  <div>
                    {!confirmWithdraw ? (
                      <button
                        type="button"
                        onClick={() => setConfirmWithdraw(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#7F1D1D] hover:bg-[#FEF2F2] rounded-md transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {isAuthor ? 'Withdraw Proposal' : 'Remove Entry'}
                        </span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#7F1D1D]">
                          Confirm removal?
                        </span>
                        <button
                          type="button"
                          disabled={withdrawing}
                          onClick={() => void handleWithdraw()}
                          className="px-3 py-1.5 min-h-[36px] text-xs font-medium bg-[#7F1D1D] text-white rounded-md cursor-pointer"
                        >
                          {withdrawing ? 'Removing...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmWithdraw(false)}
                          className="px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#57534E] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Official Municipal Response */}
          {suggestion.officialResponse && (
            <div className="bg-[#EFECE4] border border-[#DFDBD2] rounded-lg p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E] mb-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B3B6F]">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  Official Municipal Response
                </span>
                <span>
                  {suggestion.officialResponderName || 'Municipal Staff'}
                  {suggestion.officialRespondedAt
                    ? ` · ${formatDate(suggestion.officialRespondedAt)}`
                    : ''}
                </span>
              </div>
              <p className="text-sm text-[#1C1917] leading-relaxed whitespace-pre-line">
                {suggestion.officialResponse}
              </p>
            </div>
          )}

          {/* Staff Triage Console (Admin Only) */}
          {isAdmin && (
            <form
              onSubmit={handleTriageSave}
              className="bg-[#F8F6F1] border border-[#DFDBD2] rounded-lg p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#DFDBD2] pb-3">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C1917]">
                  <ShieldCheck
                    className="w-4 h-4 text-[#1B3B6F]"
                    aria-hidden="true"
                  />
                  Municipal Staff Triage
                </span>
                <span className="text-xs text-[#57534E]">
                  Authorized City Hall Action
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">
                    Docket Status
                  </label>
                  <select
                    value={staffStatus}
                    onChange={(e) =>
                      setStaffStatus(e.target.value as SuggestionStatus)
                    }
                    className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-[#DFDBD2] rounded-md"
                  >
                    {SUGGESTION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">
                    Assigned Department
                  </label>
                  <select
                    value={staffDept}
                    onChange={(e) => setStaffDept(e.target.value as Department)}
                    className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-[#DFDBD2] rounded-md"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">
                    Impact Scope
                  </label>
                  <select
                    value={staffScope}
                    onChange={(e) =>
                      setStaffScope(e.target.value as ImpactScope)
                    }
                    className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-[#DFDBD2] rounded-md"
                  >
                    {IMPACT_SCOPES.map((sc) => (
                      <option key={sc} value={sc}>
                        {sc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Responding Office / Official Name
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.officialResponderNameMax}
                  value={staffResponder}
                  onChange={(e) => setStaffResponder(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-[#DFDBD2] rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Official Public / Resident Response
                </label>
                <textarea
                  rows={3}
                  maxLength={FIELD_LIMITS.officialResponseMax}
                  value={staffResponse}
                  onChange={(e) => setStaffResponse(e.target.value)}
                  placeholder="Provide engineering assessment, scheduled milestone, or rationale..."
                  className="w-full px-3 py-2 text-sm bg-white border border-[#DFDBD2] rounded-md"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingTriage}
                  className="px-4 py-2 min-h-[40px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] disabled:opacity-50 cursor-pointer"
                >
                  {savingTriage ? 'Updating Docket...' : 'Publish Staff Update'}
                </button>
              </div>
            </form>
          )}

          {/* Community Notes & Discussion */}
          <div className="pt-4 border-t border-[#DFDBD2] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-[#1C1917] flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#57534E]" />
                <span>Community & Staff Notes</span>
              </h3>
              <span className="font-mono text-xs tabular-nums text-[#57534E]">
                {comments.length} {comments.length === 1 ? 'note' : 'notes'}
              </span>
            </div>

            {comments.length === 0 ? (
              <p className="text-sm text-[#57534E]">
                No notes yet. Share practical context, nearby observations, or
                implementation suggestions.
              </p>
            ) : (
              <ul className="divide-y divide-[#DFDBD2] border-y border-[#DFDBD2]">
                {comments.map((comment) => (
                  <li key={comment.id} className="py-3.5">
                    <div className="flex items-center gap-2 text-xs text-[#57534E] mb-1">
                      <span className="font-semibold text-[#1C1917]">
                        {comment.authorName}
                      </span>
                      {comment.authorRole === 'staff' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#1B3B6F]">
                            Municipal Staff
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(comment.createdAt)}</span>
                    </div>
                    <p className="text-sm text-[#292524] leading-relaxed">
                      {comment.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            {user ? (
              <form onSubmit={handlePostComment} className="flex gap-3 pt-1">
                <input
                  type="text"
                  required
                  minLength={FIELD_LIMITS.commentMin}
                  maxLength={FIELD_LIMITS.commentMax}
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Add a constructive note..."
                  className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#1B3B6F]"
                />
                <button
                  type="submit"
                  disabled={postingComment}
                  className="px-4 py-2 min-h-[44px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {postingComment ? 'Posting...' : 'Post Note'}
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="text-sm font-medium text-[#1B3B6F] hover:underline underline-offset-4 cursor-pointer"
              >
                Sign in with Google to add a note
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
