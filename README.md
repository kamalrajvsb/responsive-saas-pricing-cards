# Responsive SaaS Pricing Cards — CloudFlow

A modern, responsive, and accessible SaaS product pricing page built with **HTML5**, **CSS3**, and **Vanilla JavaScript**. Featuring three subscription tiers, an interactive Monthly/Yearly billing toggle backed by HTML data attributes, smooth hover animations, highlighted plan cards, and a clean purple-and-blue gradient aesthetic.

## Features

- **Modern SaaS Design** — Light theme with subtle ambient purple/blue gradient accents, crisp typography, rounded cards, and soft layered shadows.
- **Interactive Monthly / Yearly Toggle** — Real accessible HTML `<button>` controls with a sliding active indicator, `Save 20%` badge, and live price updates.
- **Single Source of Truth for Pricing** — All pricing numbers, currency symbols, billing periods, and billing notes live in HTML `data-*` attributes; JavaScript reads them dynamically with zero duplicate pricing values.
- **Real 20% Annual Savings Calculation** — Dynamically calculates yearly dollar savings and equivalent monthly rates when switching to annual billing:
  - **Starter:** `$9/month` vs `$86/year` (Save `$22/yr`)
  - **Professional (Most Popular):** `$19/month` vs `$182/year` (Save `$46/yr`)
  - **Enterprise (Best Value):** `$39/month` vs `$374/year` (Save `$94/yr`)
- **Smooth Micro-Interactions** — Card lift transitions, intensified shadows, purple gradient border glow on the Professional card, button hover states, and smooth price fade transitions.
- **Accessible by Default** — Semantic HTML5 landmarks, skip link, keyboard arrow navigation on the billing toggle, visible focus rings, `aria-live` billing announcements, WCAG AA contrast (`>= 4.5:1`), modal focus trapping, and full `prefers-reduced-motion` support.
- **Fully Responsive Layout** — Optimized for mobile (`360px`), tablet (`768px`), and desktop (`1280px`) with a collapsible mobile navigation menu and zero horizontal scrolling.
- **Interactive Plan Summary & Contact Form** — Plan CTAs open an accessible summary modal or jump straight to the validated Contact Sales form with the chosen plan pre-selected.

## Technologies Used

- **HTML5** — Semantic markup and `data-*` attributes for pricing data
- **CSS3** — Custom properties, CSS Grid, Flexbox, transitions, transforms, media queries, and `prefers-reduced-motion`
- **Vanilla JavaScript (ES6+)** — DOM updates, billing toggle logic, accessible modal controller, mobile menu, and form validation

> No external JavaScript or CSS frameworks (no React, Bootstrap, or Tailwind CSS) are used.

## Project Folder Structure

```text
responsive-saas-pricing-cards/
│
├── index.html   # Semantic HTML structure, pricing data attributes, modals & footer
├── style.css    # Responsive styles, gradients, hover animations & reduced-motion rules
├── script.js    # Interactive billing toggle, mobile nav, modals & form validation
└── README.md    # Project documentation
```

## How to Run Locally

1. Clone or download this repository.
2. Navigate to the project folder:
   ```bash
   cd responsive-saas-pricing-cards
   ```
3. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox, or Safari).
   - *Optional:* Open the folder in **VS Code** and run the **Live Server** extension for automatic browser reloads while editing.

## Screenshots

> Add your screenshots to a `screenshots/` folder and update the paths below.

| Desktop (1280px) | Tablet (768px) | Mobile (360px) |
| --- | --- | --- |
| *Add desktop screenshot here* | *Add tablet screenshot here* | *Add mobile screenshot here* |

## Live Demo

- **Live Demo:** `[Add your deployed site URL here]`

## Author

**Kamal Raj**

