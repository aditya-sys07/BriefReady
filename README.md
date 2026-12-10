# BriefReady — Clarify First. Build Once.

BriefReady is a browser-based project brief and requirements clarification tool built for **clients**, **solo freelancers**, and **small startups**. It turns vague WhatsApp DMs, emails, and Romanized Hinglish messages into verified project briefs, deliverables checklists, and ranked follow-up questions — with **zero invented scope**.

---

## Why BriefReady?

Most freelance projects go off track before work even begins because requests like *"Build a modern website quickly"* leave out pages, deadlines, budgets, content owners, and revision limits.

BriefReady enforces a **strict zero-assumption engine**:
- Every extracted quote is verified verbatim against the original client message (`originalText.slice(start, end) === quote`).
- Vague or subjective phrases (*"modern"*, *"quickly"*, *"user-friendly"*, *"jaldi bana do"*) are flagged as **Unclear** and kept out of the brief.
- Any unstated requirement stays explicitly marked as **"To be confirmed"** instead of being guessed.

---

## Key Features

- **Dual Role Workflows**
  - **Client Workspace:** Guided 6-mandatory-field Requirements Box with automatic missing-info checks, inline gap resolution, and a share-ready Complete Project Brief.
  - **Freelancer / Small Startup Workspace:** Choose between **Solo Freelancer** (standard brief) or **Small Startup** (team brief with roles, handoffs, and review owners).
- **Verified Quote-Slice Analysis**
  - Separates raw messages into **Confirmed**, **Unclear**, and **Missing** findings with linked click-to-highlight source inspection.
  - Includes a live **6-Point Honesty Audit** demonstrating forged-quote blocking and zero-assumption enforcement.
- **Actionable Exports**
  - One-click copy for **Draft Brief**, **Deliverables Checklist**, **Client Questions** (WhatsApp or Email tone), or the **Full Package**.
  - Download as `.md` or `.txt`, or print a clean formatted brief sheet.
- **Custom Ambiguity Lexicon**
  - Add or manage custom niche vague terms (including English and Romanized Hinglish).
- **Freelancer Matching Survey**
  - Interactive 7-step preference flow with transparent sample profile matching.
- **Multi-Language Support & Browser-Only Privacy**
  - Built-in language switcher and 100% local in-browser processing — client messages never leave your device, with optional opt-in local storage.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling & Motion:** Tailwind CSS v4, Motion (`motion/react`), Lucide Icons
- **Architecture:** Deterministic client-side requirements engine with unit-tested verification gates (`node:test`)

---

## Getting Started Locally

### Prerequisites
- Node.js 18+ and npm

### Installation & Run
Download the project and run:
```bash
npm install
npm run dev
npm run build
npx --yes tsx --test src/engine/engine.test.ts src/i18n/translations.test.ts src/utils/meshField.test.ts src/utils/copyGuard.test.ts
```

---

## Known limitations

- **Languages & scripts:** Reliable extraction supports **English** and **Romanized Hinglish** only. Non-Latin scripts (such as Devanagari Hindi/Marathi) trigger an explicit low-match warning instead of guessing.
- **Rule-based extraction:** BriefReady uses deterministic local rules with zero AI or external API calls, so unusual wording or domain-specific phrasing may be missed — which is why every finding, draft brief field, checklist item, and client question can be edited, reclassified, or added inline.
- **Sample freelancer directory:** The freelancer matching survey uses fictional sample profiles for demonstration purposes rather than a live directory.

