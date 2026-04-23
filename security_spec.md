# Security Specification: UrbanNoise AI

## Data Invariants
1. A classification record MUST have a valid `userId` (the document owner).
2. Users can only access (read/write/delete) their own classifications.
3. Users can only create their own profile.
4. Timestamps (`createdAt`) must be server-generated.
5. All numeric fields must be validated within ranges (e.g., confidence 0-1).

## The Dirty Dozen (Payload-First Testing)

1. **Spoofing Owner:** Attempt to create a classification for another user's ID.
   - Result: `PERMISSION_DENIED`
2. **Accessing Others History:** Attempt to list classifications filtered by another user's ID.
   - Result: `PERMISSION_DENIED`
3. **Malicious ID:** Injecting a 1MB string as a classification ID.
   - Result: `PERMISSION_DENIED`
4. **Invalid Confidence:** Setting `primaryConfidence` to 1.5.
   - Result: `PERMISSION_DENIED`
5. **Missing Schema Fields:** Creating a classification without `primaryLabel`.
   - Result: `PERMISSION_DENIED`
6. **Shadow Update:** Attempting to update the `userId` of an existing classification.
   - Result: `PERMISSION_DENIED`
7. **Bypassing Category Enum:** Setting category to "alien_invasion".
   - Result: `PERMISSION_DENIED`
8. **Insecure List:** Querying all classifications without a `userId` filter.
   - Result: `PERMISSION_DENIED`
9. **Profile Stealing:** Writing to a profile with a different UID.
   - Result: `PERMISSION_DENIED`
10. **Loudness Poisoning:** Setting loudness to "deafening".
    - Result: `PERMISSION_DENIED`
11. **Future Timestamp:** Sending a client-side timestamp for `createdAt`.
    - Result: `PERMISSION_DENIED`
12. **Mass Delete:** Authenticated user attempting to delete a document they don't own.
    - Result: `PERMISSION_DENIED`
