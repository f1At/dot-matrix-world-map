import React, { useRef, useEffect } from 'react';
import { geoEquirectangular, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import topo from 'world-atlas/land-110m.json';

const FINANCIAL_HUBS: [number, number, number][] = [
  [40.7, -74.0, 4], [51.5, -0.1, 4], [22.3, 114.2, 4],
  [35.7, 139.7, 3.5], [1.3, 103.8, 3.5], [31.2, 121.5, 3.5],
  [37.8, -122.4, 3], [48.9, 2.3, 3], [52.5, 13.4, 2.5],
  [55.8, 37.6, 2.5], [-33.9, 151.2, 3], [25.2, 55.3, 3],
  [19.1, 72.9, 2.5], [41.0, 29.0, 2.5], [41.9, 12.5, 2],
];

const MASK_W = 720;
const MASK_H = 360;

let landMask: ImageData | null = null;

function getLandMask(): ImageData {
  if (landMask) return landMask;
  const canvas = document.createElement('canvas');
  canvas.width = MASK_W;
  canvas.height = MASK_H;
  const ctx = canvas.getContext('2d')!;

  const projection = geoEquirectangular()
    .translate([MASK_W / 2, MASK_H / 2])
    .scale(MASK_W / (2 * Math.PI));

  const path = geoPath(projection, ctx);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const land = feature(topo as any, topo.objects.land as any);

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  path(land);
  ctx.fill();

  landMask = ctx.getImageData(0, 0, MASK_W, MASK_H);
  return landMask;
}

function isLand(lat: number, lng: number): boolean {
  const mask = getLandMask();
  const x = Math.floor(((lng + 180) / 360) * MASK_W);
  const y = Math.floor(((90 - lat) / 180) * MASK_H);
  if (x < 0 || x >= MASK_W || y < 0 || y >= MASK_H) return false;
  return mask.data[(y * MASK_W + x) * 4] > 128;
}

interface Props {
  dotColor?: string;
  hubColor?: string;
  hubGlow?: string;
  dotSize?: number;
  step?: number;
  coastStep?: number;
  scale?: number;
  vStretch?: number;
  offsetY?: number;
}

export const DotMatrixWorldMap: React.FC<Props> = ({
  dotColor = 'rgba(28,110,125,0.18)',
  hubColor = 'rgba(145,218,189,0.55)',
  hubGlow = 'rgba(145,218,189,0.22)',
  dotSize = 5,
  step = 3,
  coastStep = 6,
  scale = 1,
  vStretch = 1,
  offsetY = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const project = (lat: number, lng: number): [number, number] => {
      const x = canvas.width / 2 + ((lng + 180) / 360 - 0.5) * canvas.width * scale;
      const y = canvas.height / 2 + ((90 - lat) / 180 - 0.5 + offsetY) * canvas.height * scale * vStretch;
      return [x, y];
    };

    const drawSquircle = (cx: number, cy: number, size: number, cr: number) => {
      ctx.beginPath();
      const x = cx - size / 2;
      const y = cy - size / 2;
      ctx.roundRect(x, y, size, size, cr);
      ctx.fill();
    };

    // Draw land dots — dense interior, sparse coastline
    ctx.fillStyle = dotColor;
    for (let lat = -90; lat < 90; lat += step) {
      for (let lng = -180; lng < 180; lng += step) {
        if (!isLand(lat, lng)) continue;
        const isCoast = !isLand(lat - step, lng) || !isLand(lat + step, lng)
          || !isLand(lat, lng - step) || !isLand(lat, lng + step);

        if (isCoast) {
          if (Math.abs(lat) % coastStep < step && Math.abs(lng) % coastStep < step) {
            const [x, y] = project(lat, lng);
            drawSquircle(x, y, dotSize, dotSize * 0.4);
          }
        } else {
          const [x, y] = project(lat, lng);
          drawSquircle(x, y, dotSize, dotSize * 0.4);
        }
      }
    }

    // Draw hubs
    for (const hub of FINANCIAL_HUBS) {
      const [x, y] = project(hub[0], hub[1]);
      const hubSize = hub[2] * 2;

      const grad = ctx.createRadialGradient(x, y, 0, x, y, hubSize * 2.5);
      grad.addColorStop(0, hubGlow);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, hubSize * 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = hubColor;
      drawSquircle(x, y, hubSize, hubSize * 0.4);
    }

    return () => window.removeEventListener('resize', resize);
  }, [dotColor, hubColor, hubGlow, dotSize, step, coastStep, scale, vStretch, offsetY]);

  return (
    <canvas ref={canvasRef} style={{
      position: 'fixed', top: 0, left: 0,
      pointerEvents: 'none',
      width: '100vw', height: '100vh',
    }} />
  );
};
