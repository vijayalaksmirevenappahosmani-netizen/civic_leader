import type { User } from 'firebase/auth';
import type { PortalLanguage, PortalMode, WorkspaceView } from '../types/civic';
import { UI_COPY } from '../lib/i18n';

interface TopBarProps {
  user: User | null;
  isAdmin: boolean;
  portalMode: PortalMode;
  lang: PortalLanguage;
  onNavigateSection: (sectionId: string, view?: WorkspaceView) => void;
  onPrimaryAction: () => void;
}

export function TopBar({
  user,
  isAdmin,
  portalMode,
  lang,
  onNavigateSection,
  onPrimaryAction,
}: TopBarProps) {
  const inStaffPortal = Boolean(user && isAdmin && portalMode === 'staff');
  const copy = UI_COPY[lang];

  return (
    <header className="sticky top-0 z-30 bg-[#F8F6F1]/95 backdrop-blur-sm border-b border-[#DFDBD2]">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('top', inStaffPortal ? 'staff_triage' : 'docket');
          }}
          className="font-serif text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3B6F]"
        >
          {copy.portalTitle}
        </a>

        {/* Zone 2: 4-5 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]"
        >
          {inStaffPortal ? (
            <>
              <a
                href="#docket-section"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('docket-section', 'staff_triage');
                }}
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.navTriage}
              </a>
              <a
                href="#app-directory-section"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('app-directory-section');
                }}
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.navApps}
              </a>
              <a
                href="#docket-section"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('docket-section', 'docket');
                }}
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.navDocket}
              </a>
              <a
                href="#track-section"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('track-section');
                }}
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.navTrack}
              </a>
              <a
                href="#departments-section"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('departments-section');
                }}
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.navDepartments}
              </a>
            </>
          ) : (
            <>
              <a
                href="#app-directory-section"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('app-directory-section');
                }}
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.navApps}
              </a>
              <a
                href="#docket-section"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('docket-section', 'docket');
                }}
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.navDocket}
              </a>
              <a
                href="#track-section"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('track-section');
                }}
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.navTrack}
              </a>
              <a
                href="#submit-section"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('submit-section');
                }}
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.navSubmit}
              </a>
              <a
                href="#docket-section"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection('docket-section', 'my_ledger');
                }}
                className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                {copy.navMyLedger}
              </a>
            </>
          )}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="px-4 py-2 min-h-[40px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
          >
            {!user
              ? 'Portals & Sign In'
              : inStaffPortal
                ? copy.navTriage
                : copy.submitSuggestionBtn}
          </button>
        </div>
      </div>
    </header>
  );
}
