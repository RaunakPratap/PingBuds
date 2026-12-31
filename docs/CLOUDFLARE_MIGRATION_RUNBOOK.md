# PingBuds: Cloudflare + Backblaze B2 Migration Runbook & Retention Matrix

> **Target Architecture:** Firebase is used **ONLY** for **Authentication** (Anonymous / Google Sign-In) and **FCM Push Notifications** (wake-up transport). Zero Firestore, Realtime Database, or Firebase Remote Config SDKs/calls remain in the Android production app or Cloudflare Worker runtime.

---

## 1. Server Data Retention Matrix

| Data Type | Store | Owner | Purpose | Retention / Expiry | Immediate Cleanup Trigger |
|---|---|---|---|---|---|
| `users` (profile, DP, privacy, E2EE public key, `fcm_token`, `max_media_size_mb`) | D1 | User | Identity mapping, directory, encryption key lookup, push wake | Account lifecycle | `DELETE /api/users/me` cascades all user records; `DELETE /api/users/fcm-token` clears token on logout |
| `blocked_users` | D1 | User | Block enforcement | Account lifecycle | User unblock or account delete |
| `app_config` (`feature_flags`, `global_notice`, `live_tuning`, `admin_config`, `app_update`) | D1 | Admin | App runtime controls & OTA update metadata | Persistent until updated | Admin update |
| `support_tickets` | D1 | User/Admin | Open help/appeal/bug tickets | Until resolved/closed | `DELETE /api/tickets/:id` after user syncs resolved status, or admin delete |
| `status_mutes` | D1 | User | Per-user muted status authors | Until unmuted / account delete | `DELETE /api/status/mutes` or account delete |
| `current_settings` | D1 | User | Latest settings snapshot for Admin PWA | Overwritten per user | Account delete |
| `offline_messages` (encrypted payload + `SIGNAL`) | D1 | Recipient | Reliable offline message delivery | **3 days max** (`expires_at_ms`) | Deleted **immediately** on authenticated `chat_ack` / `POST /api/messages/ack` after Room persist |
| `active_calls` (offer/answer/status ONLY — **no ICE**) | D1 | Caller/Callee | Call setup/accept lifecycle | **2 hours max** (`expires_at_ms`) | Deleted **immediately** on `ended`, `rejected`, `busy`, or `DELETE /api/calls/:id` |
| `media_objects` (CHAT) | D1 + Private B2 | Sender/Recipient | Encrypted chat media transfer | **3 days max** (`1h` if abandoned in `UPLOADING`) | Deleted **immediately** on intended recipient `POST /api/media/ack/:mediaId` or cancel `DELETE /api/media/:mediaId` |
| `media_chunks` | D1 | Sender/Worker | Atomic per-chunk upload index (prevents parallel race overwrites) | Tied to `media_objects` row | Deleted together with `media_objects` + B2 chunks |
| `media_objects` (STATUS) + `statuses` + `status_views` + `status_likes` | D1 + Private B2 | Status Owner | 24-hour status feature | **24 hours max** (`expires_at_ms`); **hourly cron** safety sweep | Immediate delete on owner/admin `DELETE /api/status/:id`; hourly cron sweeps expired rows + B2 objects |
| `remote_queue` | D1 | Target User | Pending admin remote command | **7 days max** | Deleted **immediately** on `remote_ack` |
| `cleanup_retry` | D1 | System | Failed B2 deletion retry queue | Retained until B2 delete succeeds (exponential backoff, capped at 24h after 8 attempts so orphans stay observable in Admin) | Deleted **immediately** once B2 delete succeeds |
| `diagnostics_latest` (`lastCrash`, `lastCallDiag`) | D1 | System | Single overwritten latest diagnostic (no PII/tokens/bodies) | **7 days max** | Overwritten in-place or cron purge |
| Presence, typing, live ticks, WebSocket events, ICE candidates | Durable Object Memory (`user:<UID>`) | Sharded User DO | Low-latency ephemeral realtime | Session lifetime only | Cleared immediately on WebSocket close (never written to D1) |

---

## 2. Deployment & Cutover Order

1. **Back up legacy Firebase data** (one-time export of Firestore `users`, `app_config`, `support_tickets`, `blockedUsers` and RTDB `statuses` to local JSON).
2. **Apply D1 schema / migration**:
   - New DB: `cd cloudflare-backend && npx wrangler d1 execute pingbuds-db --remote --file=./schema.sql`
   - Existing DB:
     - `cd cloudflare-backend && npx wrangler d1 execute pingbuds-db --remote --file=./migrations/001_cutover.sql`
     - `cd cloudflare-backend && npx wrangler d1 execute pingbuds-db --remote --file=./migrations/002_media_chunks.sql`
3. **Import legacy data (offline CLI — never in APK/Worker)**:
   ```bash
   node scripts/migrate_firebase_to_cloudflare.mjs --export ./migration-export.json --out ./cloudflare-backend/migrations/import_legacy.sql --dry-run
   node scripts/migrate_firebase_to_cloudflare.mjs --export ./migration-export.json --out ./cloudflare-backend/migrations/import_legacy.sql
   cd cloudflare-backend && npx wrangler d1 execute pingbuds-db --remote --file=./migrations/import_legacy.sql
   ```
4. **Configure required Cloudflare Worker secrets** (never commit or print values):
   - `B2_APPLICATION_KEY_ID`
   - `B2_APPLICATION_KEY`
   - `B2_BUCKET_ID`
   - `B2_BUCKET_NAME`
   - `MEDIA_SIGNING_SECRET` (must be >= 16 random bytes; Worker **fails closed** if missing)
   - `FCM_PROJECT_ID`
   - `FCM_CLIENT_EMAIL`
   - `FCM_PRIVATE_KEY_B64`
   - `TURN_USERNAME`
   - `TURN_PASSWORD`
5. **Deploy hardened Cloudflare Worker** (`cd cloudflare-backend && npx wrangler deploy`).
   - Verify `GET /health` returns `{ ok: true, shardedDo: true, signingConfigured: true }`.
   - Also deploy or **delete** the deprecated `cloudflare-push-worker` (now hardened with RS256 JWK signature verification).
6. **Verify Backblaze B2 bucket policy**:
   - Bucket must remain **private**. All downloads flow through authenticated HMAC-signed Worker URLs with `X-Content-Type-Options: nosniff`.
7. **Publish Android Release APK** with `WORKER_BASE_URL` configured in `fcm/.env` (no FCM/TURN/B2 secrets are read into `BuildConfig` anymore).
8. **Enable minimum-version update gate**:
   - Set `feature_flags.minVersionCode` and `app_update` in D1 via `POST /api/admin/config/feature_flags` and `POST /api/admin/config/app_update` so legacy clients update instead of relying on Firebase DB fallbacks.
9. **Smoke test on 2 real devices** (foreground chat, background/offline FCM wake, media upload/download/cancel, video playback, audio/video call + Bluetooth, status privacy, unauthorized media URL rejection).
10. **Lock down / disable legacy Firebase databases**:
    - Set Firestore Rules and RTDB Rules to `allow read, write: if false;` (deny all client/server database access).
    - Keep **Firebase Auth** and **Firebase Cloud Messaging (FCM)** enabled.

---

## 3. Mandatory Secret Rotation Checklist

Because previous APKs compiled `FCM_PRIVATE_KEY_B64`, `FCM_CLIENT_EMAIL`, `TURN_USERNAME`, and `TURN_PASSWORD` into `BuildConfig`:

1. **Rotate Firebase Service Account Key** in Google Cloud Console → IAM → Service Accounts:
   - Create a new JSON key, update Worker secrets `FCM_CLIENT_EMAIL` and `FCM_PRIVATE_KEY_B64`.
   - **Revoke/delete** the old exposed key immediately after smoke test passes.
2. **Rotate Metered.ca TURN credentials**:
   - Generate new TURN username/password, update Worker secrets `TURN_USERNAME` and `TURN_PASSWORD`.
   - Disable old credentials.
3. **Generate strong `MEDIA_SIGNING_SECRET`** (32+ random bytes) and store only in Worker secret.
4. **Update `fcm/.env`** so future Gradle builds only read `WORKER_BASE_URL`.

---

## 4. Rollback & Data Consistency Plan

- **Do NOT re-enable live Firebase RTDB/Firestore fallback.**
- If a Worker deploy introduces a regression:
  1. Roll back Worker deployment via `npx wrangler rollback` while keeping D1 schema intact (all new columns are additive/nullable).
  2. Export a D1 snapshot before major migrations (`npx wrangler d1 export pingbuds-db --remote --output=backup.sql`).
  3. Re-run `POST /api/admin/cleanup` after rollback to clear any stale `UPLOADING` media or expired `active_calls`.

---

## 5. Security Boundaries & Legacy Migration Scope

- **1:1 Chat E2EE vs. Status Media Key Model:**
  - **1:1 chats** are strictly end-to-end encrypted device-to-device (Room local-first; Worker only relays opaque ciphertext and never sees plaintext keys or bodies).
  - **Statuses** are broadcast to a privacy-filtered audience (`ALL`, `CONTACTS`, `EXCLUDE`, `ONLY_SHARE_WITH`). Media blobs in Backblaze B2 are AES-256-GCM encrypted, and the per-status `media_key`/`media_iv` fields are **wrapped at rest in D1** (`encv1:` prefix) using an AES-256-GCM key derived from `MEDIA_SIGNING_SECRET`, then unwrapped and returned to authorized viewers in `GET /api/status/feed`. Note: this protects D1 storage at rest, **not** end-to-end confidentiality from the Cloudflare Worker itself (unlike 1:1 chats, which remain strictly device-to-device E2EE).
- **Legacy Chat & Media Migration Boundary:**
  - PingBuds stores 1:1 chat history and downloaded media **locally on-device in Room / `filesDir`**. Firebase Firestore/RTDB previously held only **transient relay queues** (offline messages, call signaling, active 24h statuses), NOT permanent chat archives.
  - Therefore `scripts/migrate_firebase_to_cloudflare.mjs` intentionally migrates only persistent server state (`users`, `blocked_users`, `app_config`, active `statuses`, open `support_tickets`). Legacy transient chat/call relay rows expire naturally and are excluded from migration.
- **WebSocket Token Handling:**
  - Android OkHttp sends the Firebase ID token strictly in the `Authorization: Bearer <token>` header.
  - Browser Admin PWA requests a 60-second single-purpose HMAC ticket via `POST /api/ws-ticket` and connects to `/api/ws?ticket=<hmac>`. Raw Firebase ID tokens in `?token=` query strings are rejected with HTTP `401`.
- **Admin Authorization Boundary:**
  - Client-side email filters in `docs/admin/admin.js` are convenience UI only. All `/api/admin/*` enforcement happens fail-closed in the Worker (`isVerifiedAdmin`: requires non-empty `ADMIN_EMAIL` env var + verified non-anonymous Firebase email match).
- **FCM Delivery Semantics & Media-Size Policy:**
  - `POST /api/fcm/send` verifies server-side ownership of the referenced `active_calls` / `offline_messages` row and returns `{ ok, accepted, delivered: false, semantics: "wakeup_hint_only" }`. FCM acceptance confirms enqueue only, never device receipt.
  - Client enforces the configured plaintext limit (`maxMediaSizeMb * 1024 * 1024`); Worker allows `maxBytes + 16` bytes (`AES_GCM_OVERHEAD_BYTES`, matching the exact single AES-256-GCM authentication tag) for encrypted upload payloads across `fast-upload`, `init`, `chunk`, and `complete`.
- **Unified Admin Panel Deployment:**
  - Both GitHub Pages (`docs/admin/`) and Firebase Hosting (`public/admin/`) serve the exact same Cloudflare-only Admin PWA. `scripts/publish_release.mjs` mirrors `docs/admin/*` -> `public/admin/*` on every release.
