# Maayon Developers — Firestore Security Specification

## 1. Data Invariants
1. **Enquiries (`/enquiries/{enquiryId}`)**:
   - Anyone (public visitor) may submit a new enquiry, **only** with `status == "new"`, `createdAt == request.time`, valid bounded strings, and no extra/shadow fields.
   - Only verified admins may `get`, `list`, `update` (status transitions only), or `delete` enquiries (PII protection for phone/email/message).
2. **Projects (`/projects/{projectSlug}`)**:
   - Publicly readable (`get`, `list`) so visitors see all live projects on `/`, `/projects`, and `/projects/$slug`.
   - Only verified admins may `create`, `update`, or `delete` projects, with strict schema/size/slug validation and immutable `slug` and `createdAt`.
3. **Project Overrides (`/projectOverrides/{projectSlug}`)**:
   - Publicly readable (`get`, `list`) so admin edits or visibility toggles for built-in projects apply on `/`, `/projects`, and `/projects/$slug`.
   - Only verified admins may `create`, `update`, or `delete` overrides, with strict key allowlist and bounded strings.
4. **Banners (`/banners/{bannerId}`)**:
   - Publicly readable (`get`, `list`) so active banners display on the home page.
   - Only verified admins may `create`, `update`, or `delete` banners, with strict schema/size validation and immutable `createdAt`.
5. **Admins (`/admins/{userId}`)**:
   - Only readable by the owning user (`request.auth.uid == userId`) or an existing verified admin; never writable from client SDKs to prevent privilege escalation.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated `list` on `/enquiries` (PII scraping attempt).
2. Unauthenticated `get` on `/enquiries/{id}` (PII read attempt).
3. Unauthenticated `create` on `/enquiries` with `status: "closed"` (state shortcutting).
4. Unauthenticated `create` on `/enquiries` with `createdAt` forged to a client timestamp instead of `request.time`.
5. Unauthenticated `create` on `/enquiries` with shadow field `isAdmin: true`.
6. Unauthenticated `create` on `/enquiries` with 1MB `message` (Denial of Wallet).
7. Signed-in non-admin `create` on `/projects/{slug}`.
8. Admin `create` on `/projects/INVALID_SLUG!!` (ID poisoning / path traversal).
9. Unverified-email token claiming admin email (`email_verified: false`) writing `/banners/{id}`.
10. Signed-in non-admin `update` on `/projectOverrides/kailash-avenue`.
11. Signed-in user `create` on `/admins/{ownUid}` (self-assigned admin privilege escalation).
12. Admin `create` on `/projects/{slug}` with `gallery` array size > 3 or shadow field `extra: 1`.
