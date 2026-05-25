# Dot Matrix World Map

A React component that renders a dot-matrix world map using real geographic data (Natural Earth via d3-geo + world-atlas).

Dense interior dots, sparse coastline dots, and highlighted financial hubs.

## Usage

```tsx
import { DotMatrixWorldMap } from './DotMatrixWorldMap';

// Default
<DotMatrixWorldMap />

// Customized
<DotMatrixWorldMap
  dotColor="rgba(28,110,125,0.18)"
  dotSize={5}
  step={3}
  scale={1}
  vStretch={1}
/>
```

### Props

| Prop | Default | Description |
|------|---------|-------------|
| `dotColor` | `rgba(28,110,125,0.18)` | Color of land dots |
| `hubColor` | `rgba(145,218,189,0.55)` | Color of financial hub dots |
| `hubGlow` | `rgba(145,218,189,0.22)` | Glow color around hubs |
| `dotSize` | `5` | Size of land dots in px |
| `step` | `3` | Grid spacing in degrees |
| `coastStep` | `6` | Coastline dot spacing in degrees |
| `scale` | `1` | Map scale (0-1) |
| `vStretch` | `1` | Vertical stretch factor |
| `offsetY` | `0` | Vertical offset (-1 to 1) |

## Dev

```
npm install
npm run dev
```
