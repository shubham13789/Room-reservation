# RRMS

A [Next.js](https://nextjs.org) 16 SPA (Single Page Application) built with React 19, TypeScript 5, and Tailwind CSS v4. Uses static export (`output: "export"`) for fully client-side rendering.

## Getting Started

### Prerequisites

- Node.js 22+
- npm

### Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start development server |
| `npm run build` | Static export to `out/`  |
| `npm run lint`  | Run ESLint               |

## Docker

```bash
docker compose up
```

The active profile is controlled by `COMPOSE_PROFILES` in [.env](.env):

| Value  | Description                              |
| ------ | ---------------------------------------- |
| `dev`  | Dev server with hot reload (default)     |
| `prod` | Static build served with nginx           |

The app will be available at [http://localhost:3000](http://localhost:3000).

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **UI**: React 19 with React Compiler enabled
- **Styling**: Tailwind CSS v4
- **Fonts**: Geist Sans & Geist Mono via `next/font`
