# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

RRMS is a Next.js 16 application built with React 19, TypeScript 5, and Tailwind CSS v4. The project uses the App Router with React Server Components by default and has the React Compiler enabled.

## Commands

- `npm run dev` — Start dev server (localhost:3000)
- `npm run build` — Production build
- `npm start` — Start production server
- `npm run lint` — Run ESLint (flat config, ESLint 9)

## Architecture

- **App Router**: Routes live in `src/app/` using Next.js file-based routing
- **Path alias**: `@/*` maps to `./src/*`
- **Styling**: Tailwind CSS v4 with `@import "tailwindcss"` syntax; CSS variables for theming defined in `src/app/globals.css`
- **Fonts**: Geist Sans and Geist Mono loaded via `next/font/google` in root layout
- **React Compiler**: Enabled in `next.config.ts` (`reactCompiler: true`)
- **Dark mode**: Uses `prefers-color-scheme` media query with CSS variables

## API

- **Backend Base URL:** `https://rr.test.deploy.nl/v1`
- **Auth:** JWT Bearer tokens with optional 2FA and Google SSO
- **Full API spec:** See [.claude/api-spec.md](.claude/api-spec.md) for all endpoints, request/response schemas, and WebSocket events

## Key Config

- `next.config.ts` — Next.js config with React Compiler enabled
- `tsconfig.json` — Strict mode, ES2017 target, bundler resolution
- `eslint.config.mjs` — Flat config extending `next/core-web-vitals` and `next/typescript`
