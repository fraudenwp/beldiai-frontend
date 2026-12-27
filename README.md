# BeldiAI Frontend

Web interface for a municipal complaint and smart-petition system: citizens
file complaints, requests and suggestions, which are classified, prioritised,
routed to the responsible department and turned into formal petitions. Citizens
follow their case with a tracking code, without needing an account.

Next.js (App Router) + TypeScript + MUI, talking to the API in
[beldiai-backend](https://github.com/fraudenwp/beldiai-backend).

## Team

Built at **Etkin.ai** as an internship project.

Led by **Ömer Yahya Diri** ([@fraudenwp](https://github.com/fraudenwp)) — project
direction, architecture, the conventions this codebase follows, task breakdown
and code review.

Interns:

| | |
|---|---|
| **Ozan Anar** | [@ozananr](https://github.com/ozananr) |
| **Harun Yahya Aydın** | [@Harun-Yahya-Aydin](https://github.com/Harun-Yahya-Aydin) |
| **Recep Koca** | [@rcpkca34](https://github.com/rcpkca34) |
| **İbrahim Yılmaz** | [@ibrahimyilmaz24](https://github.com/ibrahimyilmaz24) |

## Getting Started

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. The backend is expected on http://localhost:8000,
see the backend README for bringing that stack up. If it runs somewhere else,
put the address in `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

```bash
pnpm build        # production build
pnpm start        # serve the production build
pnpm lint         # eslint
npx tsc --noEmit  # type check
```

## Pages

Route names are in Turkish, like the interface.

| Route | |
|---|---|
| `/` | Home page with the tracking-code form |
| `/giris`, `/kayit`, `/hesabim` | Sign in, sign up, account |
| `/talep/yeni` | File a new request |
| `/talep/[code]` | Follow a request with its tracking code |
| `/personel/taleplerim` | Staff: requests assigned to them |
| `/yonetici/talepler` | Administrators: all requests |
| `/yonetici/birimler`, `/yonetici/personel` | Administrators: departments and staff |
| `/yonetici/kategoriler`, `/yonetici/tipler` | Administrators: categories and request types |
| `/yonetici/raporlar` | Administrators: reports |

## Project Structure

```
beldiai-frontend/
├── src/
│   ├── app/              # Routes only. A page.tsx is a one-liner.
│   ├── views/            # Page composition: one folder per page, split into sections
│   ├── components/       # Shared components used across pages
│   ├── lib/axios.ts      # API client + the endpoints dictionary
│   ├── schemas/          # zod schemas — the single source of truth for API shapes
│   ├── types/            # Types inferred from the schemas
│   ├── hooks/            # SWR data hooks and react-hook-form setups
│   ├── store/            # zustand stores — client-side UI state only
│   ├── actions/          # Server actions
│   └── theme.ts          # MUI theme: colours, typography, component defaults
└── public/
```

## Conventions

**Route files are one-liners.** A `page.tsx` renders its view and nothing else:

```tsx
import { Homepage } from "src/views/homepage";

export default function Page() {
  return <Homepage />;
}
```

**Pages are assembled from section components.** `src/views/<page>/index.tsx`
composes the page; each section lives in its own file. A section can then be
reordered, reused on another page or dropped without touching the route.
`src/views/homepage/` is the worked example.

**Only sections that hold state are client components.** On the homepage just
the tracking-code form is `"use client"`; the rest render on the server, so
that is all the JavaScript that reaches the browser.

**A Server Component cannot pass `component={Link}` to MUI.** It fails the
build with *"Functions cannot be passed directly to Client Components"*. Use
`src/components/link-button.tsx`, which binds it inside a client module. For a
same-page anchor, MUI's own `href` renders a plain `<a>` and is enough.

**Styling comes from the theme.** Colours, typography and component defaults
live in `src/theme.ts` — no colour literals inside components. Emotion's styles
are collected during SSR by `AppRouterCacheProvider`, so there is no flash of
unstyled content.

**URLs live in one dictionary.** `src/lib/axios.ts` exports `endpoints`; nothing
else writes a URL string:

```tsx
import { api, endpoints } from "src/lib/axios";

const response = await api.get(endpoints.user.get(id));
```

The trailing slash matters: the backend declares collection routes with one and
item routes without, and FastAPI answers a mismatch with a 307 redirect.

**Responses are validated on the way in.** Every API response is parsed with its
zod schema, so a backend change surfaces at the boundary instead of as a
render-time crash deeper in the tree. Types are inferred from the schemas —
never written twice.

**Forms use react-hook-form with `zodResolver`**, reusing the same schema as
the validation source. See `src/hooks/useUserForm.ts`.
