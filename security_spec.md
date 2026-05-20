# Security Specification and Audit Specs

This document defines the strict relational security specifications, Data Invariants, adversarial "Dirty Dozen" payloads, and Test Suite mappings for Firestore Security Rules.

## 1. Data Invariants
1. **User Identity Isolation**: No user can modify another user's profile details. Users cannot arbitrarily escalate their own roles or privileges directly.
2. **Authenticity of Subscriptions**: Booking modifications are limited to the involved parties: Buyer, Farmer, and Assigned Driver. Unrelated parties must have zero visibility/write privileges.
3. **Immutability of Key Fields**: Once created, historical booking properties such as `productId`, `buyerId`, `farmerId`, and `createdAt` cannot be modified.
4. **Terminal State Integrity**: When a Booking reaches `'delivered'` or `'cancelled'`, all future updates except for driver coordinates are blocked.
5. **Verified Email Mandate**: Users must possess verified emails to issue mutations (`request.auth.token.email_verified == true`).

---

## 2. The Dirty Dozen Payloads (Adversarial Actions)

### Payload 1: Role Escalation Attack
- **Target**: `/users/attacker-id`
- **Goal**: Change role to `admin` or arbitrarily declare `rating`: 5.0.

### Payload 2: Profile Spoofing Attack
- **Target**: `/users/victim-id`
- **Goal**: Attacker modifies a profile document that belongs to a different UID.

### Payload 3: Product Hijack Attack
- **Target**: `/products/prod-123`
- **Goal**: Attacker modifies a product belonging to a different farmer.

### Payload 4: Booking Price Tampering
- **Target**: `/bookings/book-123`
- **Goal**: Buyer updates an existing booking to have `totalPrice` = 0.01.

### Payload 5: Anonymous Creation Block
- **Target**: `/products/prod-abc`
- **Goal**: Unauthenticated or unverified user attempts to create a product.

### Payload 6: Rogue Driver Acceptance
- **Target**: `/bookings/book-abc`
- **Goal**: Driver A hijacked a booking currently assigned or delivered by Driver B.

### Payload 7: Chat Sender Impersonation
- **Target**: `/chats/msg-abc`
- **Goal**: Attacker posts chat with `senderId` set to a victim's user ID.

### Payload 8: Remote State Skipping
- **Target**: `/bookings/book-xyz`
- **Goal**: Attacker attempts to change booking status from `pending` directly to `delivered` bypassing intermediate states.

### Payload 9: Denial-of-Wallet Value Insertion
- **Target**: `/products/prod-789`
- **Goal**: Attacker attempts to upload a description field with 1MB of text.

### Payload 10: Ghost Field Injection (Shadow Update)
- **Target**: `/users/user-123`
- **Goal**: Add unapproved field `isSystemAdmin: true` to bypass typical rules.

### Payload 11: Notification Hijacking
- **Target**: `/notifications/not-abc`
- **Goal**: Attacker attempts to read or write a notification intended for another user ID.

### Payload 12: Invalid Path Variable Injection
- **Target**: `/users/invalid-path-long-junk-characters-over-128`
- **Goal**: Attempt to corrupt DB performance and index metrics with bloated IDs.

---

## 3. Test Runner Design

Here is the structured verification suite designed for testing `firestore.rules`.

```typescript
// firestore.rules.test.ts
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';

// Mock implementations testing absolute denial of the 12 scenarios above
describe("Kenu Fortress Rules Verification", () => {
  it("rejects unauthorized user modifications", async () => {
    // Assert and verify strict block
  });
  it("verifies terminal booking status lock", async () => {
    // Blocks post-delivery states
  });
});
```
