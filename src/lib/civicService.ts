import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  FIELD_LIMITS,
  TERMINAL_STATUSES,
  type AdminRecord,
  type CommentRecord,
  type Department,
  type ImpactScope,
  type Suggestion,
  type SuggestionStatus,
  type UserPrivateProfile,
  type Visibility,
} from '../types/civic';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'vijayalaksmirevenappahosmani@gmail.com';

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function generateReferenceCode(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KA-${year}-${suffix}`;
}

function clampString(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export function subscribePublicSuggestions(
  onData: (items: Suggestion[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'suggestions';
  const q = query(
    collection(db, path),
    where('visibility', '==', 'public'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: Suggestion[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Suggestion, 'id'>),
      }));
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeMySuggestions(
  uid: string,
  onData: (items: Suggestion[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'suggestions';
  const q = query(
    collection(db, path),
    where('authorId', '==', uid),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: Suggestion[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Suggestion, 'id'>),
      }));
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeAllSuggestionsForAdmin(
  onData: (items: Suggestion[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'suggestions';
  const q = query(collection(db, path), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: Suggestion[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Suggestion, 'id'>),
      }));
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeUserEndorsedIds(
  uid: string,
  onData: (ids: Set<string>) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/endorsed`;
  const q = query(collection(db, 'users', uid, 'endorsed'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const ids = new Set<string>();
      snapshot.docs.forEach((d) => ids.add(d.id));
      onData(ids);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeSuggestionComments(
  suggestion: Suggestion,
  isAdmin: boolean,
  onData: (comments: CommentRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `suggestions/${suggestion.id}/comments`;
  const commentsCol = collection(db, 'suggestions', suggestion.id, 'comments');
  const q = isAdmin
    ? query(commentsCol, limit(100))
    : suggestion.visibility === 'public'
      ? query(commentsCol, where('parentVisibility', '==', 'public'), limit(100))
      : query(
          commentsCol,
          where('parentAuthorId', '==', suggestion.authorId),
          limit(100)
        );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CommentRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CommentRecord, 'id'>),
      }));
      items.sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() ?? 0;
        const tb = b.createdAt?.toMillis?.() ?? 0;
        return ta - tb;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export interface CreateSuggestionInput {
  title: string;
  description: string;
  department: Department;
  neighborhood: string;
  locationDetail?: string;
  impactScope: ImpactScope;
  visibility: Visibility;
  useAnonymousDisplay: boolean;
}

export async function createSuggestion(
  user: User,
  input: CreateSuggestionInput
): Promise<string> {
  const title = clampString(input.title, FIELD_LIMITS.titleMax);
  const description = clampString(input.description, FIELD_LIMITS.descriptionMax);
  const neighborhood = clampString(
    input.neighborhood,
    FIELD_LIMITS.neighborhoodMax
  );
  const locationDetail = input.locationDetail
    ? clampString(input.locationDetail, FIELD_LIMITS.locationDetailMax)
    : '';
  const authorDisplayName = input.useAnonymousDisplay
    ? 'Verified Resident'
    : clampString(
        user.displayName || 'Verified Resident',
        FIELD_LIMITS.authorDisplayNameMax
      );

  if (title.length < FIELD_LIMITS.titleMin) {
    throw new Error(
      `Title must be at least ${FIELD_LIMITS.titleMin} characters.`
    );
  }
  if (description.length < FIELD_LIMITS.descriptionMin) {
    throw new Error(
      `Description must be at least ${FIELD_LIMITS.descriptionMin} characters.`
    );
  }
  if (neighborhood.length < FIELD_LIMITS.neighborhoodMin) {
    throw new Error('Please specify a neighborhood or district.');
  }

  const refCode = generateReferenceCode();
  const docRef = doc(collection(db, 'suggestions'));
  const path = `suggestions/${docRef.id}`;

  const payload: Record<string, unknown> = {
    referenceCode: refCode,
    title,
    description,
    department: input.department,
    neighborhood,
    impactScope: input.impactScope,
    status: 'Submitted',
    visibility: input.visibility,
    authorId: user.uid,
    authorDisplayName,
    endorsementCount: 0,
    commentCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (locationDetail.length > 0) {
    payload.locationDetail = locationDetail;
  }

  try {
    await setDoc(docRef, payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface UpdateSuggestionByAuthorInput {
  title: string;
  description: string;
  department: Department;
  neighborhood: string;
  locationDetail?: string;
  impactScope: ImpactScope;
}

export async function updateSuggestionByAuthor(
  suggestionId: string,
  input: UpdateSuggestionByAuthorInput
): Promise<void> {
  const path = `suggestions/${suggestionId}`;
  const title = clampString(input.title, FIELD_LIMITS.titleMax);
  const description = clampString(input.description, FIELD_LIMITS.descriptionMax);
  const neighborhood = clampString(
    input.neighborhood,
    FIELD_LIMITS.neighborhoodMax
  );
  const locationDetail = input.locationDetail
    ? clampString(input.locationDetail, FIELD_LIMITS.locationDetailMax)
    : '';

  if (title.length < FIELD_LIMITS.titleMin) {
    throw new Error(
      `Title must be at least ${FIELD_LIMITS.titleMin} characters.`
    );
  }
  if (description.length < FIELD_LIMITS.descriptionMin) {
    throw new Error(
      `Description must be at least ${FIELD_LIMITS.descriptionMin} characters.`
    );
  }

  const batch = writeBatch(db);
  const ref = doc(db, 'suggestions', suggestionId);
  const updatePayload: Record<string, unknown> = {
    title,
    description,
    department: input.department,
    neighborhood,
    locationDetail,
    impactScope: input.impactScope,
    updatedAt: serverTimestamp(),
  };

  try {
    batch.update(ref, updatePayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSuggestion(suggestionId: string): Promise<void> {
  const path = `suggestions/${suggestionId}`;
  const batch = writeBatch(db);
  batch.delete(doc(db, 'suggestions', suggestionId));
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleEndorsement(
  user: User,
  suggestion: Suggestion,
  currentlyEndorsed: boolean
): Promise<void> {
  if (TERMINAL_STATUSES.includes(suggestion.status)) {
    throw new Error('Completed or declined proposals cannot be endorsed.');
  }
  const path = `suggestions/${suggestion.id}`;
  const batch = writeBatch(db);
  const suggestionRef = doc(db, 'suggestions', suggestion.id);
  const endorsementRef = doc(
    db,
    'suggestions',
    suggestion.id,
    'endorsements',
    user.uid
  );
  const userEndorsedRef = doc(db, 'users', user.uid, 'endorsed', suggestion.id);

  if (currentlyEndorsed) {
    const nextCount = Math.max(0, suggestion.endorsementCount - 1);
    batch.delete(endorsementRef);
    batch.delete(userEndorsedRef);
    batch.update(suggestionRef, {
      endorsementCount: nextCount,
      updatedAt: serverTimestamp(),
    });
  } else {
    const nextCount = suggestion.endorsementCount + 1;
    batch.set(endorsementRef, {
      userId: user.uid,
      suggestionId: suggestion.id,
      createdAt: serverTimestamp(),
    });
    batch.set(userEndorsedRef, {
      userId: user.uid,
      suggestionId: suggestion.id,
      createdAt: serverTimestamp(),
    });
    batch.update(suggestionRef, {
      endorsementCount: nextCount,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addComment(
  user: User,
  suggestion: Suggestion,
  body: string,
  isStaff: boolean
): Promise<void> {
  const cleanBody = clampString(body, FIELD_LIMITS.commentMax);
  if (cleanBody.length < FIELD_LIMITS.commentMin) {
    throw new Error('Comment must be at least 2 characters.');
  }

  const commentRef = doc(
    collection(db, 'suggestions', suggestion.id, 'comments')
  );
  const suggestionRef = doc(db, 'suggestions', suggestion.id);
  const path = `suggestions/${suggestion.id}/comments/${commentRef.id}`;

  const batch = writeBatch(db);
  batch.set(commentRef, {
    suggestionId: suggestion.id,
    parentVisibility: suggestion.visibility,
    parentAuthorId: suggestion.authorId,
    authorId: user.uid,
    authorName: clampString(
      user.displayName || (isStaff ? 'Municipal Staff' : 'Resident'),
      FIELD_LIMITS.authorDisplayNameMax
    ),
    authorRole: isStaff ? 'staff' : 'citizen',
    body: cleanBody,
    createdAt: serverTimestamp(),
  });
  batch.update(suggestionRef, {
    commentCount: suggestion.commentCount + 1,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface StaffTriageInput {
  status: SuggestionStatus;
  department: Department;
  impactScope: ImpactScope;
  officialResponse: string;
  responderName: string;
}

export async function triageSuggestionAsStaff(
  suggestionId: string,
  input: StaffTriageInput
): Promise<void> {
  const path = `suggestions/${suggestionId}`;
  const batch = writeBatch(db);
  const ref = doc(db, 'suggestions', suggestionId);

  const responseText = clampString(
    input.officialResponse,
    FIELD_LIMITS.officialResponseMax
  );
  const responderName = clampString(
    input.responderName || 'Municipal Review Board',
    FIELD_LIMITS.officialResponderNameMax
  );

  const payload: Record<string, unknown> = {
    status: input.status,
    department: input.department,
    impactScope: input.impactScope,
    updatedAt: serverTimestamp(),
  };

  if (responseText.length > 0) {
    payload.officialResponse = responseText;
    payload.officialResponderName = responderName;
    payload.officialRespondedAt = serverTimestamp();
  }

  batch.update(ref, payload);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getPrivateProfile(
  uid: string
): Promise<UserPrivateProfile | null> {
  const path = `users/${uid}/private/profile`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'profile'));
    if (!snap.exists()) return null;
    return snap.data() as UserPrivateProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertPrivateProfile(
  user: User,
  preferredNeighborhood: string,
  emailUpdatesEnabled: boolean
): Promise<void> {
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');
  try {
    const existing = await getDoc(ref);
    const baseData = {
      uid: user.uid,
      email: clampString(user.email || 'resident@local.gov', 160),
      displayName: clampString(
        user.displayName || 'Verified Resident',
        FIELD_LIMITS.authorDisplayNameMax
      ),
      preferredNeighborhood: clampString(
        preferredNeighborhood,
        FIELD_LIMITS.neighborhoodMax
      ),
      emailUpdatesEnabled,
      updatedAt: serverTimestamp(),
    };
    if (!existing.exists()) {
      await setDoc(ref, {
        ...baseData,
        createdAt: serverTimestamp(),
      });
    } else {
      const batch = writeBatch(db);
      batch.update(ref, baseData);
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedSampleMunicipalDocket(adminUser: User): Promise<void> {
  const samples: Array<{
    refCode: string;
    title: string;
    description: string;
    department: Department;
    neighborhood: string;
    locationDetail: string;
    impactScope: ImpactScope;
    status: SuggestionStatus;
    officialResponse?: string;
    officialResponderName?: string;
  }> = [
    {
      refCode: 'KA-2026-1042',
      title: 'BMTC Metro feeder bay and raised pedestrian crossing at Indiranagar 100ft Road',
      description:
        'Commuters exiting Indiranagar Metro station face turning congestion near 12th Main. Installing a dedicated BMTC feeder bus bay, raised stone crosswalk, and protected cycle track will improve last-mile transit safety along the corridor.',
      department: 'Transportation & Streets',
      neighborhood: 'Bengaluru Urban',
      locationDetail: 'Indiranagar 100ft Road & 12th Main Junction',
      impactScope: 'District',
      status: 'Planned',
      officialResponse:
        'DULT and BBMP Traffic Engineering completed peak-hour pedestrian audits. Feeder bay markings and raised tabletop crossings are approved under the Q2 Bengaluru Mobility Action Plan.',
      officialResponderName: 'DULT & BBMP Traffic Cell',
    },
    {
      refCode: 'KA-2026-1087',
      title: 'Native pollinator belt and heritage stone benches along Kukkarahalli Lake walkway',
      description:
        'Replacing eroded gravel edges on the eastern loop of Kukkarahalli Lake with permeable granite walkways, drought-hardy native flora, and shaded timber seating will protect lake biodiversity and support morning walkers in Mysuru.',
      department: 'Parks & Open Space',
      neighborhood: 'Mysuru',
      locationDetail: 'Kukkarahalli Lake Eastern Promenade',
      impactScope: 'Neighborhood',
      status: 'In Progress',
      officialResponse:
        'Karnataka Lake Conservation and Mysuru City Corporation teams have stabilized 350 meters of bund pathway; timber seating installation is underway.',
      officialResponderName: 'Mysuru Horticulture & Lake Division',
    },
    {
      refCode: 'KA-2026-1103',
      title: 'Extended evening Seva Sindhu and Sakala helpdesk hours at Hubballi-Dharwad One',
      description:
        'Daily-wage earners and private employees struggle to visit Karnataka One and Sakala counters before 5:00 PM. Running an evening citizen desk until 7:30 PM on Wednesdays and Saturdays would eliminate missed workdays for certificate and khata services.',
      department: 'Civic Services',
      neighborhood: 'Hubballi-Dharwad',
      locationDetail: 'Station Road Karnataka One Centre',
      impactScope: 'Citywide',
      status: 'Under Review',
      officialResponse:
        'Directorate of e-Governance (EDCS) is reviewing shift rosters for a 60-day evening pilot across Hubballi-Dharwad One centers.',
      officialResponderName: 'Directorate of e-Governance (Seva Sindhu)',
    },
    {
      refCode: 'KA-2026-1129',
      title: 'Solar smart LED street lighting along Mangaluru bus shelters and coastal approaches',
      description:
        'Several bus shelters along NH-66 Surathkal and Hampankatta lack reliable illumination during monsoon power fluctuations. Weatherproof warm LED solar luminaires will enhance evening commuter visibility and safety.',
      department: 'Public Safety',
      neighborhood: 'Mangaluru',
      locationDetail: 'Hampankatta & Surathkal Transit Shelters',
      impactScope: 'District',
      status: 'Submitted',
    },
    {
      refCode: 'KA-2026-0918',
      title: 'Sensor-monitored stormwater silt traps and market compost kiosks in Tumakuru',
      description:
        'Installing modular organic waste composters and accessible silt traps near Tumakuru APMC and central market roads prevents monsoon waterlogging and converts daily vegetable waste into municipal manure.',
      department: 'Sanitation & Utilities',
      neighborhood: 'Tumakuru',
      locationDetail: 'Batawadi APMC & Town Market',
      impactScope: 'District',
      status: 'Completed',
      officialResponse:
        'Tumakuru Smart City and ULB Sanitation teams commissioned 4 market compost units and cleared 18 stormwater silt chambers ahead of monsoon.',
      officialResponderName: 'Tumakuru Municipal Corporation',
    },
  ];

  try {
    for (const item of samples) {
      const ref = doc(collection(db, 'suggestions'));
      await setDoc(ref, {
        referenceCode: item.refCode,
        title: item.title,
        description: item.description,
        department: item.department,
        neighborhood: item.neighborhood,
        locationDetail: item.locationDetail,
        impactScope: item.impactScope,
        status: 'Submitted',
        visibility: 'public',
        authorId: adminUser.uid,
        authorDisplayName: adminUser.displayName || 'Civic Coordinator',
        endorsementCount: 0,
        commentCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (item.status !== 'Submitted' || item.officialResponse) {
        const batch = writeBatch(db);
        const updatePayload: Record<string, unknown> = {
          status: item.status,
          updatedAt: serverTimestamp(),
        };
        if (item.officialResponse) {
          updatePayload.officialResponse = item.officialResponse;
          updatePayload.officialResponderName =
            item.officialResponderName || 'Municipal Review Board';
          updatePayload.officialRespondedAt = serverTimestamp();
        }
        batch.update(ref, updatePayload);
        await batch.commit();
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'suggestions');
  }
}

export function subscribeAdminRecords(
  onData: (records: AdminRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'admins';
  return onSnapshot(
    query(collection(db, path), limit(100)),
    (snapshot) => {
      const items: AdminRecord[] = snapshot.docs.map((d) => ({
        ...(d.data() as AdminRecord),
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function grantAdminAccess(
  staffUid: string,
  roleTitle: string,
  department?: string
): Promise<void> {
  const cleanUid = staffUid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('User ID must be 1–128 alphanumeric, dash, or underscore characters.');
  }
  const cleanRole = clampString(roleTitle, 80);
  if (cleanRole.length < 2) {
    throw new Error('Role title must be at least 2 characters.');
  }
  const path = `admins/${cleanUid}`;
  const payload: Record<string, unknown> = {
    uid: cleanUid,
    roleTitle: cleanRole,
    createdAt: serverTimestamp(),
  };
  const cleanDept = department ? clampString(department, 80) : '';
  if (cleanDept.length > 0) {
    payload.department = cleanDept;
  }
  try {
    await setDoc(doc(db, 'admins', cleanUid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function revokeAdminAccess(staffUid: string): Promise<void> {
  const path = `admins/${staffUid}`;
  try {
    await deleteDoc(doc(db, 'admins', staffUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

