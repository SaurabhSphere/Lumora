# Lumora — Fliqlo-Inspired Lock Screen for Windows

> A modern, aesthetic, fullscreen flip-clock lock screen experience for Windows built with **Tauri v2 + React + TypeScript + TailwindCSS v4 + Framer Motion**.

Lumora provides a beautiful, immersive, and customizable "pseudo lock screen" overlay. Instead of replacing the Windows secure lock screen, it creates an elegant fullscreen display with a retro flip clock interface, security authentication, and productivity widgets.

---

## ✨ Features

* **Aesthetic Flip Clock**: Retro Fliqlo-inspired flip clock animations using 3D CSS transforms running smoothly at 60fps.
* **Global Activation Hotkey**: Press `Ctrl + Alt + L` from anywhere to trigger the overlay instantly.
* **Secure Authentication**: PIN or Password lock modes backed by **Argon2id** password hashing and **AES-256-GCM** local database encryption.
* **Emergency Recovery**: Verification questions combined with emergency recovery codes (`XXXX-XXXX-XXXX-XXXX`) for password recovery.
* **Glanceable Widgets**: Real-time system battery status, network connectivity indicators, weather forecast, calendar events tracker, active music controller, and daily inspirational quotes.
* **Ambient Themes**: Choose from Fliqlo Classic, OLED Dark, Retro Beige, Minimal White, Cyberpunk Neon, and Apple TV Ambient (with floating liquid gradient blobs).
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
└──────────────────────────┘
```

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, TailwindCSS v4, Motion (Framer Motion)
- **Desktop Runtime**: Tauri v2, Rust
- **Storage**: SQLite via `tauri-plugin-sql`
- **Security**: Pure Rust `argon2` (Argon2id standard) & `aes-gcm` (AES-256-GCM)

---

## 🚀 Setup & Installation

### Prerequisites

Make sure you have the following installed on your machine:
1. **Node.js** (LTS version recommended)
2. **Rust & Cargo** (installed via [rustup.rs](https://rustup.rs))
3. **C++ Build Tools**:
   - Download Visual Studio Installer.
   - Choose "Desktop development with C++" and complete the installation.

### Local Development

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

## 📦 Building for Production

To compile and package the application into a production-ready Windows installer:

1. **Build the production bundle**:
   ```bash
   npm run tauri build
   ```

2. **Retrieve Installer**:
   Once the build completes successfully, you will find the `.exe` installer under:
   `src-tauri/target/release/bundle/nsis/e-saurabhlumora_0.1.0_x64-setup.exe`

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
