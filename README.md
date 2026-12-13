# Rohit Talk

**Rohit Talk** is a proprietary Android app that turns a Bluetooth headset and phone into a two-way walkie-talkie. It also supports one-to-one internet voice calls between Rohit Talk users.

The app UI is primarily in Hindi. Bluetooth audio routing and some automatic audio features depend on the phone, Android version, and headset.

> **Closed-source project:** This repository contains proprietary source code and is not open source. If the code must remain confidential, set the GitHub repository visibility to **Private**; README wording alone does not restrict access to code in a public repository.

## Features

### Bluetooth walkie-talkie

- Send phone microphone audio to Bluetooth earbuds, or route earbud microphone audio to the phone speaker/earpiece.
- Choose from available Bluetooth audio devices and send a short ping to connected earbuds.
- Use push-to-talk controls, including the phone volume-down button and an Android Quick Settings tile.
- Keep an active audio session running in a foreground service, including while the screen is off, subject to Android permissions and device restrictions.
- Use automatic voice detection and mic handoff. Simultaneous phone-and-earbud microphone operation is available only on devices that support it.
- Adjust mic sensitivity, gain, output level, and ping volume; choose audio profiles and toggle echo protection, noise filtering, and automatic gain control.
- View live audio meters and signal information when available.

### Internet voice calls

- Place and receive one-to-one WebRTC voice calls using a Rohit Talk ID.
- Find and save contacts by ID, scan a QR code, or share an invite link.
- See contact presence, use nicknames, and browse recent call history.
- Receive incoming-call notifications through Firebase Cloud Messaging, subject to Android notification and background-execution settings.
- Route call audio through Bluetooth earbuds or the phone.

### Recordings and app controls

- Record audio as WAV files, manually or automatically; play, share, and delete saved recordings.
- Choose a light or dark theme.
- Check for app updates from the app. A GitHub Actions workflow can build and publish an APK release.

## Technology

- Kotlin, Android SDK, and Jetpack Compose / Material 3.
- Android audio APIs and a custom audio routing/DSP pipeline.
- WebRTC for peer-to-peer voice media; Firestore for call signaling and presence; FCM for call/update notifications.
- Room for local contacts and call history.
- ZXing for QR generation and scanning.
- Gradle 8.11.1, Android Gradle Plugin 8.7.3, Kotlin 2.1.0.
