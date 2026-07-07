# Lumora — Fliqlo-Inspired Lock Screen for Windows

> A modern, aesthetic, fullscreen flip-clock lock screen experience for Windows built with **Tauri v2 + React + TypeScript + TailwindCSS v4 + Framer Motion**.

<div align="center">

[![Download Lumora](https://img.shields.io/badge/Download-Lumora_v1.2.0_Windows-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/SaurabhSphere/Lumora/releases/latest)
[![GitHub release](https://img.shields.io/github/v/release/SaurabhSphere/Lumora?style=for-the-badge&color=24292e)](https://github.com/SaurabhSphere/Lumora/releases/latest)
[![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)](LICENSE)

</div>

Lumora provides a beautiful, immersive, and customizable "pseudo lock screen" overlay. Instead of replacing the Windows secure lock screen, it creates an elegant fullscreen display with a retro flip clock interface, security authentication, and productivity widgets.

---

## 🚀 Download & Installation

### Direct Installer Link
You can download the compiled production installer (`.exe`) directly from the latest release button above or via:
👉 **[Download Lumora Latest Release](https://github.com/SaurabhSphere/Lumora/releases/latest)**

### How to Upload Build Bundles to GitHub Releases
If you have built a new release of the application locally:
1. Compile the production installer:
   ```bash
   npm run tauri build
   ```
2. Navigate to your repository page: `https://github.com/SaurabhSphere/Lumora`.
3. Click on **Releases** -> **Draft a new release**.
4. Set the tag version (e.g. `v1.2.0`) and title.
5. Drag and drop the compiled setup executable from the build folder into the release attachments box:
   - File Path: `src-tauri/target/release/bundle/nsis/e-saurabhlumora_0.1.0_x64-setup.exe`
6. Click **Publish Release** to make the download buttons active.

---

## ✨ Features

* **Aesthetic Flip Clock**: Retro Fliqlo-inspired flip clock animations using 3D CSS transforms running smoothly at 60fps.
* **Global Activation Hotkey**: Press `Ctrl + Alt + L` from anywhere to trigger the overlay instantly.
* **Secure Authentication**: PIN or Password lock modes backed by **Argon2id** password hashing and **AES-256-GCM** local database encryption.
* **Emergency Recovery**: Verification questions combined with emergency recovery codes (`XXXX-XXXX-XXXX-XXXX`) for password recovery.
* **Five Clock Face Styles**:
  - **Flip Clock**: Retro mechanical animated card flaps.
  - **Digital Clock**: Clean, bold digital segments with seconds indicator.
  - **Analog Clock**: Minimalist face with revolving hour/minute/second hands.
  - **Minimal Clock**: Extralight spacious text clock layout.
  - **Holographic Clock**: Sci-Fi blue HUD display with projection guidelines and rotating circles.
* **Ambient Soundscapes**: Built-in audio loop engines (Rainy Window, Ocean Waves, Crackling Fireplace).
* **Widgets Grid**: Optional on-screen widgets including Weather forecast, Calendar, Battery status, Spotify media player, Pomodoro timer, and Daily quotes.
* **Custom Floating Launcher**: An always-on circular overlay widget that remains visible on the desktop, expands to custom action panels on hover, docks magnetically to monitor edges, and respects Screen Capture Privacy rules.
* **Multi-Monitor Support**: Spawns lock screen overlays across all connected displays.
* **Windows Hello Integration**: Lock screen unlocks instantly with face or fingerprint consent verifiers.

---

## 🏗️ Architecture

```
┌──────────────────────────┐
│      React Frontend      │
│                          │
│ • Flip Clock UI          │
│ • Themes                 │
│ • Setup Onboarding       │
│ • Glanceable Widgets     │
└────────────┬─────────────┘
             │
             ▼ (Tauri Commands)
┌──────────────────────────┐
│       Tauri Backend      │
│                          │
│ • Global Hotkeys         │
│ • Window Management      │
│ • Argon2 Hashing         │
│ • Screen Capture         │
└────────────┬─────────────┘
             │
             ▼ (Win32 FFI)
┌──────────────────────────┐
│       Windows APIs       │
│                          │
│ • LockWorkStation()      │
│ • UserConsentVerifier    │
│ • DisplayAffinity API    │
└──────────────────────────┘
```

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, TailwindCSS v4, Motion (Framer Motion)
- **Desktop Runtime**: Tauri v2, Rust
- **Storage**: SQLite via `tauri-plugin-sql`
- **Security**: Pure Rust `argon2` (Argon2id standard) & `aes-gcm` (AES-256-GCM)

---

## 🚀 Local Development Setup

### Prerequisites

Make sure you have the following installed on your machine:
1. **Node.js** (LTS version recommended)
2. **Rust & Cargo** (installed via [rustup.rs](https://rustup.rs))
3. **C++ Build Tools**:
   - Download Visual Studio Installer.
   - Choose "Desktop development with C++" and complete the installation.

### Running Dev

1. **Clone the repository**:
   ```bash
   git clone https://github.com/SaurabhSphere/Lumora.git
   cd Lumora
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the app in development mode**:
   ```bash
   npm run tauri dev
   ```

---

## 👤 Author

**Saurabh**
* **LinkedIn**: [saurabhsphere](https://www.linkedin.com/in/saurabhsphere/)
* **Portfolio**: [saurabh-codes](https://saurabh-codes.onrender.com/)
* **GitHub**: [@SaurabhSphere](https://github.com/SaurabhSphere)
* **Email**: [thedev.saurabh@gmail.com](mailto:thedev.saurabh@gmail.com)

---

## 📜 License

This project is licensed under the MIT License - see the LICENSE file for details.
