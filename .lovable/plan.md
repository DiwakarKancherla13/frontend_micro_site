## Goal

Integrate the public repo `https://github.com/AshwithaFsl/usbank-frontend.git` (a US Bank Mortgage Assistance Platform) into this hub as a scoped sub‑app at `/Mortgage_Assistance`, following the same pattern as `loan-servicing` / `intelligent-pricing-and-risk-orchestration`. Keep its own backend (`http://127.0.0.1:8000`).

## What the source app contains

- React 18 + Vite + Tailwind v3 + react-router-dom v6 (`BrowserRouter`)
- Auth via `localStorage` (`AuthContext` with admin shortcut + evaluator lookup against `/api/evaluator/`)
- 12 pages: `LoginPage`, `BPMPage`, `BPMDetailPage`, `LMSListPage`, `LMSPage`, `MIRListPage`, `MIRPage`, `MSPListPage`, `MSPPage`, `EvaluatorsPage`, `AdminUserPage`, `AdminHomePage`
- 7 components incl. `Layout` + `Sidebar` (fixed sidebar at `w-60`, top bar)
- 10 axios API modules pointing at `http://127.0.0.1:8000`
- Custom Tailwind colors `usb-navy / usb-red / usb-lightblue / usb-gray`, `font-sans: Inter`
- Deps to add: `axios`, `react-hot-toast`, `@fortawesome/fontawesome-svg-core`, `@fortawesome/free-solid-svg-icons`, `@fortawesome/react-fontawesome`

## Plan

1. **Install missing deps** (host already has `react-router-dom`):
   `bun add axios react-hot-toast @fortawesome/fontawesome-svg-core @fortawesome/free-solid-svg-icons @fortawesome/react-fontawesome`

2. **Copy source tree** into `src/apps/Mortgage_Assistance/`:
   - `pages/`, `components/`, `context/`, `api/`, `services/`
   - Skip `App.tsx`, `main.tsx`, `index.css`, `dummy.txt` (we rewrite these)

3. **Create `src/apps/Mortgage_Assistance/App.tsx`** following the project pattern:
   - `BASE = "/Mortgage_Assistance"`
   - No `BrowserRouter` (host owns it). Use `<Routes>` with paths relative to BASE.
   - Wrap in `QueryClientProvider`, `TooltipProvider`, `AuthProvider`, `<Toaster />` from react-hot-toast.
   - Wrap content in `<div data-app="mortgage-assistance">` for scoped styles.
   - Mirror the original route table:
     ```
     /login, /, /evaluators, /bpm, /bpm/:loan_id,
     /lms, /lms/:loan_id, /mir, /mir/:loan_id,
     /msp, /msp/:loan_id, /users
     ```
   - `ProtectedLayout` redirects to `${BASE}/login`. `RootRedirect` → `${BASE}/bpm`.

4. **Rewrite all hardcoded absolute paths** in copied files to be BASE‑aware. Prefer a tiny `lib/basePath.ts` exporting `BASE = "/Mortgage_Assistance"` and import where needed, then mechanical replacements:
   - `navigate('/bpm')` → `navigate('${BASE}/bpm')` (in BPMDetailPage, BPMPage, LMSListPage, LMSPage, MIRListPage, MSPListPage, MSPPage, AdminHomePage, LoginPage)
   - Sidebar `adminItems` / `evaluatorItems` `to:` values → prefix `${BASE}`.
   - LoginPage `navigate('/')` → `navigate(BASE)`.

5. **Create `src/apps/Mortgage_Assistance/styles.css`** with scoped tokens (Tailwind v4 — host uses `oklch` tokens but custom `bg-usb-*` utilities don't exist here). Add scoped utility classes inside `[data-app="mortgage-assistance"]`:

   ```css
   [data-app="mortgage-assistance"] {
     font-family: Inter, ui-sans-serif, system-ui, sans-serif;
   }
   [data-app="mortgage-assistance"] .bg-usb-navy {
     background-color: #002855;
   }
   [data-app="mortgage-assistance"] .bg-usb-red {
     background-color: #cc0000;
   }
   [data-app="mortgage-assistance"] .bg-usb-lightblue {
     background-color: #e8f0f7;
   }
   [data-app="mortgage-assistance"] .bg-usb-gray {
     background-color: #f5f6f8;
   }
   [data-app="mortgage-assistance"] .text-usb-navy {
     color: #002855;
   }
   [data-app="mortgage-assistance"] .text-usb-red {
     color: #cc0000;
   }
   [data-app="mortgage-assistance"] .border-usb-red {
     border-color: #cc0000;
   }
   [data-app="mortgage-assistance"] .border-usb-navy {
     border-color: #002855;
   }
   ```

   Import this from `App.tsx` (`import "./styles.css"`).

6. **Backend stays remote**: keep `src/apps/Mortgage_Assistance/api/api.ts` baseURL pointing at `http://127.0.0.1:8000`. No secrets needed (CORS permitting). No Lovable Cloud changes.

7. **Register route in host `src/App.tsx`**:

   ```tsx
   import MortgageAssistanceApp from "@/apps/Mortgage_Assistance/App";
   <Route path="/Mortgage_Assistance/*" element={wrap(<MortgageAssistanceApp />)} />;
   ```

8. **Add launcher card to `src/data/demos.json`**:

   ```json
   {
     "id": "mortgage-assistance",
     "title": "Mortgage Assistance Platform",
     "category": "Banking",
     "description": "End‑to‑end mortgage servicing console for BPM, LMS, MIR and MSP workflows with role‑based access for admins and evaluators.",
     "demoUrl": "/Mortgage_Assistance",
     "readmeUrl": "#",
     "howItWorks": {
       "summary": "Role-based mortgage workflow console where admins manage evaluators and evaluators progress loan cases through BPM → LMS → MIR → MSP stages.",
       "steps": [
         "User signs in with email (admin shortcut or evaluator lookup).",
         "Sidebar exposes BPM, LMS, MIR, MSP and evaluator management.",
         "Pick a loan from a stage list to open its detail view.",
         "Run AI agent extraction/validation on the loan case.",
         "Promote the case to the next stage in the pipeline."
       ]
     }
   }
   ```

9. **Smoke test**: Confirm `/Mortgage_Assistance` redirects to `/Mortgage_Assistance/login`, login form renders with USB navy theme, and sidebar links route within the scope. Build must pass.

## Out of scope

- Migrating its backend onto Lovable Cloud (user chose to keep its own).
- Any changes to other sub‑apps.
- Deep refactor of source pages — only path/import rewrites + scoped styles.

## Risks / notes

- The remote backend may reject CORS from this origin; if so, calls will fail at runtime but the UI will still render. We'll surface that as a follow‑up if it happens during smoke test.
- React‑router v7 is installed in the host; the source uses v6 APIs but both share `Routes`, `Route`, `Navigate`, `Outlet`, `useNavigate`, `NavLink`, `useLocation` with the same signatures, so no code changes needed.
- The `future` flags on `BrowserRouter` are dropped (host owns the router).
