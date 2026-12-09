import type {
  Department,
  ImpactScope,
  PortalLanguage,
  SuggestionStatus,
} from '../types/civic';

export const DEPARTMENT_KARNATAKA_LABELS: Record<
  Department,
  { en: string; kn: string; agency: string }
> = {
  'Transportation & Streets': {
    en: 'PWD Roads & BMTC / KSRTC Transit',
    kn: 'ಲೋಕೋಪಯೋಗಿ ರಸ್ತೆಗಳು ಮತ್ತು ಸಾರಿಗೆ',
    agency: 'PWD / DULT / BMTC',
  },
  'Parks & Open Space': {
    en: 'Forestry, Lakes & Horticulture',
    kn: 'ಅರಣ್ಯ, ಕೆರೆಗಳು ಮತ್ತು ತೋಟಗಾರಿಕೆ',
    agency: 'KFD / Lake Development',
  },
  'Public Safety': {
    en: 'Civic Lighting & Traffic Safety',
    kn: 'ನಾಗರಿಕ ದೀಪಗಳು ಮತ್ತು ಸಂಚಾರ ಸುರಕ್ಷತೆ',
    agency: 'Karnataka Police / Urban Safety',
  },
  'Housing & Zoning': {
    en: 'Urban Planning & RERA / BDA',
    kn: 'ನಗರ ಯೋಜನೆ ಮತ್ತು ವಸತಿ ಇಲಾಖೆ',
    agency: 'Urban Development / BDA',
  },
  'Sanitation & Utilities': {
    en: 'BWSSB Water, BESCOM & Solid Waste',
    kn: 'ಕುಡಿಯುವ ನೀರು, ವಿದ್ಯುತ್ ಮತ್ತು ಸ್ವಚ್ಛತೆ',
    agency: 'BWSSB / BESCOM / ULBs',
  },
  'Civic Services': {
    en: 'Seva Sindhu, Sakala & Citizen Desks',
    kn: 'ಸೇವಾ ಸಿಂಧು, ಸಕಾಲ ಮತ್ತು ನಾಗರಿಕ ಸೇವೆ',
    agency: 'e-Governance / Seva Sindhu',
  },
};

export const STATUS_LABELS: Record<
  SuggestionStatus,
  { en: string; kn: string }
> = {
  Submitted: { en: 'Submitted', kn: 'ಸಲ್ಲಿಸಲಾಗಿದೆ' },
  'Under Review': { en: 'Under Review', kn: 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ' },
  Planned: { en: 'Planned', kn: 'ಯೋಜಿತವಾಗಿದೆ' },
  'In Progress': { en: 'In Progress', kn: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ' },
  Completed: { en: 'Completed', kn: 'ಪೂರ್ಣಗೊಂಡಿದೆ' },
  Declined: { en: 'Declined', kn: 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ' },
};

export const SCOPE_LABELS: Record<ImpactScope, { en: string; kn: string }> = {
  Neighborhood: { en: 'Ward / Taluk', kn: 'ವಾರ್ಡ್ / ತಾಲೂಕು' },
  District: { en: 'District', kn: 'ಜಿಲ್ಲಾ ಮಟ್ಟ' },
  Citywide: { en: 'Statewide', kn: 'ರಾಜ್ಯ ಮಟ್ಟ' },
};

export const UI_COPY: Record<
  PortalLanguage,
  {
    portalTitle: string;
    portalSubtitle: string;
    serviceStrip: string;
    heroKicker: string;
    heroHeadline: string;
    heroStaffHeadline: string;
    heroBody: string;
    heroStaffBody: string;
    navDocket: string;
    navApps: string;
    navTrack: string;
    navDepartments: string;
    navSubmit: string;
    navMyLedger: string;
    navTriage: string;
    publicLoginBtn: string;
    staffLoginBtn: string;
    submitSuggestionBtn: string;
    browseDocketBtn: string;
    trackIssueBtn: string;
    districtBreakdownTitle: string;
    slaLabel: string;
  }
> = {
  en: {
    portalTitle: 'Karnataka Apps · Janaspandana',
    portalSubtitle:
      'apps.karnataka.gov.in/app/200/en · Integrated Public Grievance & Citizen Suggestions',
    serviceStrip:
      'Government of Karnataka · Breadcrumb: Home / Citizen Services / e-Governance / App #200: Janaspandana · Helpline: 1902',
    heroKicker: 'Karnataka Government App Directory · App #200 (Janaspandana - iPGRS)',
    heroHeadline:
      'Janaspandana App Portal & Public Citizen Suggestion Box.',
    heroStaffHeadline:
      'Review citizen suggestions and publish official nodal responses.',
    heroBody:
      'Modeled on the official Karnataka Government App Portal (App #200: Janaspandana / iPGRS) by the Directorate of e-Governance (EDCS). Explore verified state apps, submit public or confidential citizen suggestions, endorse district priorities, and track 15-day Sakala SLAs.',
    heroStaffBody:
      'Nodal Officer Console for Karnataka departments and CeG administrators. Triage district grievances and public suggestions, update 15-day Sakala stages, and publish signed action notes.',
    navDocket: 'Public Docket',
    navApps: 'App Directory',
    navTrack: 'Track Issue',
    navDepartments: 'Departments',
    navSubmit: 'Public Suggestions',
    navMyLedger: 'My Ledger',
    navTriage: 'Triage Queue',
    publicLoginBtn: 'Public Citizen Login',
    staffLoginBtn: 'Govt Staff Login',
    submitSuggestionBtn: 'Add Public Suggestion',
    browseDocketBtn: 'Browse Public Docket',
    trackIssueBtn: 'Track by Code',
    districtBreakdownTitle: 'District-Wise Citizen Docket (Click to Filter)',
    slaLabel: '15-Day Sakala SLA',
  },
  kn: {
    portalTitle: 'ಕರ್ನಾಟಕ ಆ್ಯಪ್ಸ್ · ಜನಸ್ಪಂದನ',
    portalSubtitle:
      'apps.karnataka.gov.in/app/200/en · ಸಾರ್ವಜನಿಕ ಕುಂದುಕೊರತೆ ಮತ್ತು ಸಲಹಾ ಪೋರ್ಟಲ್',
    serviceStrip:
      'ಕರ್ನಾಟಕ ಸರ್ಕಾರ · ಮುಖಪುಟ / ನಾಗರಿಕ ಸೇವೆಗಳು / ಇ-ಆಡಳಿತ / ಆ್ಯಪ್ #200: ಜನಸ್ಪಂದನ · ಸಹಾಯವಾಣಿ: 1902',
    heroKicker: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಆ್ಯಪ್ ಡೈರೆಕ್ಟರಿ · ಆ್ಯಪ್ #200 (ಜನಸ್ಪಂದನ - iPGRS)',
    heroHeadline:
      'ಜನಸ್ಪಂದನ ಆ್ಯಪ್ ಪೋರ್ಟಲ್ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಸಲಹಾ ಪೆಟ್ಟಿಗೆ.',
    heroStaffHeadline:
      'ನಾಗರಿಕ ಸಲಹೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಅಧಿಕೃತ ಇಲಾಖಾ ಉತ್ತರಗಳನ್ನು ಪ್ರಕಟಿಸಿ.',
    heroBody:
      'ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಅಧಿಕೃತ ಆ್ಯಪ್ ಪೋರ್ಟಲ್ (ಆ್ಯಪ್ #200: ಜನಸ್ಪಂದನ / iPGRS) ಮಾದರಿಯ ವೇದಿಕೆ. ಸರ್ಕಾರಿ ಆ್ಯಪ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಸಾರ್ವಜನಿಕ ಸಲಹೆಗಳನ್ನು ಸಲ್ಲಿಸಿ, 15 ದಿನಗಳ ಸಕಾಲ ಸ್ಥಿತಿಗತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ ಮತ್ತು ಜಿಲ್ಲಾ ಆದ್ಯತೆಗಳನ್ನು ಬೆಂಬಲಿಸಿ.',
    heroStaffBody:
      'ಕರ್ನಾಟಕ ಇಲಾಖಾ ನೋಡಲ್ ಅಧಿಕಾರಿಗಳ ತಪಾಸಣಾ ವೇದಿಕೆ. ಜಿಲ್ಲಾ ಸಲಹೆಗಳನ್ನು ವಿಂಗಡಿಸಿ, ಹಂತಗಳನ್ನು ನವೀಕರಿಸಿ ಮತ್ತು ಅಧಿಕೃತ ಕ್ರಮದ ವಿವರಗಳನ್ನು ಪ್ರಕಟಿಸಿ.',
    navDocket: 'ಸಾರ್ವಜನಿಕ ಪಟ್ಟಿ',
    navApps: 'ಆ್ಯಪ್ ಡೈರೆಕ್ಟರಿ',
    navTrack: 'ಸ್ಥಿತಿ ಟ್ರ್ಯಾಕ್',
    navDepartments: 'ಇಲಾಖೆಗಳು',
    navSubmit: 'ಸಲಹೆ ಸಲ್ಲಿಸಿ',
    navMyLedger: 'ನನ್ನ ಅರ್ಜಿಗಳು',
    navTriage: 'ಅಧಿಕಾರಿ ಪರಿಶೀಲನೆ',
    publicLoginBtn: 'ಸಾರ್ವಜನಿಕ ಲಾಗಿನ್',
    staffLoginBtn: 'ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ ಲಾಗಿನ್',
    submitSuggestionBtn: 'ಸಾರ್ವಜನಿಕ ಸಲಹೆ ನೀಡಿ',
    browseDocketBtn: 'ಪಟ್ಟಿ ನೋಡಿ',
    trackIssueBtn: 'ಕೋಡ್ ಮೂಲಕ ಟ್ರ್ಯಾಕ್',
    districtBreakdownTitle: 'ಜಿಲ್ಲಾವಾರು ಸಾರ್ವಜನಿಕ ಸಲಹೆಗಳು (ಫಿಲ್ಟರ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ)',
    slaLabel: '15-ದಿನದ ಸಕಾಲ ಅವಧಿ',
  },
};

export function getDepartmentLabel(
  dept: Department,
  lang: PortalLanguage
): string {
  return DEPARTMENT_KARNATAKA_LABELS[dept]?.[lang] || dept;
}

export function getStatusLabel(
  status: SuggestionStatus,
  lang: PortalLanguage
): string {
  return STATUS_LABELS[status]?.[lang] || status;
}

export function getScopeLabel(
  scope: ImpactScope,
  lang: PortalLanguage
): string {
  return SCOPE_LABELS[scope]?.[lang] || scope;
}

export function getElapsedDays(ts?: { toDate?: () => Date }): number | null {
  if (!ts?.toDate) return null;
  const diffMs = Date.now() - ts.toDate().getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}
