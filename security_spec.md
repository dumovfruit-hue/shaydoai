# Security Specification — SHAYDO ISLAM AI

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every user document and subcollection document under `/users/{userId}` can only be read, queried, updated, or deleted by the verified authenticated user whose `request.auth.uid == userId`.
2. **Email Verification Gate**: Standard writes require `request.auth.token.email_verified == true`.
3. **Referential Integrity**: A `CategoryItem` can only be created or moved into a `categoryId` that exists in `/users/{userId}/categories/{categoryId}`. An `AiChatMessage` can only be created inside an existing `/users/{userId}/chats/{chatId}`.
4. **Immutable Ownership & Timestamps**: `uid` / `userId` and `createdAt` cannot be modified after document creation; `createdAt == request.time` on creation and `updatedAt == request.time` on update.
5. **Bounded Payload & Path Hardening**: Every path parameter matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string/number field enforces bounded lengths and types.
6. **Zero PII Leakage**: `/users/{userId}` does not allow `list` queries and restricts `get` strictly to `request.auth.uid == userId`.

## 2. Adversarial "Dirty Dozen" Payloads Blocked by Rules
1. Unauthenticated read/write to `/users/uid1/categories/cat1` -> `PERMISSION_DENIED`.
2. Cross-tenant `get` or `list` on `/users/victimUid/bookmarks` by `attackerUid` -> `PERMISSION_DENIED`.
3. Unverified email user (`email_verified: false`) attempting `create` on `/users/uid1/categories/cat1` -> `PERMISSION_DENIED`.
4. Shadow field injection (`{ isAdmin: true }` or `{ role: 'superadmin' }`) on `/users/uid1` -> `PERMISSION_DENIED` (`hasOnly`).
5. Identity spoofing (`userId: 'otherUid'`) inside `/users/uid1/categories/cat1` -> `PERMISSION_DENIED`.
6. Timestamp tampering (`createdAt: '2020-01-01'` or client-forged `updatedAt`) -> `PERMISSION_DENIED` (`== request.time`).
7. ID poisoning (2KB path ID string in `categoryId` or `bookmarkId`) -> `PERMISSION_DENIED` (`isValidId`).
8. Orphaned `CategoryItem` pointing to non-existent `categoryId` -> `PERMISSION_DENIED` (`exists()`).
9. Orphaned `AiChatMessage` pointing to non-existent `chatId` -> `PERMISSION_DENIED` (`exists()`).
10. Payload flooding (`title` > 200 chars or `text` > 12000 chars) -> `PERMISSION_DENIED`.
11. Mutating immutable `userId` or `createdAt` on `update` -> `PERMISSION_DENIED`.
12. Blanket `list` scraping of `/users` collection -> `PERMISSION_DENIED`.
