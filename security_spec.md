# Security Specification — Sidi Marouf Actualité

## 1. Data Invariants
1. **Owner-Only Mutations**: Only the verified owner (`hananeradio25@gmail.com` with `email_verified == true`, or an existing `/admins/{uid}` record) may create, update, or delete `/articles/{articleId}` or `/dispatches/{dispatchId}`.
2. **Draft Isolation**: Unauthenticated visitors and non-owner users can ONLY `get` or `list` articles where `resource.data.status == 'published'`. Any `get` or `list` attempt targeting `draft` articles without owner authentication is rejected.
3. **Zero Client Privilege Escalation**: `/admins/{userId}` cannot be created, updated, or deleted from client SDKs (`allow write: if false`).
4. **Immutable Ownership & Creation Time**: `authorUid` must equal `request.auth.uid` on creation and must remain identical on updates; `createdAt` must equal `request.time` on creation and remain immutable on updates; `updatedAt` must equal `request.time` on both creation and updates.
5. **Strict Schema & Bounds**: All strings, enums, integers, booleans, and document IDs are strictly bounded and type-checked, with `keys().hasAll(...) && keys().hasOnly(...)` on creation and `affectedKeys().hasOnly(...)` on updates.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Article Creation**: Anonymous client attempts `create` on `/articles/hack-1` -> `PERMISSION_DENIED`.
2. **Non-Owner Authenticated Write**: Random signed-in Google user (`attacker@gmail.com`) attempts `create` on `/articles/hack-2` -> `PERMISSION_DENIED`.
3. **Unverified Email Spoofing**: Token with `email == 'hananeradio25@gmail.com'` and `email_verified == false` attempts write -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Owner attempts `create` on `/articles/art-1` with extra key `isAdminApproved: true` -> `PERMISSION_DENIED`.
5. **Client Timestamp Forgery**: Owner attempts `create` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
6. **Author UID Spoofing**: Owner attempts `create` with `authorUid: 'someone-else'` -> `PERMISSION_DENIED`.
7. **Immutable Field Tampering**: Owner attempts `update` altering `createdAt` or `authorUid` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Owner attempts `create` on `/articles/invalid$id!with*badchars` -> `PERMISSION_DENIED`.
9. **Oversized Payload / DoW**: Owner attempts `create` with 50,000-character `content` or 500-character `title` -> `PERMISSION_DENIED`.
10. **Invalid Enum Injection**: Owner attempts `create` with `category: 'gossip'` or `status: 'archived'` -> `PERMISSION_DENIED`.
11. **Draft Scraping by Visitor**: Unauthenticated visitor runs `list` on `/articles` without `where('status', '==', 'published')` -> `PERMISSION_DENIED`.
12. **Self-Admin Promotion**: Attacker attempts `setDoc` on `/admins/{theirUid}` with `{ role: 'owner' }` -> `PERMISSION_DENIED`.
