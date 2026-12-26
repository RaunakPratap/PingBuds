# PingBuds — Bluetooth Walkie-Talkie, No-SIM HD Call & Private Chat (by Raunak Pratap)

<p align="center">
  <strong>Two-Way Bluetooth Walkie-Talkie • No-SIM WebRTC HD Voice Calling • Private Local-First Chat</strong><br />
  Translucent Radius Glass UI • Bilingual (<strong>English</strong> &amp; <strong>शुद्ध हिंदी</strong>) • Android 7.0 – 15
</p>

<p align="center">
  <a href="https://github.com/RaunakPratap/PingBuds/releases/latest">
    <img src="https://img.shields.io/github/v/release/RaunakPratap/PingBuds?style=for-the-badge&color=06b6d4&label=Latest%20APK" alt="Latest Release" />
  </a>
  <a href="https://github.com/RaunakPratap/PingBuds/releases">
    <img src="https://img.shields.io/github/downloads/RaunakPratap/PingBuds/total?style=for-the-badge&color=10b981&label=Downloads" alt="Total Downloads" />
  </a>
  <img src="https://img.shields.io/badge/Android-7.0%2B%20to%2015-38bdf8?style=for-the-badge&logo=android&logoColor=white" alt="Android 7+" />
  <img src="https://img.shields.io/badge/Cost-Free%20%26%20No%20SIM-a855f7?style=for-the-badge" alt="Free & No SIM" />
</p>

> **Latest Release (`v1.1.42`):** [Download PingBuds v1.1.42 APK](https://github.com/RaunakPratap/PingBuds/releases/download/v1.1.42/PingBuds-v1.1.42.apk)  
> **Always Latest:** [https://github.com/RaunakPratap/PingBuds/releases/latest](https://github.com/RaunakPratap/PingBuds/releases/latest)  
> **Official Website:** [https://raunakpratap.github.io/PingBuds/](https://raunakpratap.github.io/PingBuds/)

---

## What's New in v1.1.42

- **Instant Incoming Call Pickup (Race-Condition Fixed):** Eliminated pickup drop bugs so accepting calls from lock screen or notification connects smoothly every time, with offer-wait replication, cache-miss safety, and clear error feedback.
- **Live Call Quality Badge & Route Picker:** Real-time WebRTC RTT quality indicator (`HD • Good / Fair / Weak`), unified **Audio Route Picker** (Earpiece / Speaker / Bluetooth Earbuds), and visible **Silence** & **Quick Reply** actions on incoming calls.
- **High-Speed 6-Stream In-App Updater:** Parallel HTTP Range downloads saturate 5G bandwidth with live `MB/s` speed, Cancel control, and one-tap **Browser Download** fallback — plus **compressed native WebRTC libs** for a dramatically smaller APK!
- **Complete Chat Lock PIN Management:** Always-visible **Forgot PIN?**, **Change PIN**, **Remove PIN**, **Device Lock Reset** (even if no security question was set earlier), and optional **Fingerprint Unlock** for locked chats.
- **Translucent Radius Glass UI:** Replaced heavy opaque frosted cards with crisp, clear translucent rounded glass, delicate `1dp` specular rims, and light refractive backdrop blur behind open cards & dialogs.
- **In-Chat Message Search & Voice Speed:** Live search bar inside any chat thread plus **1x / 1.5x / 2x** voice note playback speed pill.
- **Unified Settings Search & Storage Manager:** Search any setting instantly (`PIN`, `Echo`, `Theme`, `Update`), check live cache/update APK MB usage, and free space in one tap.
- **All Preferences Properly Wired:** `callHdAudio` (48 kbps HD vs 24 kbps Data Saver), `lastSeenPrivacyMode`, `dpPrivacyMode`, `walkieBtLongPressSwitch`, `walkiePttHoldMode`, and global disappearing-timer fallback now connect directly to app logic.

---

## Complete Feature Suite

### 1. Bluetooth Walkie-Talkie (Phone ↔ Earbuds)
- **Two-Way Zero-Loopback Routing:** Talk from your phone mic to Bluetooth earbuds, or hear earbud mic audio cleanly on phone **Media Speaker** or **Ear Receiver**.
- **Hold-to-Talk (PTT) & Tap-to-Talk:** Instant push-to-talk dial with live sonar wave rings, optional **Volume-Down PTT**, and **2s Headset/Earbud Long-Press Mode Switch**.
- **Real-Time DSP Audio Engine:** Echo Guard, Noise Suppression, Auto Gain Control (AGC), high-pass filter, independent mic/speaker boost, BT SCO auto-connect, Quick Settings Tile, and WAV session recording.

### 2. No-SIM Internet HD Voice Calling (WebRTC)
- **1-to-1 Worldwide HD Calling:** Call using a PingBuds ID, `@username`, or QR code over Wi-Fi / 4G / 5G — **no SIM card or balance required**.
- **48 kbps Opus HD + Data Saver:** Toggle HD Audio (`48 kbps`) or Data Saver (`24 kbps`), with in-band FEC, Metered India TURN relay, and automatic ICE restart on network switching.
- **Smart Incoming Call Screen:** Lock-screen full-screen caller UI, single-ringtone guard (zero double ring), custom ringtone & vibration, **Silence** button, **Quick Reply** presets, **Echo Cancellation (AEC)**, and **Earbuds Auto-Answer**.
- **In-Call Controls:** Mute, Hold/Resume, Audio Route Picker (Earpiece / Speaker / Earbuds), live RTT quality pill (`HD • Good / Fair / Weak`), and jump straight to Chat.

### 3. Private Local-First 1-to-1 Chat
- **Rich Messaging:** Text, voice notes (**1x / 1.5x / 2x playback speed**), photos, videos (live `%` upload progress, Cancel & looping Video Preview), **In-Chat Search**, **Swipe-to-Reply**, **Edit**, **Delete for Me / Everyone**, **Copy**, **Forward**, **Multi-Select**, and **Custom Emoji Reactions**.
- **Privacy & Security Shield:**
  - **Chat Lock PIN** with **Security Question recovery**, **Forgot/Reset via Phone Lock**, **Change/Remove PIN**, and **Fingerprint Unlock**.
  - **App Lock** (device PIN / fingerprint), **Block Screenshots (`FLAG_SECURE`)**, **Blur Messages Privacy Shield**, **Hide Notification Previews**, **Shake-to-Delete**, **Pin / Mute / Archive Chats**, and **Blocked Users**.
  - Zero-leftover RTDB-first relay keeps chat history strictly on your device.
- **Smart P2P Media:** Large videos (`>520 KB`, up to `25 MB`) queue cleanly over direct WebRTC call DataChannel — zero paid cloud storage needed.

### 4. Dual Themes, Bilingual UI & Admin Controls
- **Translucent Radius Glass Themes:** Choose **Cyber Glass** or **Classic Fast** (low-RAM friendly), with **Light / Dark / System**, 4 color accents (**Cyan / Violet / Emerald / Coral**), and **Reduced Motion**.
- **Instant Bilingual Support:** Switch between **English** and **Pure Hindi (शुद्ध हिंदी)** from any tab.
- **Storage & Update Manager:** Built-in cache cleaner, WAV recordings browser, and fast 6-stream GitHub Releases updater with dynamic invite links.
- **Admin Control Center (Zero-Server):** Cloud-synced `audit_logs` (auto-capped 60), live inline SVG analytics charts, paginated Users Manager (25/page), In-Panel Update Manifest & Changelog broadcast, Full Config Backup/Restore JSON, Light/Cyber/Midnight/Emerald themes, and one-tap **Deep Clean Firebase Storage**.

---

## Tech Stack
- **Android:** Kotlin, Jetpack Compose, Material 3, Room SQLite, Coroutines & StateFlow, Foreground Services, Quick Settings Tile
- **Calling & Realtime:** Stream WebRTC Android SDK (`Opus 48kHz`, ICE/STUN/TURN), Firebase Realtime Database, Cloud Firestore, FCM v1 High-Priority Data Push, Firebase Remote Config
- **Security & Utility:** AES-GCM message envelope, SHA-256 salted Chat Lock PIN & recovery hash, Android Keyguard device auth, ZXing QR generation & scanning

---

## Links
- **Download Page:** [https://raunakpratap.github.io/PingBuds/](https://raunakpratap.github.io/PingBuds/)
- **All Releases:** [https://github.com/RaunakPratap/PingBuds/releases](https://github.com/RaunakPratap/PingBuds/releases)
- **Creator:** **Raunak Pratap**

---

**Keywords:** PingBuds, PingBuds APK, PingBuds v1.1.42, PingBuds Raunak Pratap, Bluetooth Walkie Talkie App Android, Earbuds Walkie Talkie, No SIM Calling App India, Free Internet HD Voice Call, WebRTC Voice Calling Android, Private Local Chat App, Chat Lock Fingerprint Android, Liquid Glass Android UI, Hindi Calling App.
