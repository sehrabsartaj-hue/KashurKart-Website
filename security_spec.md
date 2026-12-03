# KashurKart Firestore Security Specification

## Data Invariants
1. **Owner Role Separation & Bootstrap**: Only the verified initial store owner (`itooehaan@gmail.com`, `email_verified == true`) or trusted UID entries explicitly provisioned in `/admins/{uid}` satisfy `isAdmin()`. Normal customers are strictly separated and cannot elevate themselves to owner status.
2. **Product Catalog Integrity**: Only verified store owners (`isAdmin()`) may create, update, or delete `/products/{productId}` documents. Public storefront shoppers may only read documents where `published == true`.
3. **Order PII Isolation**: `/orders/{orderId}` contains customer PII (`customerName`, `customerEmail`, `customerPhone`, `deliveryAddress`). Unauthenticated users and other shoppers can never `get`, `list`, `update`, or `delete` someone else's order.
4. **Validated Order Creation**: Checkout submissions must pass strict schema validation (`isValidOrder`), enforce `status == 'Pending'`, require positive totals (`total > 0`), bound array sizes (`items.size() >= 1 && items.size() <= 50`), and match `createdAt == request.time` and `updatedAt == request.time`.
5. **Immutable Order Ownership & Timestamps**: `orderNumber`, `customerUid`, and `createdAt` are immutable after creation. Only verified store owners can transition `status` across the fulfillment lifecycle.
6. **Privilege Escalation Prevention**: Normal users cannot write to `/admins/{userId}` or `/storeMeta/{metaId}` or inject unverified shadow fields (`hasOnly`).

## Dirty Dozen Adversarial Payloads
1. **Ghost Field on Product Create**: `{ id: "p1", ..., isVerified: true }` -> `PERMISSION_DENIED` (blocked by `hasOnly`).
2. **Non-Admin Product Publish**: Customer creates or updates `/products/p1` -> `PERMISSION_DENIED`.
3. **Unpublished Product Read by Customer**: Customer `get` on `/products/draft-1` where `published == false` -> `PERMISSION_DENIED`.
4. **Oversized Product ID**: `/products/${"a".repeat(200)}` -> `PERMISSION_DENIED` (blocked by `isValidId`).
5. **Negative Product Price / Stock**: `{ ..., price: -50, stock: -1 }` -> `PERMISSION_DENIED`.
6. **Unbounded Images Array**: `{ ..., images: Array(20).fill("https://...") }` -> `PERMISSION_DENIED` (`images.size() <= 8`).
7. **Order PII Scraping (Blanket List)**: Non-admin queries `/orders` without `customerUid == request.auth.uid` -> `PERMISSION_DENIED`.
8. **Order Spoofing Status on Create**: Checkout payload sets `status: "Delivered"` instead of `"Pending"` -> `PERMISSION_DENIED`.
9. **Spoofed Customer UID on Order Create**: Authenticated user A creates an order with `customerUid: "userB"` -> `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: Order or product create with `createdAt: "2020-01-01"` instead of `request.time` -> `PERMISSION_DENIED`.
11. **Customer Order Status Escalation**: Customer updates their own order `status` to `"Delivered"` -> `PERMISSION_DENIED`.
12. **Unverified Admin Email Spoof**: User with matching email but `email_verified: false` attempts admin read/write -> `PERMISSION_DENIED`.
