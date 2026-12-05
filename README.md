# Texas Grillz | 3D GLB Culinary Flagship & Smoke Scenography

**Live Demo:** [https://texas-grillz-abj-poc.vercel.app](https://texas-grillz-abj-poc.vercel.app)


![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-GSAP_+_Lenis-88CE02?style=flat-square&logo=greensock&logoColor=black)
![QA](https://img.shields.io/badge/Verification-82/82_automated_tests-2ea44f?style=flat-square)
![Type](https://img.shields.io/badge/Showcase-Creative_Engineering_Concept-111111?style=flat-square)

> **Creative Engineering Concept / Unsolicited Redesign** | Independent technical proof-of-concept created to demonstrate high-craft frontend engineering, motion design, and conversion-focused architecture for **Gourmet Smokehouse & Grill Chain (Abidjan)**. Not officially affiliated with the brand.

---

## Overview

Awwwards-inspired gastronomic flagship featuring interactive 3D GLB food models, ember/smoke motion scenography, multi-branch menu exploration, and frictionless WhatsApp order routing.

---

## Architecture

```mermaid
flowchart LR
    USER["Desktop & Mobile Visitor"] --> UI["Next.js / Astro / React UI<br/>(Strict TS · Tailwind · Zero-Emoji SVG)"]
    UI --> MOTION["Motion & 3D Layer<br/>(GSAP ScrollTrigger · Lenis · Three.js / WebGL)"]
    UI --> CONV["Conversion Layer<br/>(Interactive Catalog · WhatsApp / Booking Flow)"]
    QA["Automated QA & Security<br/>(Vitest · Playwright · Gitleaks)"] -.-> UI
```

---

## Tech Stack

- **Core Stack**: Next.js 16.3 (Turbopack), React 19.2, TypeScript, Tailwind CSS v4, Three.js / React Three Fiber 9, Drei 10, GSAP 3.15 + ScrollTrigger, Lenis, Vitest + Testing Library
- **Engineering Discipline**: Strict TypeScript, zero native Unicode emojis in UI (custom SVGs / Lucide icons), automated QA, and `gitleaks` pre-commit verification.

---

## Development Timeline & Metrics

| Metric | Value |
|---|---|
| **Development Window** | Sep 2026 – Dec 2026 |
| **Active Build Days** | 7 active days |
| **Commit History** | 114 commits |
| **Verification** | 82/82 automated tests |
| **Role** | Solo Creative Developer & Design Engineer |

---

## Local Setup

```bash
pnpm install   # or npm install
pnpm dev  # or npm run dev
```

---

## Author

Built by **Yannick Sica** | Full-Stack Engineer, Creative Developer & AI-Native Solo Builder (Abidjan, Côte d'Ivoire).
