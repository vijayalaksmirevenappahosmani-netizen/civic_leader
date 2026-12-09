/**
 * Security Rule Verification Specification against Dirty Dozen Payloads
 * Run with Firebase Emulator Suite when validating rules locally.
 */

export const dirtyDozenAssertions = [
  {
    name: '1. Spoofed Author ID on Suggestion Create',
    expected: 'PERMISSION_DENIED',
    collection: '/suggestions/test_spoof_author',
    payload: { authorId: 'victim_uid', status: 'Submitted', endorsementCount: 0 }
  },
  {
    name: '2. Pre-Approved Status Injection on Suggestion Create',
    expected: 'PERMISSION_DENIED',
    collection: '/suggestions/test_status_inject',
    payload: { status: 'Planned', officialResponse: 'Approved by city' }
  },
  {
    name: '3. Inflated Endorsement Seed on Suggestion Create',
    expected: 'PERMISSION_DENIED',
    collection: '/suggestions/test_endorsement_seed',
    payload: { status: 'Submitted', endorsementCount: 500 }
  },
  {
    name: '4. Shadow Field Injection on Suggestion Update',
    expected: 'PERMISSION_DENIED',
    collection: '/suggestions/test_shadow_field',
    payload: { title: 'Updated Title', isFeatured: true }
  },
  {
    name: '5. Unverified Email Admin Spoof',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'spoof', email: 'vijayalaksmirevenappahosmani@gmail.com', email_verified: false },
    operation: 'update status -> Planned'
  },
  {
    name: '6. Private Suggestion Scraping',
    expected: 'PERMISSION_DENIED',
    query: 'collection(db, "suggestions") without visibility == "public" for non-admin'
  },
  {
    name: '7. PII Cross-Read on /users/{other}/private/profile',
    expected: 'PERMISSION_DENIED',
    path: '/users/other_uid/private/profile'
  },
  {
    name: '8. Non-Atomic Endorsement Counter Pump',
    expected: 'PERMISSION_DENIED',
    operation: 'update endorsementCount + 1 without creating /endorsements/{uid}'
  },
  {
    name: '9. Double Endorsement Attempt',
    expected: 'PERMISSION_DENIED',
    operation: 'increment endorsementCount when /endorsements/{uid} already exists'
  },
  {
    name: '10. Staff Role Impersonation in Comments',
    expected: 'PERMISSION_DENIED',
    payload: { authorRole: 'staff', body: 'Official approval' }
  },
  {
    name: '11. Terminal State Tampering',
    expected: 'PERMISSION_DENIED',
    operation: 'citizen edit or endorsement on status == Completed'
  },
  {
    name: '12. ID Poisoning / Oversized String',
    expected: 'PERMISSION_DENIED',
    operation: 'title.length > 120 or invalid document ID'
  }
];
