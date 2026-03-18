# FranchiseForge HQ

> Enterprise-grade Franchise Management Platform — centralized SaaS for franchisors to manage franchisees, royalties, sales reporting, tasks, support tickets, and compliance.

---

## 📸 Platform Overview

FranchiseForge HQ provides **4 strict role-based dashboards**:

| Role | Access |
|------|--------|
| **Super Admin (HQ)** | Full platform: all franchisees, royalties, users, broadcasts, reports |
| **Franchisor Staff** | Support queue, leaderboard, task management, read-only on core settings |
| **Franchisee Owner** | Own sales, royalties, tasks, tickets, locations |
| **Location Manager** | Single unit: daily checklist, local tasks, own tickets |

---

## 🛠 Tech Stack

### Frontend
- **React 18** + **Vite** + **TypeScript**
- **Redux Toolkit** + **RTK Query** — all data fetching, caching, optimistic updates
- **React Router v6** — protected routes + role guards
- **Tailwind CSS** — utility-first styling
- **shadcn/ui** (Radix UI) — accessible component primitives
- **React Hook Form** + **Zod** — type-safe forms
- **Recharts** — sales/royalty visualizations
- **TanStack Table** — sortable/filterable data tables
- **react-i18next** — i18n (English + Spanish)
- **Sonner** — toast notifications
- **Lucide React** — icons

### Backend
- **Node.js 18+** + **Express** + **TypeScript**
- **Pure in-memory storage** — no database (resets on restart)
- **Rich seed data** on startup (franchisees, users, sales, royalties, tasks, tickets)
- **JWT-like auth** — mock Bearer token
- **Role + ownership middleware** — data scoping per role

---

## 🚀 Setup & Running

### Prerequisites
- Node.js 18+
- pnpm (recommended) or npm

### 1. Clone / unzip the project

```bash
cd franchiseforge
```

### 2. Install dependencies

```bash
# Backend
cd backend
pnpm install    # or: npm install

# Frontend
cd ../frontend
pnpm install    # or: npm install
```

### 3. Environment variables

Backend `.env` (already has defaults, no changes needed for dev):
```
PORT=4000
JWT_SECRET=franchiseforge_dev_secret
```

Frontend `.env` (already configured):
```
VITE_API_URL=http://localhost:4000
```

### 4. Run both servers

**Terminal 1 — Backend:**
```bash
cd backend
pnpm dev
# Server starts on http://localhost:4000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
pnpm dev
# App starts on http://localhost:5173
```

Or run concurrently from root:
```bash
pnpm install
pnpm dev
```

---

## 🔑 Mock Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `admin@franchiseforge.com` | `admin123` |
| Franchisor Staff | `ops@franchiseforge.com` | `ops123` |
| Franchisor Staff | `support@franchiseforge.com` | `support123` |
| Franchisee Owner | `owner1@pizzapalace.com` | `owner123` |
| Franchisee Owner | `owner2@burgerbarn.com` | `owner123` |
| Franchisee Owner | `owner3@tacotime.com` | `owner123` |
| Location Manager | `mgr1@pizzapalace.com` | `mgr123` |
| Location Manager | `mgr2@pizzapalace.com` | `mgr123` |

---

## 🗂 Project Structure

```
franchiseforge/
├── backend/
│   ├── src/
│   │   ├── index.ts          # Express app entry + routes
│   │   ├── db.ts             # In-memory DB + seed data
│   │   ├── middleware/
│   │   │   ├── auth.ts       # JWT verification
│   │   │   └── rbac.ts       # Role-based access control
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── franchisees.ts
│   │   │   ├── locations.ts
│   │   │   ├── royalties.ts
│   │   │   ├── sales.ts
│   │   │   ├── tasks.ts
│   │   │   ├── tickets.ts
│   │   │   ├── announcements.ts
│   │   │   └── users.ts
│   │   └── types.ts
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   └── store.ts           # Redux store + RTK Query
    │   ├── features/
    │   │   ├── auth/              # authSlice, authApi, LoginPage
    │   │   ├── franchisees/       # franchiseesApi, FranchiseesPage
    │   │   ├── royalties/         # royaltiesApi, RoyaltiesPage
    │   │   ├── sales/             # salesApi, SalesPage
    │   │   ├── tasks/             # tasksApi, TasksPage
    │   │   ├── tickets/           # ticketsApi, TicketsPage
    │   │   └── announcements/     # announcementsApi, AnnouncementsPage
    │   ├── components/
    │   │   ├── layout/            # AppLayout, Sidebar, Topbar
    │   │   └── ui/                # StatCard, Badge, DataTable, etc.
    │   ├── hooks/                 # useAuth, usePermissions
    │   ├── lib/                   # utils, formatters
    │   ├── i18n/                  # en.json, es.json
    │   └── types/                 # shared TypeScript types
    ├── package.json
    └── vite.config.ts
```

---

## 🐛 Debugging Tips

- **Redux DevTools**: Install browser extension → inspect slices and RTK Query cache
- **RTK Query cache**: In DevTools → `api` slice → `queries` object shows cached responses
- **Backend logs**: All requests logged to console with method, path, user role
- **Auth issues**: Check `localStorage.getItem('ff_token')` in browser console
- **CORS errors**: Ensure backend is running on port 4000 before starting frontend

---

## 🔮 Important Note & Future Roadmap

**Current version uses pure in-memory mock data (no database). Next steps:**

1. **Replace in-memory store with PostgreSQL / Prisma** — migrate `db.ts` to Prisma schema, run migrations
2. **Implement real JWT + refresh tokens** — `jsonwebtoken` + refresh rotation, httpOnly cookies
3. **Add secure payload validation / sanitization** — `zod` on backend, `helmet`, `express-rate-limit`
4. **Containerize with Docker** — multi-stage Dockerfile, docker-compose for frontend + backend + postgres
5. **Orchestrate with Kubernetes** — deployment, service, ingress, secrets, horizontal pod autoscaler
6. **Add real file storage** — AWS S3 / Cloudflare R2 for document uploads
7. **Email notifications** — Resend / SendGrid for royalty reminders, ticket updates
8. **Audit logging** — persistent activity log with PostgreSQL
9. **Multi-tenancy hardening** — row-level security, tenant isolation
10. **Real-time updates** — WebSocket or SSE for live ticket/task updates

---

## 📄 License

MIT — for demonstration purposes.



You are a senior software engineer (10+ years), frontend architect, and enterprise application specialist. Your mission is to evolve the existing **FranchiseForge HQ** full-stack franchise management system (React + Redux Toolkit + RTK Query + Node/Express in-memory mock backend) into a more mature, scalable, production-like enterprise application.

The current app already works with role-based dashboards (Super Admin, Franchisor Staff, Franchisee Owner, Location Manager), rich mock data, RTK Query, Tailwind + shadcn/ui, dark mode, i18n (en/es), etc.

Apply the following **mandatory improvements & architectural upgrades** — be opinionated, follow best practices 2024–2026, prioritize clean code, separation of concerns, performance, maintainability, and enterprise readiness:

Change name to franchaise management system
1. **Testing suite — realistic enterprise coverage ~25% total**
   - Unit tests: Jest + RTL — cover key Redux slices (auth, RTK Query hooks), critical pure components (atoms/molecules), utility functions, some hooks. Aim ~30–40% unit coverage.
   - Integration tests: Jest + RTL or MSW — test connected components, RTK Query endpoints (mock API), form submissions, role-based rendering logic.
   - E2E tests: **Cypress comprehensive suite** (not minimal) — install & configure Cypress v13+, use **Cypress best practices 2024/2025**:
     - Folder structure: cypress/e2e/, cypress/support/, cypress/fixtures/
     - Custom commands (cy.loginAsSuperAdmin(), cy.seedMockDataIfNeeded(), cy.assertRoleDashboardVisible())
     - Page Object Model / App Actions pattern for readability
     - Cover critical flows: login/logout per role, dashboard visibility, create ticket as franchisee, assign task as staff, upload sales report, royalty view as owner, broadcast send as superadmin
     - Use cy.intercept() for API stubbing/mocking
     - Run headed + headless, video/screenshots on failure
     - Add cypress.config.ts with baseUrl, viewport presets, retries
   - Do NOT aim for 80–100% coverage — keep realistic ~20–30% total (unit + integration + e2e combined)

2. **Scalable enterprise-grade authorization (replace current RoleGuard)**
   - Move from hard-coded role checks (<RoleGuard roles={['super_admin', ...]}>) to **permission-based RBAC**
   - Create centralized permission system:
     - Define Permission enum / const object (e.g. 'franchise:read', 'task:assign', 'royalty:approve', 'broadcast:send')
     - Role → Permissions mapping (config object or separate file permissions.config.ts)
     - Hook: useHasPermission(perm: Permission): boolean
     - Hook: useCurrentUserPermissions() → returns Set<string> of user's perms
     - Config-driven routes: routes.config.ts → array of route objects with { path, element, requiredPermissions: Permission[], layout?, children? }
     - Create <ProtectedRoute permission={Permission.X} /> or <RequirePermission permission={...}> that redirects to 403 if missing
     - Sidebar.tsx becomes dynamic: filter menu items based on useHasPermission()
     - TypeScript strict: type-safe permissions everywhere
   - Clean, scalable — adding new role/permission requires zero route file changes

3. **Unified Layout & Composition**
   - Eliminate repeated page wrappers / layouts in every page
   - Create **AppLayout.tsx** (or multiple: DashboardLayout, AuthLayout, PublicLayout)
   - Use **Outlet** + children pattern or render props
   - Main layout includes: responsive sidebar (role-filtered), top navbar (theme toggle, lang switch, notifications bell, user menu), main content area with <Outlet />, footer if needed
   - Pass page-specific header/breadcrumb/actions via context or props

4. **Forms — add sophisticated multi-step onboarding wizard**
   - Create **OnboardingDocumentsWizard** (multi-step form for franchisee onboarding: step 1: business info, step 2: documents upload, step 3: agreement acceptance, step 4: review/submit)
   - Use **react-hook-form** + **zod** + **yup** resolver
   - Dynamic fields, conditional rendering, async validation (e.g. check document type), progress bar, prev/next/save draft
   - File uploads with preview, progress, remove/replace
   - Accessible, keyboard-friendly, error summaries

5. **Data Grids / Tables — enterprise level**
   - Replace simple tables with **TanStack React Table v8+** (or @tanstack/react-table)
   - Features: virtualization (for 1000+ rows), column resizing, sorting, filtering (global + per-column), pagination (client/server), row selection, expandable rows, export CSV mock
   - Use in: franchisee list (superadmin), tickets list, sales reports, tasks

6. **SSO placeholder & future integration**
   - Add "Sign in with SSO" button on login page (disabled or mock redirect)
   - In code/comments: clearly document how to integrate later (Auth0 / Okta / Azure AD):
     - Use @auth0/auth0-react or oidc-client-ts
     - Replace local login with auth provider login
     - Handle token exchange, roles/permissions from ID token claims or userinfo endpoint
     - Protect routes with auth.isAuthenticated + permissions from token

7. **Environment handling**
   - Use **Vite** env files properly: .env, .env.development, .env.production, .env.qa (if needed)
   - Prefix vars with VITE_ (VITE_API_URL, VITE_GTM_ID, etc.)
   - Create config.ts that reads import.meta.env

8. **Clean JSX — separate Tailwind classes**
   - Use **clsx** or **tailwind-merge** + component-level cn() helper
   - Extract complex class strings to const styles = { wrapper: 'bg-white dark:bg-gray-800 ...' }
   - Or use **cva** (class-variance-authority) for variant-based styling

9. **Session & security basics**
   - Secure token storage: HttpOnly cookie preference (mock comment how backend would set it)
   - For now: localStorage + short expiry comment
   - Add logout clears state + token

10. **Google Tag Manager (GTM)**
    - Add GTM script in index.html (use VITE_GTM_ID)
    - Create useTrackEvent hook → push dataLayer events on clicks (e.g. button clicks, form submits, route changes)

11. **Responsiveness & Accessibility**
    - Mobile-first Tailwind, test on multiple breakpoints
    - Full a11y: semantic HTML, aria-labels, focus states, screen reader testing notes in README
    - Use eslint-plugin-jsx-a11y

12. **Atomic Design Principles**
    - Restructure components/ folder:
      - src/components/
        - atoms/        (Button, Input, Icon, Badge…)
        - molecules/    (FormField, Card, DataTableHeader…)
        - organisms/    (DataTable, WizardStep, Sidebar, Navbar…)
        - templates/    (DashboardTemplate, OnboardingTemplate…)
        - pages/        (DashboardSuperAdmin, FranchiseeListPage…)
    - features/ remains for domain logic (auth, franchise, tickets…)

13. **i18n enhancements**
    - Support currency (USD default, format via Intl.NumberFormat)
    - Localized dates (date-fns or dayjs with locales)

14. **Performance optimizations**
    - React.memo, useMemo, useCallback where appropriate
    - Code splitting (lazy + Suspense)
    - Virtualization in long lists/tables
    - Image optimization section (see point 17)

15. **Images/Assets section**
    - Create /assets-gallery or /styleguide page
    - Display logos, icons (lucide), mock photos in different sizes (thumbnail, card, hero)
    - Use next-gen formats (webp/avif), lazy loading, srcset, sizes

16. **Encryption demo (one endpoint)**
    - Add /api/secure-example endpoint
    - Mock symmetric encryption (crypto-js AES) on request/response
    - Comment how real asymmetric (RSA) or JWE would work later

17. **Docker + K8s + CI/CD foundations**
    - Dockerfile multi-stage for frontend & backend
    - docker-compose.yml (frontend, backend, optional nginx)
    - Basic Kubernetes manifests (deployment, service, ingress-nginx, secret for env)
    - .github/workflows/ci.yml — lint, test (unit+integration), build, e2e (cypress run), push image on main

18. **Comprehensive README.md**
    - Project overview, architecture diagram (text), screenshots
    - Implemented features list vs roadmap
    - Setup (dev, docker), mock credentials
    - Testing commands (unit, integration, cypress open/run)
    - Future improvements section (real DB/Prisma, refresh tokens, full SSO, Stripe royalties, notifications socket.io, audit logs, PDF generation, advanced analytics…)
19. And Storybook in 3-4 components for reference only not in depth
Generate the **updated full codebase structure** with key improved files shown in detail:
- routes.config.ts + ProtectedRoute / RequirePermission
- permissions.config.ts + useHasPermission hook
- AppLayout.tsx + Sidebar dynamic
- OnboardingDocumentsWizard.tsx
- cypress/ folder structure + 5–8 meaningful E2E specs
- components/ atomic structure example
- Dockerfile, docker-compose.yml, basic k8s yaml
- .github/workflows/ci.yml
- Updated README.md (full)

Make decisions that reflect real enterprise trade-offs: clean but not over-engineered, testable but realistic coverage, forward-compatible for DB/JWT/Docker/K8s/SSO.

Output the complete enhanced application downloadable project (focus on architectural changes + new features).