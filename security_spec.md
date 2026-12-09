# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Identity Integrity**: Every suggestion, endorsement, comment, and private profile must bind `authorId`/`userId`/`uid` strictly to `request.auth.uid`, and require `request.auth.token.email_verified == true`.
2. **PII Isolation**: Resident emails and notification preferences live exclusively in `/users/{userId}/private/profile` and are never readable by other residents.
3. **Immutable Origination**: `authorId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. **Controlled State Machine**: Residents can only create suggestions with `status == 'Submitted'`, `endorsementCount == 0`, `commentCount == 0`, and without `officialResponse`. Only verified municipal staff (`isAdmin()`) may alter `status` or write `officialResponse`, `officialResponderName`, or `officialRespondedAt`.
5. **Terminal State Locking**: Once a suggestion reaches `Completed` or `Declined`, non-admin edits and endorsements are blocked.
6. **Atomic Endorsement & Comment Counters**: Endorsing or un-endorsing a suggestion requires an atomic batch modifying both `/suggestions/{suggestionId}` (`endorsementCount` delta `±1`) and `/suggestions/{suggestionId}/endorsements/{uid}` (`existsAfter` / `!existsAfter`). Adding a comment requires atomically incrementing `commentCount` by `+1` on the parent suggestion.
7. **Master Gate on Subcollections**: Endorsements and comments are only accessible if the parent suggestion exists and is `public` (or the requester is the parent author or `isAdmin()`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Spoofed Author ID**: Citizen creates `/suggestions/s1` with `authorId: "other_uid"`. -> `PERMISSION_DENIED`
2. **Pre-Approved Status Injection**: Citizen creates `/suggestions/s2` with `status: "Planned"` or `officialResponse: "Approved"`. -> `PERMISSION_DENIED`
3. **Inflated Endorsement Seed**: Citizen creates `/suggestions/s3` with `endorsementCount: 500`. -> `PERMISSION_DENIED`
4. **Shadow Field Injection**: Citizen updates `/suggestions/s1` adding `{ isFeatured: true }`. -> `PERMISSION_DENIED`
5. **Unverified Email Bypass**: User with `email_verified: false` claiming admin email tries to update suggestion status. -> `PERMISSION_DENIED`
6. **Private Suggestion Scraping**: Unauthenticated or non-owner resident queries `/suggestions` without `visibility == 'public'` or reads a `private` suggestion. -> `PERMISSION_DENIED`
7. **PII Cross-Read**: Resident A attempts `get` on `/users/residentB/private/profile`. -> `PERMISSION_DENIED`
8. **Non-Atomic Endorsement Counter Pump**: Resident updates `endorsementCount: existing + 1` on `/suggestions/s1` without creating `/endorsements/{uid}` in the same batch. -> `PERMISSION_DENIED`
9. **Double Endorsement**: Resident attempts to increment `endorsementCount` when `/endorsements/{uid}` already exists. -> `PERMISSION_DENIED`
10. **Staff Role Impersonation in Comments**: Resident posts a comment with `authorRole: "staff"`. -> `PERMISSION_DENIED`
11. **Terminal State Tampering**: Resident attempts to edit or endorse a suggestion whose status is `Completed`. -> `PERMISSION_DENIED`
12. **ID Poisoning / Oversized String**: Attacker submits a 2KB document ID or 50KB description string. -> `PERMISSION_DENIED`
