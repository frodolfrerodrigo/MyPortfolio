# Frodolfre Rodrigo Lazo V — Modern AI-Inspired Developer Portfolio

A modern, responsive, interactive personal portfolio built with pure **HTML5, CSS3, and Vanilla JavaScript** (no build step required — works directly on Laragon or any static host).

## Project Structure

```text
Profile/
├── index.html                  # Semantic HTML5 markup, SEO metadata, modals & layout
├── style.css                   # Core design tokens, typography, layout & section styles
├── css/
│   ├── components.css          # AI Assistant, Terminal, Command Palette, Modals, Toasts, Cursor
│   └── print.css               # Dedicated @media print stylesheet for clean PDF Resume export
├── js/
│   ├── portfolio-data.js       # Single source of truth for content & integration hooks
│   ├── assistant.js            # Rule-based local AI Portfolio Assistant
│   ├── terminal.js             # Interactive Developer Terminal + Easter eggs
│   └── main.js                 # Theme, Canvas mesh, Typing effect, Filters, 3D Carousel, Form, Palette
├── assets/
│   └── favicon.svg             # Geometric vector favicon
├── profile.png                 # Dark-mode portrait (default)
├── profile_hover.png           # Dark-mode portrait (smiling on hover)
├── dark-profile.png            # Light-mode portrait with sunglasses (default)
└── dark-profile_hover.png      # Light-mode portrait with sunglasses (smiling on hover)
```

## Optional Integration Points (`js/portfolio-data.js`)

All optional external integrations are centralized in `window.PORTFOLIO_DATA.integrations` inside [`js/portfolio-data.js`](js/portfolio-data.js). Nothing is faked while unconfigured:

1. **Direct PHP SMTP Email Delivery (`contact.php` + `config/mail-config.php`)**
   - Works just like an OTP backend mailer: validates inputs on both client & server, then connects directly to **Gmail SMTP (`smtp.gmail.com`)** over TLS and delivers strictly to `frodolfrerodrigolazo06@gmail.com` — no redirect to `gmail.com` and no third-party form services or Composer libraries required.
   - **One-time setup (30 seconds):**
     1. Enable **2-Step Verification** on your Google Account (`https://myaccount.google.com/security`).
     2. Create an **App Password** at `https://myaccount.google.com/apppasswords` (name it e.g. `Portfolio Mailer`).
     3. Paste the 16-character App Password into `config/mail-config.php` under `'smtp_app_password'`.
   - `config/mail-config.php` is protected by `config/.htaccess` and excluded in `.gitignore`.
2. **GitHub Activity (`integrations.githubUsername`)**
   - Leave empty (`""`) to keep the GitHub Activity card hidden.
   - Set to your public GitHub username (e.g. `"yourhandle"`) to automatically fetch and render your live public profile stats and recent repositories via the GitHub REST API.
3. **Static Resume PDF (`integrations.resumeUrl`)**
   - Leave empty (`""`) to use the built-in **Interactive Resume** viewer with one-click **Print / Save as PDF** (`css/print.css`) and **.HTML Resume Download**.
   - Or place a PDF in `assets/` and set `resumeUrl: "assets/your-resume.pdf"`.
4. **Project Links (`projects[i].liveUrl` and `projects[i].repoUrl`)**
   - Add live demo or GitHub repository URLs to any project object in `js/portfolio-data.js` to automatically activate the external **Live Demo** and **GitHub Repo** links on cards and modals.

## Keyboard Shortcuts & Easter Eggs

- `Ctrl + K` (or `⌘ + K`): Open Quick Command Palette
- `` Ctrl + ` ``: Focus Developer Terminal
- Click the portrait 3 times quickly (or run `sunglasses` in Terminal): Toggle Light/Dark Sunglasses Mode
- Konami Code (`↑ ↑ ↓ ↓ ← → ← → B A`): Unlock Developer Mode particle burst
