# SmartPay Security Specification (Phase 0: Payload-First Security TDD)

## 1. Data Invariants
1. **User Isolation & PII Protection**: A `/users/{userId}` document contains PII (`email`, `phone`, `smartPayId`) and simulated `walletBalance`. Only the authenticated, email-verified user whose `request.auth.uid == userId` may read or update their profile. Blanket reads and cross-user queries are forbidden.
2. **Master Gate on Subcollections**: Every `/users/{userId}/transactions/{txId}` and `/users/{userId}/beneficiaries/{beneficiaryId}` document must belong to an existing parent `/users/{userId}` document (`exists(...)`) and match `request.auth.uid == userId`.
3. **Ledger Immutability (Terminal State Locking)**: Once a simulated transaction (`status: 'success' | 'failed'`) is created, it cannot be modified via `update`.
4. **Strict Payload Blueprints & Size Caps**: All documents require exact key allowlists (`hasAll` + `hasOnly`), type validations, numeric range checks (`walletBalance >= 0`, `amount > 0 && amount <= 500000`), and string length limits (`maxLength` synchronized with `firebase-blueprint.json`).
5. **Server Timestamp Enforcement**: `createdAt` and `updatedAt` must strictly equal `request.time` on creation, and `createdAt` + `uid` are immutable across updates.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-User Profile Read**: User B attempts `get(/users/userA)` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: User with `email_verified: false` attempts to create `/users/{uid}` -> `PERMISSION_DENIED`.
3. **Shadow Ghost Field Injection**: User A creates `/users/{uid}` with extra field `isAdmin: true` -> `PERMISSION_DENIED` (`hasOnly` blocks unknown fields).
4. **UID Spoofing**: User A creates `/users/{userA}/transactions/tx1` with `uid: "userB"` -> `PERMISSION_DENIED`.
5. **Negative Wallet Balance**: User A updates `/users/{userA}` setting `walletBalance: -500` -> `PERMISSION_DENIED`.
6. **Zero or Negative Transaction Amount**: User A creates transaction with `amount: -100` or `amount: 0` -> `PERMISSION_DENIED`.
7. **Transaction Tampering (Update Terminal State)**: User A attempts `update(/users/{userA}/transactions/tx1, { status: "success", amount: 999999 })` -> `PERMISSION_DENIED` (`allow update: if false`).
8. **Client-Spoofed Timestamp**: User A creates transaction with `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
9. **ID Poisoning**: User A attempts to write `/users/{userA}/transactions/../../etc/passwd` or 1.5KB ID -> `PERMISSION_DENIED` (`isValidId` rejects non-alphanumeric or oversized IDs).
10. **Immutable Field Overwrite**: User A updates `/users/{userA}` trying to alter `createdAt` or `email` -> `PERMISSION_DENIED` (`affectedKeys().hasOnly(...)` + immutability check).
11. **Orphaned Subcollection Write**: User A creates `/users/{userA}/transactions/tx1` before `/users/{userA}` exists -> `PERMISSION_DENIED` (`parentUserExists` Master Gate).
12. **Blanket Collection Listing**: User A attempts `list(/users)` without `where('uid', '==', auth.uid)` -> `PERMISSION_DENIED` (`resource.data.uid == request.auth.uid`).
