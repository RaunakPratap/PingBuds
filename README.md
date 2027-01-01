# PingBuds — Bluetooth Walkie-Talkie, No-SIM HD Call & Private E2EE Chat (by Raunak Pratap)

<p align="center">
  **Two-Way Bluetooth Walkie-Talkie • Unlimited No-SIM WebRTC HD 720p Video &amp; Voice Calls • Zero-Knowledge E2EE Chat + Instagram-Style 24h Stories**<br />
  Cloudflare Worker + Durable Object WS + D1 (`0ms` Search) + Backblaze B2 Fast Encrypted Media • Classic Midnight-Navy Glass &amp; Crystal-Ice Modes • Bilingual (<strong>English</strong> &amp; <strong>शुद्ध हिंदी</strong>) • Android 7.0 – 16
</p>

<p align="center">
  <a href="https://github.com/RaunakPratap/PingBuds/releases/latest">
    <img src="https://img.shields.io/github/v/release/RaunakPratap/PingBuds?style=for-the-badge&color=06b6d4&label=Latest%20APK" alt="Latest Release" />
  </a>
  <a href="https://github.com/RaunakPratap/PingBuds/releases">
    <img src="https://img.shields.io/github/downloads/RaunakPratap/PingBuds/total?style=for-the-badge&color=10b981&label=Downloads" alt="Total Downloads" />
  </a>
  <img src="https://img.shields.io/badge/Android-7.0%2B%20to%2016-38bdf8?style=for-the-badge&logo=android&logoColor=white" alt="Android 7+" />
  <a href="https://raunakpratap.github.io/PingBuds/promo.html">
    <img src="https://img.shields.io/badge/Live%20Promo-9%3A16%20Showcase-ec4899?style=for-the-badge" alt="Live Promo Showcase" />
  </a>
  <img src="https://img.shields.io/badge/E2EE-ECDH%20%2B%20AES--256--GCM-10b981?style=for-the-badge" alt="E2EE" />
</p>

> **Latest Release (`v1.1.12`, `versionCode=78`):** [Download PingBuds v1.1.12 APK](https://github.com/RaunakPratap/PingBuds/releases/download/v1.1.12/PingBuds-v1.1.12.apk)  
> **Always Latest:** [https://github.com/RaunakPratap/PingBuds/releases/latest](https://github.com/RaunakPratap/PingBuds/releases/latest)  
> **Official Website:** [https://raunakpratap.github.io/PingBuds/](https://raunakpratap.github.io/PingBuds/)  
> **Live Animated Promo (9:16 Reels/Shorts Card):** [https://raunakpratap.github.io/PingBuds/promo.html](https://raunakpratap.github.io/PingBuds/promo.html)

---

## Live Promo Video (Hindi Voice)

<p align="center">
  <a href="https://raunakpratap.github.io/PingBuds/promo.html">
    <img src="docs/screenshots/03-walkie-talkie.jpg" width="210" alt="Watch PingBuds Promo Video" />
  </a>
  <br />
  <a href="https://raunakpratap.github.io/PingBuds/promo.html">
    <img src="https://img.shields.io/badge/%E2%96%B6%20Watch%20Live%20Promo%20Video-Hindi%20Voice-ec4899?style=for-the-badge" alt="Watch Live Promo Video" />
  </a>
</p>

<p align="center">
  <em>Always live-synced from <a href="https://raunakpratap.github.io/PingBuds/promo.html">raunakpratap.github.io/PingBuds/promo.html</a> — Bluetooth Walkie-Talkie, Unlimited No-SIM HD Calls, Private Safe Chat &amp; Shake-to-Delete!</em>
</p>

---

## App Screenshots

<p align="center">
  <img src="docs/screenshots/01-chat-home.jpg" width="180" alt="Crystal Glass Home" />
  <img src="docs/screenshots/02-hd-calls.jpg" width="180" alt="No-SIM HD Calls" />
  <img src="docs/screenshots/03-walkie-talkie.jpg" width="180" alt="Bluetooth Walkie-Talkie" />
  <img src="docs/screenshots/04-dark-coral.jpg" width="180" alt="Dark Coral Theme" />
</p>
<p align="center">
  <img src="docs/screenshots/05-dark-cyan.jpg" width="180" alt="Dark Cyan Theme" />
  <img src="docs/screenshots/06-chat-settings.jpg" width="180" alt="Chat Settings & Shake-to-Delete" />
  <img src="docs/screenshots/07-audio-filters.jpg" width="180" alt="Audio DSP Filters" />
</p>

---

## What's New in v1.1.12

- **v1.1.12:** Numeric unread count badges on OEM launchers (dot replaced)
- **v1.1.12:** Realtime online & last seen in Calls list (Tecno fix)
- **v1.1.12:** Full-width Call UI search bar with integrated QR button
- **v1.1.12:** All v1.1.11 background video PiP & backend fixes

- **v1.1.11:** Video call stays live in background (camera FGS + auto recovery)
- **v1.1.11:** Native Picture-in-Picture (PiP) mode when leaving call
- **v1.1.11:** Real unread number counter badges on notifications & app icon
- **v1.1.11:** All v1.1.10 speed & backend fixes included

- **v1.1.10:** Fixed HTTP 500 D1 SQL variable limit error
- **v1.1.10:** Faster calls, chats & media via OkHttp HTTP/2 pooling
- **v1.1.10:** Simplified Settings sections (theme untouched)
- **v1.1.10:** Automated Worker safety check before every release

- **v1.1.9:** No Cloudflare 1101 error pages (clean JSON error guard)
- **v1.1.9:** Full-height Chat + new contact picker
- **v1.1.9:** Status media caption lifts cleanly above keyboard
- **v1.1.9:** Video call remote track fix & background camera resume

- **v1.1.8:** Fixed 16B AES-GCM incomplete download error
- **v1.1.8:** Fixed Audio-to-Video upgrade camera track & live renegotiation
- **v1.1.8:** Instant server-side INCOMING_CALL FCM ring

- **v1.1.7:** 20x faster direct AES-GCM video/status decrypt (fixes 93% hang)
- **v1.1.7:** Control Center message tap opens exact peer chat (TaskStackBuilder)
- **v1.1.7:** Big Audio-to-Video upgrade permission dialog (Accept/Decline)
- **v1.1.7:** Instant parallel call pick-up & 3.5s offline last-seen grace
- **v1.1.7:** Exact download byte-count check before decryption

- **v1.1.6:** Fixed infinite in-app update loop (D1 app_update & versioned APK cache)
- **v1.1.6:** Fixed Android 8.1 (SDK 27) VerifyError crash on Tecno phones (clean DEX)
- **v1.1.6:** Much faster cold start across old & new Android devices (7.0–16)

- **v1.1.5:** Pooled Backblaze B2 upload URLs + 2MB chunks (fixes HTTP 500 & boosts video/status speed)
- **v1.1.5:** Single clean notification (fixes OriginOS 6 double & lower-Android missing alerts)
- **v1.1.5:** Realtime online, last seen & live typing sync inside and outside chat
- **v1.1.5:** Status video decrypt-wait playback with spinner & retry
- **v1.1.5:** Crisp circular unread badge counter (99+ cap) & notifications-only first-launch prompt
- **v1.1.5:** Mobile-friendly Admin PWA bottom nav & Remote Control settings retention

- **v1.1.4:** Full Cloudflare Worker/DO/D1 + Backblaze B2 migration (zero RTDB/Firestore)
- **v1.1.4:** Instant offline message notification with local decrypt update
- **v1.1.4:** Atomic chunk uploads, strict media auth & exact 16-byte AES-GCM cap
- **v1.1.4:** Preserved video container extensions & playback error UI
- **v1.1.4:** Unified Cloudflare-only Admin PWA with full user pagination & WS-ticket auth

- **v1.1.4:** Zero Firebase Firestore/RTDB/RemoteConfig, Zero secrets in APK, Sharded DO realtime chat/calls/status, Parallel video chunk upload, Streaming AES-GCM decrypt, Faster Cloudflare Admin PWA

- **v1.1.3:** • Instant gallery & file picker (fixes 'Preparing your selected media' hang)\n• Real upload & download progress percentage with cancel cross (✕) on photos, videos, voice & files\n• Reliable media delivery with tap-to-download size badge, Retry on failure & smooth video playback\n• Dedicated File card bubble with tap-to-open support\n• Compact Search icon beside Stories & Calls header for more screen space\n• Media size limit enforced across both Chat & Status with clear alerts\n• Reliable offline notifications for Calls, Chats & Media\n• All previous fixes included (single Recents card, Crystal glass, DP in Recent Calls, clean Storage chips)

- **v1.1.2:** • Instant media delivery with file size badge & tap-to-download\n• Full-screen video preview before sharing files or gallery media\n• Crisp Crystal glass effect on call & chat cards plus redesigned bottom attachment tray\n• User profile photos (DP) now shown in Recent Calls\n• Status ring right inside Chat header with live view & like updates\n• Cleaner Storage & Updates summary (auto-deletes old update APKs)\n• Single PingBuds card in Recent Apps\n• Walkie Auto Mic Switch now defaults to OFF\n• Clear file-size limit alerts & smoother incoming call handling

- **v1.1.1:** Video Mute toggle (lossless audio strip) on both Chat video send & Status video composer
- **v1.1.1:** Exact Status view & like counts (zero double-counting for repeat viewers)
- **v1.1.1:** Continuous smooth Emoji scroll across all 10 categories + auto-hide keyboard on open
- **v1.1.1:** Photo, Video & Poll long-press fixed (Reply, Forward, Delete, Reaction work everywhere)
- **v1.1.1:** Global & per-user Max Video/Media Size Limit controlled live from Admin Panel
- **v1.1.1:** Startup 1-tap Battery Unrestricted prompt for reliable offline calls & messages
- **v1.1.1:** Automatic temp cache hygiene (24h+ junk cleaned; chats/media/backups untouched)
- **v1.1.1:** Admin Panel reports exact user App Version & Phone Model + D1 Block List Manager + Diff-only Remote Control writes
- **v1.1.1:** Cloudflare Worker /api/fcm/send fallback for offline calls & messages across all OEMs

- **v1.1.64:** All 8 users & block lists migrated to Cloudflare D1 (20ms edge speed, 5M reads/day free)
- **v1.1.64:** Live 2-way Block List sync between phone Room DB & Cloudflare D1 (Admin unblock/block updates phone instantly via WebSocket)
- **v1.1.64:** Support tickets & app_config D1 backend endpoints live on Cloudflare Worker
- **v1.1.64:** Includes all v1.1.63 features: Direct Share + Add to Status, Offline Call Ringing v4, Offline Msg fix, 0ms deduplicated search, Hidden blocked users, Clean Long-Press, My Profile QR/Share/Phone/Logout, Classic Theme & Settings Search

- **v1.1.63:** Direct share photos, videos, PDF, ZIP, APK, audio & links into PingBuds with new top Add to Status card & multi-select contacts
- **v1.1.63:** Offline call ringing fix (new high-priority v4 ringtone/vibration channel for closed/backgrounded phones)
- **v1.1.63:** Offline message single-tick fix (zero-loss RTDB mirror + instant Cloudflare DO WS delivery)
- **v1.1.63:** Instant 0ms partial search from 1st letter/digit across Chat & Calls (D1 + Firestore merged cache)
- **v1.1.63:** Crisp redesigned Chat long-press card with vivid circular badges, subtitles & frosted blur
- **v1.1.63:** Logout moved inside My Profile alongside My QR, Share, Edit & visible editable Phone Number (auto-restored from login)
- **v1.1.63:** Classic Light/Dark theme fix (flat clean minimal look across all 4 accent presets)
- **v1.1.63:** Settings search now auto-expands & scrolls straight to matching section (including Blocked Users)
- **v1.1.63:** Admin Panel: clickable Overview cards, zero-flicker live realtime, Block List Manager & hourly auto-delete cron

- **v1.1.62:** Instagram-style 24h Stories right inside Chat with Privacy, Hide/Unhide circle, 60fps progress bars & instant Swipe-Up Viewers carousel + Likes
- **v1.1.62:** 10x faster HTTP/2 Backblaze B2 single-shot uploads (no P2P media) with cancelable inline progress bar & 0ms pre-synced D1 directory search
- **v1.1.62:** Classic Midnight-Navy Glass Dark theme (exact Login aesthetic) & airy Light Porcelain Glass + real GPU blurBehindRadius behind dialogs
- **v1.1.62:** Labeled frosted top Chat action bar (Pin/Delete/Mute/Archive/More), pull-down Archived, silent Shake-to-Delete exit & frosted colorful Polls
- **v1.1.62:** No-SIM HD 720p P2P Video/Audio calls (instant ring, 0ms hangup close), smooth zero-hang Emoji picker, full-screen interactive Tutorial & clean Admin Overview with CF/D1/B2 quotas

- **v1.1.61:** New 24-hour Status Tab in Liquid Glass UI (Text, Photo & Video statuses with overlay text, drag, caption, Like, Reply & Viewers/Likers list)
- **v1.1.61:** Full Status Privacy (Everyone, My Contacts, Hide from selected, Only share with selected) + Read Receipt stealth + Mute & Delete
- **v1.1.61:** Green Status ring on DPs in Chat list & Search (tap DP to view status directly)
- **v1.1.61:** Cloudflare Worker + Durable Object WS + D1 + Backblaze B2 backend scaffolded (3-day offline media TTL, lossless <=12MB photo transfer, Firebase fallback active)
- **v1.1.61:** Updated Admin Panel (Cloudflare D1 + B2 Hub & Fetch Current Settings), Website & bilingual Privacy Policy/T&C

- **v1.1.60:** Compact crystal-clear frosted glass chat bubbles (Dark emerald/smoked glass & Light mint/white ice)
- **v1.1.60:** Slim compact glass Audio & Video Call log pills in Chat (tap to redial exact call type)
- **v1.1.60:** Enhanced Polls: tap 'View votes' to see exact voter names with avatars & clean reply preview
- **v1.1.60:** Tuned swipe-to-reply threshold (135px) & removed duplicate Video tile from Attachments
- **v1.1.60:** Circular removable Recent Search contact avatars (no raw typed words saved)

- **v1.1.59:** Clear Incoming Video Call UI with glowing Video badge, camera avatar badge & Video accept button
- **v1.1.59:** Tap PiP camera box during Video Call to swap Local/Remote full-screen views
- **v1.1.59:** Removed Record button from Video Call UI (kept exclusively in Audio Calls)
- **v1.1.59:** Video Call redial button next to video logs in Recent Calls & icon-only Refresh moved to Contacts tab
- **v1.1.59:** New Glass Contact Action dialog: 50/50 split Audio & Video Call box, Chat box, Edit Nickname & Delete
- **v1.1.59:** Simpler sleek frosted glass input boxes matching crystal-ice glass theme

- **v1.1.58:** Default WhatsApp-style clean chat bubbles & compact borderless Video Call controls
- **v1.1.58:** WhatsApp-style Polls in Chat attachments (Single & Multiple choice, live E2EE votes)
- **v1.1.58:** 1000+ emojis across 11 scrollable categories including Home, Temples, Festivals, Travel & Flags
- **v1.1.58:** Highlighted glass input boxes everywhere & direct directory search from Chat bar (removed Start New Chat box)
- **v1.1.58:** Tap any in-chat Call log bubble to redial exact Audio or Video call + instant missed call logs on receiver
- **v1.1.58:** Unbypassable Admin Remote App/Chat Lock, Walkie Audio Filters, Admin PWA alerts & low-battery/GPU optimizations

- **v1.1.58:** New Chat (+) contacts picker is now full-screen with active theme & LiquidGlassBackdrop
- **v1.1.58:** Rebuilt LiquidGlassBackdrop with 3 GPU-light radial glow orbs + cached static Matrix HUD grid (zero hang, locked 60-120fps)
- **v1.1.58:** Fixed Admin Remote Control listener to wait for Firebase Auth + auto-reattach + one-shot fetch on startup/resume (100% instant delivery & auto-delete)
- **v1.1.58:** Removed 'Internet HD Call & Chat' subtitle under PingBuds on Chat & Calls tabs (kept Bluetooth status on Walkie-Talkie tab)
- **v1.1.58:** Simplified Settings by collapsing Audio & Walkie-Talkie Filters card by default
- **v1.1.58:** Safe runCatching guard around App Lock credential launcher

- **v1.1.58:** Rebuilt LiquidGlassBackdrop with 3 GPU-light radial glow orbs + cached static Matrix HUD grid (zero hang, locked 60-120fps)
- **v1.1.58:** Fixed Admin Remote Control listener to wait for Firebase Auth + auto-reattach + one-shot fetch on startup/resume (100% instant delivery & auto-delete)
- **v1.1.58:** Removed 'Internet HD Call & Chat' subtitle under PingBuds on Chat & Calls tabs (kept Bluetooth status on Walkie-Talkie tab)
- **v1.1.58:** Simplified Settings by collapsing Audio & Walkie-Talkie Filters card by default
- **v1.1.58:** Safe runCatching guard around App Lock credential launcher

- **v1.1.57:** Fixed Video Call crash on answer (process-safe shared EglBase, safe video codec factories, 480x640 universal capture & reads true doc.isVideo flag)
- **v1.1.57:** Live Audio-to-Video upgrade button inside active Audio Call UI (seamlessly switches both phones)
- **v1.1.57:** Heavy Hacker / Matrix Dark Mode (pure OLED black, Neon Matrix Green, Electric Cyan, Hacker Crimson, 32dp HUD grid & radar scanline)
- **v1.1.57:** Admin Remote Control permission_denied fixed live + full granular handlers wired
- **v1.1.57:** Recent Call Log now displays Video icons & badges for video calls; removed extra video icon from Calls contact rows
- **v1.1.57:** Polished Chat Header spacing (back arrow forward, DP closer, call icons right, Last Seen never overlaps)

- **v1.1.56:** Full granular Admin Remote Control tab (Chat Lock/Screen Lock PIN Set/Remove/Unlock-All, Shake-to-Delete Scope & Sensitivity, Disappearing Timer, DP/Last Seen Privacy, Theme, Calls & Permission Prompt)
- **v1.1.56:** Real high-priority FCM push alerts to admin phone on new Help Tickets, Ban Appeals & App Crashes
- **v1.1.56:** Smooth lag-free DP photo picker/crop (RGB_565 + IO decode) & richer vivid Cyber Theme flying aurora colors
- **v1.1.56:** Opt-in Keep Backup After Uninstall toggle (default OFF — zero extra files; ON keeps 1 rolling encrypted file)
- **v1.1.56:** Auto-deletes old downloaded APKs at startup & before updating so storage never fills up
- **v1.1.56:** High-quality P2P WebRTC Video Calling (Camera On/Off, Flip, PiP self-view & same frosted glass UI as Audio Call)
- **v1.1.56:** Pre-login Hindi / English picker, 7-step Spotlight Tutorial with Chat Privacy step & In-app Privacy Policy
- **v1.1.56:** Pure classic bilingual Website, Privacy Policy page & installable Admin PWA

- **v1.1.56:** Real high-priority FCM push alerts to admin phone on new Help Tickets, Ban Appeals & App Crashes
- **v1.1.56:** Smooth lag-free DP photo picker/crop (RGB_565 + IO decode) & richer vivid Cyber Theme flying aurora colors
- **v1.1.56:** Opt-in Keep Backup After Uninstall toggle (default OFF — zero extra files; ON keeps 1 rolling encrypted file)
- **v1.1.56:** Auto-deletes old downloaded APKs at startup & before updating so storage never fills up
- **v1.1.56:** Admin Remote Permission Prompt (Camera, Mic, Notifications, Bluetooth, Contacts, All) with instant 1-tap allow dialog
- **v1.1.56:** High-quality P2P WebRTC Video Calling (Camera On/Off, Flip, PiP self-view & same frosted glass UI as Audio Call)
- **v1.1.56:** Pre-login Hindi / English picker, 7-step Spotlight Tutorial with Chat Privacy step & In-app Privacy Policy
- **v1.1.56:** Pure classic bilingual Website, Privacy Policy page & installable Admin PWA

- **v1.1.56:** Smooth lag-free DP photo picker/crop (RGB_565 + IO decode) & richer vivid Cyber Theme flying aurora colors at 60-120fps
- **v1.1.56:** Opt-in Keep Backup After Uninstall toggle (default OFF — zero extra files; ON keeps 1 rolling encrypted file)
- **v1.1.56:** Auto-deletes old downloaded APKs at startup & before updating so storage never fills up
- **v1.1.56:** Admin Remote Permission Prompt (Camera, Mic, Notifications, Bluetooth, Contacts, All) with instant 1-tap allow dialog
- **v1.1.56:** Admin PWA installable manifest + Service Worker + live OS notifications for new Support Tickets & Ban Appeals
- **v1.1.56:** High-quality P2P WebRTC Video Calling (Camera On/Off, Flip, PiP self-view & same frosted glass UI as Audio Call)
- **v1.1.56:** Pre-login Hindi / English picker, 7-step Spotlight Tutorial with Chat Privacy step, In-app Privacy Policy & bilingual website
- **v1.1.56:** Admin Remote Settings Control (zero-storage RTDB auto-delete), Disappearing window fix, Zero keyboard autofocus & YouTube background play fix

- **v1.1.56:** High-quality P2P WebRTC Video Calling (Camera On/Off, Flip, PiP self-view & same frosted glass UI as Audio Call)
- **v1.1.56:** Pre-login Hindi / English language picker before sign-in
- **v1.1.56:** Full-screen spotlight interactive tutorial with real button tap guidance & Chat Privacy settings step
- **v1.1.56:** In-app bilingual Privacy Policy & Terms dialog (replaced Share Promo) + live Hindi/English website & privacy.html
- **v1.1.56:** Instant FCM wake pre-warm at startup for zero-delay messages & calls
- **v1.1.56:** Admin Remote Settings Control (zero-storage RTDB auto-delete) + real UTF-8 byte usage & Firebase billing link
- **v1.1.56:** Disappearing messages keep dotted borders & expire even after turning Disappearing OFF
- **v1.1.56:** Zero keyboard autofocus on Chat & Calls search bars + YouTube background play fix

- **v1.1.56:** Per-user Admin Remote Settings Control (Language, Theme, App Lock, Chat Lock PIN, Shake-to-Delete, Instant Delete, Blur, Screenshot Block, Hide Notif Preview, Receipts, Typing & PTT) with instant RTDB apply & auto-delete (0 server storage)
- **v1.1.56:** Disappearing messages now keep dotted borders & still expire even after turning Disappearing OFF
- **v1.1.56:** Zero keyboard autofocus on Chat & Calls tab search bars until tapped
- **v1.1.56:** YouTube Background Play onWindowVisibilityChanged fix keeps audio playing when minimized/screen-off
- **v1.1.56:** Admin Panel real UTF-8 byte usage breakdown & direct Firebase Usage & Billing link

- **v1.1.55:** YouTube Background Play toggle (BG ON/OFF with notification Stop control) & faster cached Instagram Reels
- **v1.1.55:** Dotted amber borders on disappearing messages & sleek frosted timer banner
- **v1.1.55:** Tap any Reply quote to jump straight to the original message with a glowing highlight flash
- **v1.1.55:** 24-hour message wake TTL & instant cached dispatch + parallel call cancel dismiss & 1.2s fallback ring
- **v1.1.55:** Auto-scrolls latest message above keyboard, notification tap opens chat, Clear Call History confirm & restored gleaming glass

- **v1.1.55:** Dotted amber borders on disappearing messages & sleek frosted timer banner
- **v1.1.55:** Tap any Reply quote to jump straight to the original message with a glowing highlight flash
- **v1.1.55:** 24-hour message wake TTL & instant cached dispatch for fast single & double ticks even when closed
- **v1.1.55:** Parallel call cancel dismiss & faster 1.2s fallback ring + Clear Call History confirm dialog
- **v1.1.55:** Auto-scrolls latest message above keyboard, notification tap opens chat, restored gleaming glass & vibrant Walkie toggles

- **v1.1.55:** Tap any Reply quote to jump straight to the original message with a glowing highlight flash
- **v1.1.55:** 24-hour message wake TTL & instant cached dispatch for fast single & double ticks even when closed
- **v1.1.55:** Parallel call cancel dismiss & faster 1.2s fallback ring so calls disappear immediately on hangup
- **v1.1.55:** Auto-scrolls latest message above keyboard & notification tap opens exact chat cleanly
- **v1.1.55:** Clear Call History confirmation dialog, polished Reply bubbles, vibrant Walkie toggles & gleaming crystal-ice glass

- **v1.1.55:** 24-hour message wake TTL & instant cached dispatch for fast single & double ticks even when closed
- **v1.1.55:** Parallel call cancel dismiss & faster 1.2s fallback ring so calls disappear immediately on hangup
- **v1.1.55:** Auto-scrolls latest message above keyboard & notification tap opens exact chat cleanly
- **v1.1.55:** Real Control Center message previews with retry-safe exact ID lookup & zero rectangular tap flash
- **v1.1.55:** Restored gleaming crystal-ice glass quality, vibrant Walkie toggles & removed Live UI Tuning from app/Admin

- **v1.1.55:** 24-hour message wake TTL & instant cached dispatch for fast single & double ticks even when receiver's app is closed
- **v1.1.55:** Parallel call cancel dismiss & faster 1.2s fallback ring so calls connect fast and disappear instantly on hangup
- **v1.1.55:** Full gleaming crystal-ice glass quality locked cleanly (removed Live UI Tuning from app & Admin Panel)
- **v1.1.55:** Vibrant active fill colors on Phone↔Buds & Media Speaker/Ear Receiver Walkie-Talkie toggles
- **v1.1.55:** Real Control Center message previews with retry-safe exact ID lookup & zero rectangular tap flash on chat input

- **v1.1.54:** Control Center notifications now show the real decrypted message when preview is enabled
- **v1.1.54:** Accurate Online status & Last Seen (no fake online when app is closed or screen is off)
- **v1.1.54:** Clean, simple human-friendly wording across all Settings (no technical jargon)
- **v1.1.54:** Upgraded live Promo Video with glowing icons, Walkie-Talkie preview & natural Hindi voiceover
- **v1.1.54:** Admin panel cleaned up with compact user selection checkboxes

- **v1.1.53:** Native Hardware-Accelerated Video Player (fixes YouTube black screen with audio & adds Switch Player + Fullscreen)
- **v1.1.53:** No Keyboard Autofocus in Settings search bar & Chat input box until tapped
- **v1.1.53:** Live Zero-Update In-App Promo Video (always synced from website with real Hindi voiceover)
- **v1.1.53:** Real App Screenshots added across Website, README & 9:16 Promo Reel
- **v1.1.53:** Auto-pruning keeps GitHub Releases clean (latest 5)

- **Full Zero-Knowledge E2EE Chat (`ECDH P-256 + HKDF-SHA256 + AES-256-GCM`):** Private keys stay encrypted in Android Keystore (`SecurePrefsStore`) on your phone; messages are encrypted before hitting RTDB/Firestore and FCM push previews hide plaintext (`🔒 New encrypted message`). Backward-compatible with older messages.
- **Instant Call Connected UI:** Clean `"Connecting..."` until ringing; the instant a call is answered it switches cleanly to `"Connected"` (no `"Establishing connection..."` or debug ICE pills on screen) with parallel fast WebRTC audio setup.
- **System Share Target (`ACTION_SEND`) + Rich Thumbnail Previews:** PingBuds now appears in the Share menu of **YouTube, Instagram, Facebook, Chrome & Gallery**! Tap any contact to send immediately with a live OpenGraph/YouTube **thumbnail preview card**.
- **YouTube Error 153 Fix + Instagram Preview & Optional Login/Reels Web:** `youtube-nocookie.com` IFrame origin with proper referrer fixes player config errors; Instagram opens in fast preview with a 1-tap **`Full / Reels`** button (persistent login cookies + `← Back` / `Open Reels` / external app open).
- **Responsive Shake-to-Delete:** Tuned accelerometer sensitivity (`2.6G → 1.75G`, `1.25G–3.2G` slider, `SENSOR_DELAY_GAME`) so 2 gentle wrist shakes or 1 firm shake triggers smoothly.
- **Reordered Settings + Collapsible Help & Guide:** Search Bar at top → **My Profile** right below → Language & settings, with **Contact Support & App Guide** grouped inside one collapsible section.
- **Everything from v1.1.49–v1.1.50:** Dual-channel RTDB `/calls` + Firestore subcollection signaling, unlimited call duration (no 60m WakeLock cap or 2m active GC cut), zero `"Reconnecting..."` flash on hangup, TECNO Android 8.1 crash fix, Responsive Call UI + Local Call Recording (`filesDir/recordings/PingBuds_*.wav`), Direct Notification Reply & Mark as Read, Direct-Arrow Interactive Tutorial, gleaming Crystal-Ice Glass + Tinted Classic theme.

---

## Complete Feature Suite

### 1. Bluetooth Walkie-Talkie (Phone ↔ Earbuds)
- **Two-Way Zero-Loopback Routing:** Talk from your phone mic to Bluetooth earbuds, or hear earbud mic audio cleanly on phone **Media Speaker** or **Ear Receiver**.
- **Hold-to-Talk (PTT) & Tap-to-Talk:** Instant push-to-talk dial, optional **Volume-Down PTT**, and **2s Headset/Earbud Long-Press Mode Switch**.
- **Real-Time DSP Audio Engine:** Echo Guard, Noise Suppression, Auto Gain Control (AGC), high-pass filter, independent mic/speaker boost, Quick Settings Tile, and local WAV recording.

### 2. Unlimited No-SIM Internet HD Voice Calling (WebRTC)
- **1-to-1 Worldwide HD Calling:** Call using a PingBuds ID, `@username`, or QR code over Wi-Fi / 4G / 5G — **no SIM card or balance required**.
- **Unlimited Duration:** Explicit unlimited `PARTIAL_WAKE_LOCK` + `PROXIMITY_SCREEN_OFF_WAKE_LOCK` while on a call (released immediately on hangup), plus `24h` orphan guard so active calls never auto-cut.
- **Fast Handshake & Instant Hangup:** Parallel audio/WebRTC setup on accept, dual-channel RTDB `/calls` + Firestore signaling, and `<30ms` `"ended"` signal before teardown so peers never see `"Reconnecting..."` flashes.
- **Responsive Call UI + Local Recording:** Adaptive `BoxWithConstraints` 2-row layout for small/large screens, live RTT badge, Mute, Hold/Resume, Buds/Speaker/Receiver toggle, and **local Call Record button** (`filesDir/recordings/PingBuds_*.wav`).

### 3. Private E2EE Local-First 1-to-1 Chat
- **Zero-Knowledge E2EE:** Per-device `ECDH P-256` keypair + `HKDF-SHA256` + `AES-256-GCM` encrypts chat payloads before relay; server auto-deletes messages immediately after delivery.
- **Rich Sharing & Inline Players:** Direct Android Share Sheet target, hero thumbnail previews (YouTube/Instagram/Facebook/web), fixed in-app YouTube player, Instagram preview + optional Web/Reels login, clickable phone numbers & websites.
- **Full Messaging & Notification Actions:** Voice notes (**1x / 1.5x / 2x**), photos/videos, **In-Chat Search**, **Swipe-to-Reply**, **Edit / Delete / Copy / Forward / Reactions**, and **inline Direct Reply + Mark as Read** right from the notification shade.
- **Privacy & Security Shield:** **Chat Lock PIN** (Forgot PIN, Device Lock Reset, Fingerprint Unlock), **App Lock**, **DP & Last Seen Privacy** (Everyone / Contacts / Except / Only / Nobody), **Screenshot Block (`FLAG_SECURE`)**, **Blur Shield**, **Tuned Shake-to-Delete**, **Delete Chat Media & Data**, and encrypted local device backup (`Documents/PingBuds/`).

### 4. Dual Themes, Bilingual UI & Admin Controls
- **Gleaming Cut Crystal-Ice Glass & Tinted Classic Fast Mode:** Light / Dark / System, 4 color accents (**Cyan / Violet / Emerald / Coral**), Reduced Motion, Direct-Arrow Interactive Tutorial.
- **Instant Bilingual Support:** **English** and **Pure Hindi (शुद्ध हिंदी)** everywhere.
- **Zero-Server Admin Control Center:** Live SVG analytics, pill toggle switches, 2-column Live OTA Glass/Call Tuning, searchable/filterable expandable Support Tickets, Temporary Diagnostics with Clear button & Last Crash viewer, and 1-tap Firebase Storage cleanup.

---

## Tech Stack
- **Android:** Kotlin, Jetpack Compose, Material 3, Room SQLite, Coroutines & StateFlow, Foreground Services, Quick Settings Tile
- **Calling & Realtime:** Stream WebRTC Android SDK (`Opus 48kHz`, ICE/STUN/TURN), Firebase Realtime Database, Cloud Firestore, FCM v1 Push, Firebase Remote Config
- **Security:** `ECDH P-256 + HKDF-SHA256 + AES-256-GCM` E2EE, Android Keystore `SecurePrefsStore`, salted SHA-256 Chat Lock PIN, Keyguard auth, ZXing QR
- **Future Zero-Key Relay:** Ready-to-deploy free Cloudflare Worker scaffold in `cloudflare-push-worker/`

---

## Links
- **Official Website:** [https://raunakpratap.github.io/PingBuds/](https://raunakpratap.github.io/PingBuds/)
- **Live 9:16 Animated Promo Showcase:** [https://raunakpratap.github.io/PingBuds/promo.html](https://raunakpratap.github.io/PingBuds/promo.html)
- **Promotion Kit (Captions &amp; Strategy):** [docs/PROMOTION_KIT.md](https://github.com/RaunakPratap/PingBuds/blob/main/docs/PROMOTION_KIT.md)
- **All Releases:** [https://github.com/RaunakPratap/PingBuds/releases](https://github.com/RaunakPratap/PingBuds/releases)
- **Admin Panel (Firebase Hosting):** [https://mychat-fdd41.web.app/admin/](https://mychat-fdd41.web.app/admin/)
- **Creator:** **Raunak Pratap**
