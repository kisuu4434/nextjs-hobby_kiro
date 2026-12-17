# Product Requirements Document: Personal Portfolio Website

**Owner:** Jireh Keith P. Delideli
**Version:** 1.0 (Draft)
**Date:** December 17, 2026

---

## 1. Overview

A personal portfolio website for Jireh Keith P. Delideli, a 2nd Year CCC student. The public home page shows his name at the very top, with a short caption directly below it:

> **Jireh Keith P. Delideli**
> 2nd Year CCC student exploring the world of programming and vibe coding.

Below the header are three sections: **Projects**, **Events** and **Certifications**. Each entry in a section has a photo and a caption.

All content is stored in a database and managed through a private admin dashboard. Only the owner can log in as admin. Any add, edit or delete made in the dashboard appears on the home page without a code change or redeploy.

The site uses a violet and black color palette and a Liquid Glass visual style.

## 2. Goals

### Product goals
1. Present the owner's name and short bio clearly at the top of the home page.
2. Show Projects, Events and Certifications as three distinct, easy-to-scan sections.
3. Let the owner manage all content himself, with no code edits.
4. Reflect every dashboard change on the home page.
5. Deliver a distinctive violet/black Liquid Glass look that works on phones and desktops.

### Non-goals (v1)
- Blog, comments, or contact form.
- Public visitor registration or sign-in.
- Multi-admin or role management.
- Analytics dashboard.
- Multi-language support.

### Success metrics
| Metric | Target |
|---|---|
| Owner can add a new entry with photo and caption | Under 1 minute |
| Dashboard change visible on home page | Within 5 seconds of refresh |
| Lighthouse Performance (mobile) | 85 or higher |
| Lighthouse Accessibility | 90 or higher |
| Non-owner able to access admin | Never (0 successful attempts) |

## 3. User Roles

| Role | Description | Access |
|---|---|---|
| Visitor | Anyone viewing the site (recruiters, classmates, instructors) | Public home page only |
| Admin (Owner) | Jireh Keith P. Delideli | Home page plus admin dashboard with full create, edit and delete |

## 4. User Stories

### Visitor
- V1. As a visitor, I want to see the owner's name at the top of the page so I know whose portfolio this is.
- V2. As a visitor, I want a short caption under the name so I quickly understand what he does.
- V3. As a visitor, I want to browse Projects, Events and Certifications on one page so I can see his work without navigating around.
- V4. As a visitor, I want each entry to show a photo and caption so I can understand it at a glance.
- V5. As a visitor, I want the site to work well on my phone.

### Admin (Owner)
- A1. As the owner, I want to log in with a private admin account so only I can change the site.
- A2. As the owner, I want to add a Project, Event or Certification with a photo and caption so I can showcase new work.
- A3. As the owner, I want to edit an entry's photo or caption so I can fix mistakes or update details.
- A4. As the owner, I want to delete an entry so I can remove outdated content.
- A5. As the owner, I want changes to appear on the home page automatically.
- A6. As the owner, I want to log out so my session is not left open on shared computers.
- A7. As the owner, I want to reorder entries so I can put the best work first.

## 5. Features and Acceptance Criteria

### F1. Home page header
- Owner name "Jireh Keith P. Delideli" is the first visible content at the very top of the page.
- The caption "2nd Year CCC student exploring the world of programming and vibe coding." appears directly below the name.

**Acceptance criteria**
- [ ] Name is rendered as the page's `<h1>` and appears above all other content, including any section headings.
- [ ] Caption appears immediately below the name with no other element in between.
- [ ] Both are visible without scrolling on a 360px-wide mobile screen and a 1440px desktop screen.
- [ ] Name and caption are stored in site settings and can be edited from the dashboard (default values as above).

### F2. Home page content sections
Three sections in this order: Projects, Events, Certifications.

**Acceptance criteria**
- [ ] Each section has a heading and a grid of cards.
- [ ] Each card shows a photo and a caption.
- [ ] Entries appear in the owner-defined order (see F6), newest first by default.
- [ ] A section with no entries shows a friendly empty state ("Nothing here yet").
- [ ] Photos use lazy loading and have alt text derived from the caption.
- [ ] Grid is 1 column on mobile, 2 on tablet and 3 on desktop.

### F3. Authentication and user accounts
- Account system with email and password login.
- A single account has the `admin` role. It is created through a secure seed or setup step using the owner's email, not through public sign-up.

**Acceptance criteria**
- [ ] There is no public registration page or endpoint. Any attempt to create an account via the API is rejected.
- [ ] Login accepts only the owner's admin account. Other credentials show a generic "Invalid email or password" message.
- [ ] Passwords are hashed with bcrypt or argon2. Plain-text passwords are never stored or logged.
- [ ] Sessions use HTTP-only, secure, same-site cookies (or equivalent token handling) and expire after inactivity (default 2 hours).
- [ ] Login attempts are rate limited (for example 5 failures per 15 minutes per IP).
- [ ] Every `/admin` page and every write API endpoint checks for an authenticated admin on the server. Client-side hiding alone is not sufficient.
- [ ] Unauthenticated access to `/admin` redirects to `/login`.
- [ ] Logout ends the session and returns the user to the home page.

### F4. Admin dashboard (CRUD)
A dashboard with tabs or pages for Projects, Events and Certifications, plus Site Settings.

**Acceptance criteria**
- [ ] **Create:** a form with photo upload and caption. Both are required. Saving creates a database record.
- [ ] **Read:** a list view per section showing thumbnail, caption, status and last-updated date.
- [ ] **Update:** the owner can change the caption and/or replace the photo. The old photo file is removed when replaced.
- [ ] **Delete:** requires a confirmation dialog. The record and its photo file are removed.
- [ ] Forms show clear validation errors (missing photo, empty caption, caption too long, wrong file type, file too large).
- [ ] Success and error toasts appear after each action.
- [ ] The dashboard is usable on tablet and desktop, and functional on mobile.

### F5. Live sync between dashboard and home page
**Acceptance criteria**
- [ ] The home page reads from the same database the dashboard writes to.
- [ ] After add, edit or delete, a refresh of the home page shows the change within 5 seconds, with no redeploy.
- [ ] If caching is used, it is invalidated when the dashboard saves a change.
- [ ] Entries set to "Hidden" do not appear on the home page.

### F6. Entry ordering and visibility
**Acceptance criteria**
- [ ] Each entry has a display order. The owner can move entries up or down (or drag and drop) in the dashboard.
- [ ] Each entry has a Published/Hidden toggle.

### F7. Photo upload and storage
**Acceptance criteria**
- [ ] Accepted formats: JPG, PNG, WebP. Maximum size: 5 MB.
- [ ] File type is validated on the server (not just by extension).
- [ ] Images are resized or compressed to web-friendly sizes (for example max 1600px wide) and a thumbnail is generated.
- [ ] Files are stored in object storage or a managed media service, with a URL saved in the database.
- [ ] Uploads are available only to authenticated admin.

### F8. Non-functional requirements
- **Security:** HTTPS only, CSRF protection, input sanitization, parameterized queries or ORM, secrets in environment variables, security headers.
- **Performance:** home page loads in under 3 seconds on a typical 4G connection. Images are served responsively.
- **Accessibility:** WCAG 2.1 AA contrast, keyboard navigation, visible focus states, alt text on photos, support for `prefers-reduced-motion`.
- **SEO:** page title, meta description, Open Graph tags using the owner's name and caption.
- **Browser support:** latest two versions of Chrome, Edge, Safari and Firefox, with fallbacks for browsers lacking `backdrop-filter`.

## 6. Design Guidelines

### 6.1 Color palette (Violet and Black)

| Token | Hex | Use |
|---|---|---|
| `--bg-black` | `#050507` | Page background |
| `--bg-deep` | `#0B0714` | Section backgrounds, gradient base |
| `--violet-900` | `#2E1065` | Deep accents, gradient shadows |
| `--violet-700` | `#6D28D9` | Primary buttons, borders on hover |
| `--violet-500` | `#8B5CF6` | Primary accent, links, focus ring |
| `--violet-300` | `#C4B5FD` | Highlights, glow, secondary text accents |
| `--text-primary` | `#F5F3FF` | Headings, body text |
| `--text-muted` | `#A8A3B8` | Captions, helper text |
| `--glass-fill` | `rgba(255,255,255,0.06)` | Glass panel fill |
| `--glass-border` | `rgba(196,181,253,0.25)` | Glass panel border |
| `--danger` | `#F87171` | Delete and error states |

Rules: the page background is always black or near-black. Violet is the only accent color. Avoid additional hues except for error and success states.

### 6.2 Visual style: Liquid Glass
- **Background:** black base with large, blurred violet gradient orbs (radial gradients) positioned behind content, optionally with slow drift animation. This gives the glass something to refract.
- **Glass panels** (cards, navbar, dashboard panels, modals):
  - Translucent fill: `--glass-fill`
  - `backdrop-filter: blur(16px to 24px) saturate(140%)`
  - 1px border with `--glass-border`
  - Subtle inner highlight along the top edge (inset white at about 15% opacity)
  - Soft violet outer glow: `0 8px 32px rgba(139,92,246,0.18)`
  - Large rounded corners (20 to 28px)
- **Interaction:** on hover, cards lift slightly (2 to 4px), the glow strengthens and the border brightens. Transitions take 200 to 300 ms with ease-out.
- **Optional specular effect:** a light highlight that follows the cursor on cards (desktop only).
- **Fallback:** where `backdrop-filter` is unsupported, use a more opaque dark violet fill (`rgba(20,10,40,0.85)`).

### 6.3 Typography
- Headings: a modern geometric sans-serif (for example Inter, Plus Jakarta Sans or Sora), weight 600 to 700.
- Body: same family, weight 400 to 500.
- Name (`h1`): large, 40 to 64px responsive, with an optional subtle violet gradient text effect.
- Caption under name: 16 to 20px, `--text-muted` or `--violet-300`.
- Maintain a text contrast ratio of at least 4.5:1 against glass backgrounds.

### 6.4 Layout
- Home page order: Name, then caption, then Projects, then Events, then Certifications, then footer.
- Max content width: 1200px, centered, with 16 to 24px side padding on mobile.
- Section spacing: 80 to 120px on desktop and 56 to 72px on mobile.
- Card: image on top with a 4:3 or 16:10 aspect ratio, caption below. Consistent image cropping (`object-fit: cover`).
- Navigation: a floating glass pill navbar with anchor links to Projects, Events and Certifications. The Admin link is not shown to visitors. The owner reaches it via `/login`.

### 6.5 Motion
- Subtle fade-and-rise on scroll for cards.
- Slow background orb movement.
- All motion is disabled or reduced under `prefers-reduced-motion`.

### 6.6 Admin dashboard styling
Uses the same palette and glass components for brand consistency, with higher contrast and less decoration to keep forms and tables readable. Destructive actions use `--danger`.

## 7. Data Model

Relational database (for example PostgreSQL). Names below are logical and can be adapted to the chosen ORM.

### `users`
| Field | Type | Notes |
|---|---|---|
| id | UUID, PK | |
| email | string, unique, required | Owner's email |
| password_hash | string, required | bcrypt or argon2 |
| role | enum(`admin`) | Only `admin` is used in v1 |
| created_at | timestamp | |
| last_login_at | timestamp, nullable | |

### `site_settings` (single row)
| Field | Type | Notes |
|---|---|---|
| id | int, PK | Always 1 |
| owner_name | string | Default: "Jireh Keith P. Delideli" |
| caption | string | Default: "2nd Year CCC student exploring the world of programming and vibe coding." |
| updated_at | timestamp | |

### `entries`
One table for all three sections, distinguished by `category`.

| Field | Type | Notes |
|---|---|---|
| id | UUID, PK | |
| category | enum(`project`, `event`, `certification`) | Required, indexed |
| caption | string (max 300), required | |
| image_url | string, required | Full-size image |
| thumbnail_url | string, nullable | |
| image_alt | string, nullable | Defaults to caption |
| display_order | int, default 0 | Sort within category |
| is_published | boolean, default true | |
| created_by | UUID, FK to `users.id` | |
| created_at | timestamp | |
| updated_at | timestamp | |

Indexes: (`category`, `is_published`, `display_order`).

### Relationships
- `users` 1 to many `entries` (via `created_by`).
- `site_settings` stands alone.

### Sessions
Stored in a `sessions` table or signed cookies, depending on the auth library chosen.

## 8. Pages and Routes

### Public pages
| Route | Page | Description |
|---|---|---|
| `/` | Home | Name, caption, Projects, Events, Certifications |
| `/login` | Admin login | Email and password form. Redirects to `/admin` on success. |
| `/*` (unmatched) | 404 | Glass-styled "Page not found" with a link home |

### Admin pages (authentication required)
| Route | Page | Description |
|---|---|---|
| `/admin` | Dashboard overview | Entry counts per section and quick-add buttons |
| `/admin/projects` | Projects manager | List, add, edit, delete, reorder, publish toggle |
| `/admin/events` | Events manager | Same as above |
| `/admin/certifications` | Certifications manager | Same as above |
| `/admin/entries/new?category=` | Add entry | Photo upload and caption form |
| `/admin/entries/:id/edit` | Edit entry | Update photo and caption |
| `/admin/settings` | Site settings | Edit owner name and caption |

### API endpoints
| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/api/entries?category=` | Public | Published entries for the home page |
| GET | `/api/settings` | Public | Owner name and caption |
| POST | `/api/auth/login` | Public (rate limited) | Admin login |
| POST | `/api/auth/logout` | Admin | End session |
| GET | `/api/admin/entries?category=` | Admin | All entries including hidden |
| POST | `/api/admin/entries` | Admin | Create entry (multipart with photo) |
| PUT | `/api/admin/entries/:id` | Admin | Update entry |
| DELETE | `/api/admin/entries/:id` | Admin | Delete entry and its photo |
| PATCH | `/api/admin/entries/reorder` | Admin | Save new order |
| PUT | `/api/admin/settings` | Admin | Update name and caption |

There is intentionally no `/register` route or sign-up endpoint.

## 9. Milestone Plan

| # | Milestone | Scope | Estimated duration | Exit criteria |
|---|---|---|---|---|
| M0 | Setup and decisions | Confirm tech stack, hosting, repository, design tokens, wireframes | 2 to 3 days | Stack and wireframes approved |
| M1 | Database and backend foundation | Schema, migrations, seed for admin user and default settings, public read APIs | 3 to 4 days | `GET /api/entries` and `/api/settings` return seeded data |
| M2 | Public home page | Liquid Glass theme, header with name and caption, three sections, responsive cards, empty states | 4 to 5 days | F1 and F2 criteria pass using seeded data |
| M3 | Authentication | Login page, secure sessions, route protection, rate limiting, logout | 3 to 4 days | F3 criteria pass, including no public sign-up |
| M4 | Admin dashboard CRUD | Entry list, create, edit, delete, validation, toasts, settings editor | 5 to 7 days | F4 and F5 criteria pass |
| M5 | Image handling and ordering | Upload validation, compression, thumbnails, storage, reorder, publish toggle | 3 to 4 days | F6 and F7 criteria pass |
| M6 | Polish and QA | Accessibility pass, performance tuning, browser testing, SEO tags, security review | 3 to 4 days | Success metrics met, no critical bugs |
| M7 | Launch | Production deployment, domain and HTTPS, production admin account, backup setup | 1 to 2 days | Site live and owner can manage content from production |

**Estimated total:** about 4 to 5 weeks part-time.

## 10. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Glass effect hurts readability | Enforce contrast checks and use darker glass fills behind text |
| `backdrop-filter` performance on low-end devices | Limit blurred layers, reduce blur on mobile, provide the opaque fallback |
| Admin account compromise | Strong password, rate limiting, optional 2FA in a later version |
| Large photos slow the site | Server-side compression, thumbnails, lazy loading |
| Data loss | Automated database backups and image storage with versioning |

## 11. Assumptions and Open Questions

**Assumptions**
- The owner name is "Jireh Keith P. Delideli" and the caption is the text provided. Both are editable later in the dashboard.
- "CCC" is shown exactly as given and is not expanded.
- One admin (the owner) is enough for v1.
- Each entry has only a photo and a caption in v1. Links, dates and descriptions are not included.

**Open questions**
1. Preferred tech stack and hosting (for example Next.js with PostgreSQL on Vercel, or another)?
2. Does the owner have a custom domain?
3. Which email should be used for the admin account?
4. Should entries later support an optional link (GitHub repo, certificate URL) or date?
5. Is two-factor authentication desired for the admin login?

## 12. Future Enhancements (Out of Scope for v1)
- Optional link and date fields per entry.
- Entry detail pages or lightbox with larger photo view.
- Contact form and social links.
- Light/dark toggle (violet-tinted light mode).
- Two-factor authentication for admin.
