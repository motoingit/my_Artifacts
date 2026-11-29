# My Visuals

My Visuals is a lightweight learning platform for interactive computer science visualizations and practical utilities. It is built with React, Vite, Tailwind CSS, and React Router and deployed to GitHub Pages.

## Current inventory

| Subject / collection | Practical | Direct route | Component |
| --- | --- | --- | --- |
| Data Structures & Algorithms · Trees | AVL Tree Rotations | `/visualizations/avl` | `src/public/dsa/AvlTreePractical.jsx` |
| Computer Networks · Network fundamentals | IPv4 Subnetting | `/visualizations/subnetting` | `src/public/cn/SubnettingPractical.jsx` |
| Utilities · Calendar Utilities | Printable Calendar | `/calendar` | `src/public/calendar/CalendarPage.jsx` |

The AVL walkthrough includes four insertion cases (LL, RR, LR, RL), phase explanations, animated tree transitions, play/pause, reset, previous/next, a step slider, and arrow-key stepping. The subnetting explorer includes CIDR prefix and subnet sliders, address and mask bits, selectable subnet blocks, network/host/broadcast ranges, and usable host counts.

## Local development

Requires Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Vite prints the local development URL. To create and inspect a production build:

```sh
npm run build
npm run preview
```

The build emits `dist/404.html` as a copy of the app entry so GitHub Pages can load client-side URLs on direct navigation and refresh.

## Add a subject

Add a subject record to `src/data/catalog.js` in `subjects`. Set its stable `id`, title, short label, icon, tone, description, and `groups`. Each group names a category and lists practical IDs. The subject route, Artifacts overview, and collapsible sidebar are generated from this data.

## Add a visualization

1. Create a React component under `src/public/<subject>/`.
2. Register it by practical ID in `src/public/index.js`.
3. Add a record to `practicals` in `src/data/catalog.js` with a unique `id`, `title`, `subject`, `category`, description, search `keywords`, and route `path`, and add the ID to the relevant subject group's `items`.

`VisualizationPage` resolves and renders the registered component directly for `/visualizations/:visualizationId` routes.

## Add a category

Add a `{ name, items }` entry under the matching subject's `groups` in `src/data/catalog.js`. The sidebar and subject overview will display the category automatically.

## Deployment

The Vite base path is configured in `.env` (`BASE_DIR="/my_Artifacts"`) and loaded in `vite.config.js` with automatic `GITHUB_REPOSITORY` detection in CI and a `/my_Artifacts` fallback. The workflow at `.github/workflows/deploy.yml` builds and deploys `dist` to GitHub Pages on pushes to `main` and on manual dispatch. In the repository settings, set Pages' build and deployment source to **GitHub Actions**.

## Notes

Calendar Utilities is implemented under `src/public/calendar/`: reusable React components live in `components/`, calendar date helpers in `utils/`, PDF generation in `services/calendarPdf.js`, and scalable labels, defaults, A4 dimensions, and theme tokens in `data/calendarConfig.json`. The **Download PDF** button generates a PDF locally in the browser and downloads it directly; it does not open the browser print dialog or send data to a server. It supports a selected month, a 12-page full year, and a one-page year overview in portrait or landscape. Options include Sunday/Monday starts, themes, weekend and today highlighting, grid/footer, optional notes, and type scale. The live preview and generated PDF use the same calendar date-grid utility.
