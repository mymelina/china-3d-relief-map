# china-3d-relief-map · 3D Topographic Relief Map of China

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-black?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-22c55e)](https://mymelina.github.io/china-3d-relief-map/)

[English](#english) · [简体中文](#简体中文)

---

## English

An open-source, interactive **3D topographic relief map of China** rendered in real time with **Three.js**, **custom GLSL shaders**, and **React 19**. It decodes 16-bit encoded DEM elevation data in the browser and combines 8 visual rendering styles (including Night Lights and Ink Art), interactive elevation cross-sections, cinematic drone flyover tours, geographic dividing lines, and province/prefecture elevation histograms.

### Live Demo & Resolution Note

> **[Launch Interactive 3D Map](https://mymelina.github.io/china-3d-relief-map/)**  
> *(Requires a modern browser with WebGL2 enabled. Supports automatic **English / 中文** UI switching.)*
>
> **Resolution Disclaimer**: Due to GitHub's 100 MB per-file limit and browser streaming performance, the live web preview uses a **6144×4992 (~30.7 Mpx, ~37.5 MB)** lossless 16-bit DEM resampled in elevation space from the master grid. It **does not** reach the full **14080×11440 (161 Mpx / 1.61 亿像素, 173 MB)** ultra-HD fidelity of the local build. To experience the full 161 Mpx resolution locally, run `scripts/fetch_dem_z10.mjs`.

https://github.com/user-attachments/assets/4ba6e439-48d1-4d15-a116-94b7f4f4279e

### Screenshots

| | |
| :---: | :---: |
| ![China 3D Relief Overview](./docs/screenshots/preview-01.jpg) | ![China 3D Relief View 2](./docs/screenshots/preview-02.jpg) |
| ![China 3D Relief View 3](./docs/screenshots/preview-03.jpg) | ![China 3D Relief View 4](./docs/screenshots/preview-04.jpg) |

### Key Features

- **Real-Time 3D DEM Relief Rendering**: Decodes 16-bit elevation heightmaps (`(R * 256 + G) / 2 - 8000` m) directly in the browser with custom GLSL shaders for hypsometric tinting, hillshading, slope shading, and atmospheric depth (`src/lib/shaders.ts`, `src/lib/world.ts`).
- **8 Visual Rendering Styles**: Switch seamlessly between Terrain, Admin, Contour, Obsidian, Satellite, Ink Art (`千里江山`), Cyber, and Night Lights.
- **Elevation Cross-Section Profiler**: Slice terrain along preset transects or any two custom points on the 3D map to inspect real-time elevation profiles (`src/components/CrossSectionModal.tsx`).
- **Drone Flyover & Province Inspector**: Cinematic flyover tours, province/prefecture selection with elevation histograms (`src/components/InfoPanel.tsx`), and major geographic dividing lines.
- **Bilingual UI (English / 中文)**: Automatically detects browser language and provides a one-click `EN / 中文` switcher in the top bar (`src/lib/i18n.tsx`).
- **Reproducible DEM Data Pipeline**: Includes Node.js scripts (`scripts/`) for fetching DEM tiles and building GeoJSON datasets.

### Architecture Overview

```text
src/
├── assets/               # 16-bit PNG elevation heightmap & night-lights texture
├── components/           # ControlDock, CrossSectionModal, DroneOverlay, FeatureCard, InfoPanel, Overview, TopBar
├── data/                 # Province/prefecture GeoJSON, geographic metadata, river/lake labels
└── lib/
    ├── terrainData.ts    # Strip-based 16-bit heightmap decoder, ocean flood-fill, province stats
    ├── shaders.ts        # Custom GLSL vertex/fragment terrain, water, and night-lights shaders
    ├── world.ts          # Three.js scene, camera, raycasting, drone mode, and layer orchestration
    └── i18n.tsx          # English / Simplified Chinese UI localization context
scripts/                  # DEM tile fetcher and geospatial build scripts
```

### Local Development

```bash
git clone https://github.com/mymelina/china-3d-relief-map.git
cd china-3d-relief-map
npm install
npm run dev
```

#### Build Commands

```bash
# Type check
npm run typecheck

# Standard web build (for static hosting / GitHub Pages)
npm run build

# Optional standalone single-file HTML build
npm run build:singlefile
```

### Data Attribution & Disclaimer

- Elevation data is derived from publicly available global DEM tiles (SRTM / GEBCO / Terrarium elevation tiles).
- Administrative and hydrographic layers are compiled for **educational, cartographic, and technical visualization purposes only** and do not represent official surveying or boundary determinations.

### License

Released under the [MIT License](./LICENSE). Contributions are welcome—see [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## 简体中文

基于 **Three.js + 自定义 GLSL Shader + React 19 + TypeScript** 构建的开源**中国三维交互式立体地势图**。项目在浏览器端实时解码 16-bit 高程数据，结合 8 种渲染风格（含夜间灯火、千里江山、卫星、等高线等）、实时高程剖面分析、电影级无人机航线巡游、地理分界线叠加与省/市级海拔分布统计，提供流畅的 3D 地理可视化体验。

### 在线体验与精度声明

- **[点击直接打开在线 3D 地图（GitHub Pages）](https://mymelina.github.io/china-3d-relief-map/)**（需要支持 WebGL2 的现代浏览器，支持一键切换 **中文 / English** 界面）
- **精度说明**：受限于 GitHub 单文件 100 MB 上限及网页加载速度，**在线预览版采用由原图 16-bit 高程空间重采样生成的 `6144×4992`（约 3,070 万像素，37.5 MB）高清 DEM**，**无法达到原版 `14080×11440`（1.61 亿像素，173 MB）的极致精度**。如需体验完整 1.61 亿像素精度，请克隆仓库并在本地运行 `scripts/fetch_dem_z10.mjs` 构建。

### 核心特性

- **实时 3D 地形渲染**：浏览器端逐条带解码 16-bit PNG 高程图，通过自定义 GLSL 着色器实现 8 种风格设色、山体阴影与夜间城市灯光。
- **地形剖面分析**：支持预设阶梯剖面或在地图上任意两点画线，实时生成海拔起伏剖面图。
- **省区信息与无人机巡游**：支持点击省/地级行政区查看海拔分布直方图、极值点与地貌特征，并支持无人机航线巡游与四大地理分界线叠加。
- **中英双语界面**：自动根据浏览器语言适配，并支持顶栏一键切换 `EN / 中文`。
- **完整数据处理脚本**：`scripts/` 目录开源了 DEM 瓦片拉取与地理数据构建脚本，支持本地自行构建更高分辨率版本。

### 本地运行

```bash
git clone https://github.com/mymelina/china-3d-relief-map.git
cd china-3d-relief-map
npm install
npm run dev
```

### 开源协议与说明

- 本项目采用 [MIT License](./LICENSE) 开源，欢迎提交 Issue 与 Pull Request。
- 地理高程与边界图层仅用于**技术演示、地理科普与可视化研究**，不作为官方测绘或标准地图依据。
