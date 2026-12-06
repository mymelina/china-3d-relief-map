# Contributing to China 3D Relief Map

Thank you for your interest in contributing!

## Getting Started

1. Fork the repository and create a feature branch from `main`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the local dev server:
   ```bash
   npm run dev
   ```
4. Verify TypeScript types and production build before opening a pull request:
   ```bash
   npm run typecheck
   npm run build
   ```

## High-Impact Areas for Contributions

- **Shader & Rendering Optimization**: Improving WebGL/GLSL terrain shading, lighting presets, or mobile GPU compatibility (`src/lib/shaders.ts`, `src/lib/world.ts`).
- **Geospatial Data & Accuracy**: Refining river networks, elevation profiles, or adding new regional presets (`scripts/`).
- **Interactive Features**: Enhancing the elevation cross-section tool (`src/components/CrossSectionModal.tsx`), drone flyover camera, or historical timeline (`src/components/HistoryTimeline.tsx`).
- **Internationalization (i18n)**: Adding full English UI labels alongside Chinese geographic and historical annotations.

## Pull Request Guidelines

- Keep PRs focused on a single feature or bug fix.
- Include screenshots or a short screen recording for visual/shader changes.
- Ensure `npm run typecheck` and `npm run build` pass cleanly.
