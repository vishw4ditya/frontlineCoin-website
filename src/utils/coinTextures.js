import * as THREE from 'three';
import { METAL_FINISHES } from '../data/coinStudioConfig';

function drawPolygon(ctx, points) {
  if (!points.length) return;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.closePath();
}

function drawStarPath(ctx, cx, cy, spikes, outerR, innerR, startAngle = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = startAngle + (i * Math.PI) / spikes;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function fillReliefGradient(ctx, cx, cy, r, c0 = 255, c1 = 195, c2 = 110) {
  const grad = ctx.createRadialGradient(cx - r * 0.15, cy - r * 0.2, r * 0.05, cx, cy, r);
  grad.addColorStop(0, `rgb(${c0},${c0},${c0})`);
  grad.addColorStop(0.55, `rgb(${c1},${c1},${c1})`);
  grad.addColorStop(1, `rgb(${c2},${c2},${c2})`);
  ctx.fillStyle = grad;
  ctx.fill();
}

function drawEmblemHeightmap(ctx, motif, cx, cy, radius, centerTag, customPaths, centerOverlay = false) {
  ctx.save();
  ctx.translate(cx, cy);

  if (customPaths && customPaths.length > 0 && motif !== 'monogram') {
    const scale = radius / 100;
    ctx.scale(scale, scale);
    const levelMap = { 1: 115, 2: 155, 3: 195, 4: 230, 5: 255 };
    for (const p of customPaths) {
      try {
        const path = new Path2D(p.d);
        const val = levelMap[p.level] ?? 200;
        const closed = /z\s*$/i.test(p.d.trim());
        const shouldFill = p.fill !== false && closed;
        const sw = p.strokeWidth && p.strokeWidth > 0 ? p.strokeWidth : closed ? 0 : 8;
        if (shouldFill) {
          const g = ctx.createRadialGradient(-15, -20, 5, 0, 0, 95);
          g.addColorStop(0, `rgb(${Math.min(255, val + 25)},${Math.min(255, val + 25)},${Math.min(255, val + 25)})`);
          g.addColorStop(1, `rgb(${Math.max(70, val - 45)},${Math.max(70, val - 45)},${Math.max(70, val - 45)})`);
          ctx.fillStyle = g;
          ctx.fill(path);
        }
        if (sw > 0) {
          ctx.lineWidth = sw;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.strokeStyle = `rgb(${val},${val},${val})`;
          ctx.stroke(path);
        }
      } catch {
        // skip invalid path
      }
    }
    ctx.restore();
    return;
  }

  const r = radius;
  switch (motif) {
    case 'eagle': {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        for (let i = 0; i < 6; i++) {
          const rot = -0.58 + i * 0.2;
          const len = r * (0.98 - i * 0.08);
          ctx.save();
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.moveTo(r * 0.1, -r * 0.05);
          ctx.quadraticCurveTo(len * 0.55, -r * 0.22, len, -r * 0.04);
          ctx.quadraticCurveTo(len * 0.58, r * 0.09, r * 0.1, r * 0.06);
          ctx.closePath();
          const v = 240 - i * 14;
          const g = ctx.createLinearGradient(0, -r * 0.15, len, r * 0.05);
          g.addColorStop(0, `rgb(${v},${v},${v})`);
          g.addColorStop(0.7, `rgb(${v - 45},${v - 45},${v - 45})`);
          g.addColorStop(1, 'rgb(130,130,130)');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.strokeStyle = 'rgb(75,75,75)';
          ctx.lineWidth = r * 0.02;
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }
      for (let t = -2; t <= 2; t++) {
        ctx.save();
        ctx.rotate(t * 0.14);
        ctx.beginPath();
        ctx.moveTo(-r * 0.08, r * 0.22);
        ctx.lineTo(0, r * 0.78);
        ctx.lineTo(r * 0.08, r * 0.22);
        ctx.closePath();
        ctx.fillStyle = 'rgb(205,205,205)';
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.ellipse(0, r * 0.06, r * 0.24, r * 0.34, 0, 0, Math.PI * 2);
      fillReliefGradient(ctx, 0, r * 0.05, r * 0.34, 255, 220, 140);
      ctx.beginPath();
      ctx.arc(-r * 0.02, -r * 0.36, r * 0.17, 0, Math.PI * 2);
      fillReliefGradient(ctx, -r * 0.04, -r * 0.38, r * 0.18, 255, 235, 165);
      ctx.beginPath();
      ctx.moveTo(r * 0.08, -r * 0.42);
      ctx.quadraticCurveTo(r * 0.28, -r * 0.4, r * 0.25, -r * 0.24);
      ctx.lineTo(r * 0.08, -r * 0.3);
      ctx.closePath();
      ctx.fillStyle = 'rgb(245,245,245)';
      ctx.fill();
      break;
    }
    case 'shield-crest':
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.76);
      ctx.quadraticCurveTo(r * 0.36, -r * 0.62, r * 0.68, -r * 0.66);
      ctx.quadraticCurveTo(r * 0.74, 0.08 * r, 0, r * 0.84);
      ctx.quadraticCurveTo(-r * 0.74, 0.08 * r, -r * 0.68, -r * 0.66);
      ctx.quadraticCurveTo(-r * 0.36, -r * 0.62, 0, -r * 0.76);
      ctx.closePath();
      fillReliefGradient(ctx, 0, 0, r * 0.85, 250, 200, 115);
      ctx.lineWidth = r * 0.09;
      ctx.strokeStyle = 'rgb(255,255,255)';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.62);
      ctx.lineTo(0, r * 0.7);
      ctx.lineWidth = r * 0.05;
      ctx.strokeStyle = 'rgb(240,240,240)';
      ctx.stroke();
      drawStarPath(ctx, 0, -r * 0.04, 5, r * 0.32, r * 0.14);
      fillReliefGradient(ctx, 0, -r * 0.04, r * 0.32, 255, 235, 175);
      break;
    case 'wolf':
      drawPolygon(ctx, [
        [0, -r * 0.25], [r * 0.24, -r * 0.56], [r * 0.44, -r * 0.82], [r * 0.5, -r * 0.34],
        [r * 0.7, -r * 0.05], [r * 0.56, r * 0.35], [r * 0.24, r * 0.66], [0, r * 0.82],
        [-r * 0.24, r * 0.66], [-r * 0.56, r * 0.35], [-r * 0.7, -r * 0.05], [-r * 0.5, -r * 0.34],
        [-r * 0.44, -r * 0.82], [-r * 0.24, -r * 0.56],
      ]);
      fillReliefGradient(ctx, 0, 0, r * 0.84, 245, 195, 115);
      drawPolygon(ctx, [[0, -r * 0.26], [r * 0.22, r * 0.18], [0, r * 0.76], [-r * 0.22, r * 0.18]]);
      fillReliefGradient(ctx, 0, r * 0.2, r * 0.55, 255, 235, 175);
      for (const s of [-1, 1]) {
        drawPolygon(ctx, [[s * r * 0.14, -r * 0.08], [s * r * 0.38, -r * 0.18], [s * r * 0.3, -r * 0.02]]);
        ctx.fillStyle = 'rgb(60,60,60)';
        ctx.fill();
      }
      drawPolygon(ctx, [[-r * 0.1, r * 0.44], [r * 0.1, r * 0.44], [0, r * 0.6]]);
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.fill();
      break;
    case 'lion':
      ctx.beginPath();
      for (let i = 0; i < 36; i++) {
        const rad = i % 2 === 0 ? r * 0.86 : r * 0.6;
        const ang = (i * Math.PI) / 18;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      fillReliefGradient(ctx, 0, 0, r * 0.86, 235, 180, 105);
      ctx.beginPath();
      ctx.arc(0, r * 0.04, r * 0.46, 0, Math.PI * 2);
      fillReliefGradient(ctx, 0, -r * 0.04, r * 0.48, 255, 225, 150);
      drawPolygon(ctx, [[-r * 0.28, -r * 0.14], [r * 0.28, -r * 0.14], [r * 0.12, r * 0.24], [-r * 0.12, r * 0.24]]);
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.fill();
      break;
    case 'spartan':
      ctx.beginPath();
      ctx.arc(0, -r * 0.14, r * 0.72, -Math.PI * 0.92, -Math.PI * 0.08);
      ctx.arc(0, -r * 0.14, r * 0.48, -Math.PI * 0.08, -Math.PI * 0.92, true);
      ctx.closePath();
      fillReliefGradient(ctx, 0, -r * 0.35, r * 0.75, 255, 210, 130);
      drawPolygon(ctx, [
        [0, -r * 0.56], [r * 0.46, -r * 0.28], [r * 0.44, r * 0.58], [r * 0.14, r * 0.74],
        [r * 0.1, r * 0.26], [0, r * 0.16], [-r * 0.1, r * 0.26], [-r * 0.14, r * 0.74],
        [-r * 0.44, r * 0.58], [-r * 0.46, -r * 0.28],
      ]);
      fillReliefGradient(ctx, 0, 0, r * 0.7, 255, 220, 145);
      drawPolygon(ctx, [
        [-r * 0.32, -r * 0.12], [r * 0.32, -r * 0.12], [r * 0.26, -r * 0.01], [r * 0.06, -r * 0.01],
        [r * 0.06, r * 0.48], [-r * 0.06, r * 0.48], [-r * 0.06, -r * 0.01], [-r * 0.26, -r * 0.01],
      ]);
      ctx.fillStyle = 'rgb(55,55,55)';
      ctx.fill();
      break;
    case 'skull':
      ctx.beginPath();
      ctx.arc(0, -r * 0.14, r * 0.54, Math.PI * 0.9, Math.PI * 2.1);
      ctx.lineTo(r * 0.34, r * 0.36);
      ctx.lineTo(r * 0.26, r * 0.74);
      ctx.lineTo(-r * 0.26, r * 0.74);
      ctx.lineTo(-r * 0.34, r * 0.36);
      ctx.closePath();
      fillReliefGradient(ctx, 0, -r * 0.16, r * 0.65, 255, 220, 140);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(s * r * 0.21, -r * 0.06, r * 0.14, r * 0.13, s * -0.18, 0, Math.PI * 2);
        ctx.fillStyle = 'rgb(50,50,50)';
        ctx.fill();
      }
      drawPolygon(ctx, [[0, r * 0.08], [r * 0.09, r * 0.3], [-r * 0.09, r * 0.3]]);
      ctx.fillStyle = 'rgb(55,55,55)';
      ctx.fill();
      for (let t = -2; t <= 2; t++) {
        ctx.fillStyle = 'rgb(245,245,245)';
        ctx.fillRect(t * r * 0.09 - r * 0.03, r * 0.48, r * 0.06, r * 0.2);
      }
      break;
    case 'heart':
      ctx.beginPath();
      ctx.moveTo(0, r * 0.72);
      ctx.bezierCurveTo(-r * 0.88, r * 0.2, -r * 0.85, -r * 0.68, 0, -r * 0.26);
      ctx.bezierCurveTo(r * 0.85, -r * 0.68, r * 0.88, r * 0.2, 0, r * 0.72);
      ctx.closePath();
      fillReliefGradient(ctx, -r * 0.14, -r * 0.18, r * 0.82, 255, 220, 130);
      ctx.lineWidth = r * 0.07;
      ctx.strokeStyle = 'rgb(255,255,255)';
      ctx.stroke();
      break;
    case 'star': {
      const outer = r * 0.86;
      const inner = r * 0.36;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        const al = a - Math.PI / 5;
        const ar = a + Math.PI / 5;
        const x1 = Math.cos(a) * outer;
        const y1 = Math.sin(a) * outer;
        drawPolygon(ctx, [[0, 0], [Math.cos(al) * inner, Math.sin(al) * inner], [x1, y1]]);
        ctx.fillStyle = 'rgb(252,252,252)';
        ctx.fill();
        drawPolygon(ctx, [[0, 0], [x1, y1], [Math.cos(ar) * inner, Math.sin(ar) * inner]]);
        ctx.fillStyle = 'rgb(175,175,175)';
        ctx.fill();
      }
      drawStarPath(ctx, 0, 0, 5, outer, inner);
      ctx.lineWidth = r * 0.035;
      ctx.strokeStyle = 'rgb(255,255,255)';
      ctx.stroke();
      break;
    }
    case 'star-badge':
      drawStarPath(ctx, 0, 0, 7, r * 0.8, r * 0.42);
      fillReliefGradient(ctx, 0, 0, r * 0.8, 255, 215, 135);
      ctx.lineWidth = r * 0.04;
      ctx.strokeStyle = 'rgb(255,255,255)';
      ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / 7;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * r * 0.8, Math.sin(ang) * r * 0.8, r * 0.08, 0, Math.PI * 2);
        fillReliefGradient(ctx, Math.cos(ang) * r * 0.8, Math.sin(ang) * r * 0.8, r * 0.09, 255, 230, 160);
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      fillReliefGradient(ctx, 0, 0, r * 0.34, 255, 235, 180);
      break;
    case 'anchor':
      ctx.strokeStyle = 'rgb(245,245,245)';
      ctx.lineCap = 'round';
      ctx.lineWidth = r * 0.13;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.56);
      ctx.lineTo(0, r * 0.68);
      ctx.stroke();
      ctx.lineWidth = r * 0.1;
      ctx.beginPath();
      ctx.moveTo(-r * 0.36, -r * 0.32);
      ctx.lineTo(r * 0.36, -r * 0.32);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.66, r * 0.14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = r * 0.14;
      ctx.beginPath();
      ctx.arc(0, r * 0.12, r * 0.58, Math.PI * 0.16, Math.PI * 0.84);
      ctx.stroke();
      for (const s of [-1, 1]) {
        drawPolygon(ctx, [[s * r * 0.52, r * 0.38], [s * r * 0.72, r * 0.14], [s * r * 0.64, r * 0.46]]);
        ctx.fillStyle = 'rgb(255,255,255)';
        ctx.fill();
      }
      break;
    case 'phoenix':
    case 'dragon':
      for (let i = 0; i < 7; i++) {
        const rot = (i - 3) * 0.28;
        ctx.save();
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(0, r * 0.45);
        ctx.quadraticCurveTo(r * 0.25, -r * 0.15, 0, -r * 0.82 + Math.abs(i - 3) * r * 0.08);
        ctx.quadraticCurveTo(-r * 0.25, -r * 0.15, 0, r * 0.45);
        ctx.closePath();
        const v = 250 - Math.abs(i - 3) * 20;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fill();
        ctx.strokeStyle = 'rgb(90,90,90)';
        ctx.lineWidth = r * 0.02;
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, r * 0.06, r * 0.26, 0, Math.PI * 2);
      fillReliefGradient(ctx, 0, r * 0.06, r * 0.26, 255, 235, 165);
      break;
    case 'mountain':
      drawPolygon(ctx, [[-r * 0.82, r * 0.52], [-r * 0.32, -r * 0.36], [r * 0.02, r * 0.14], [r * 0.38, -r * 0.52], [r * 0.82, r * 0.52]]);
      fillReliefGradient(ctx, 0, 0, r * 0.8, 220, 180, 115);
      drawPolygon(ctx, [[-r * 0.52, r * 0.56], [0, -r * 0.72], [r * 0.52, r * 0.56]]);
      fillReliefGradient(ctx, -r * 0.08, -r * 0.2, r * 0.6, 255, 230, 155);
      break;
    case 'sword-wings':
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(s, 1);
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.moveTo(r * 0.1, -r * 0.1 + i * r * 0.09);
          ctx.quadraticCurveTo(r * 0.55, -r * 0.45 + i * r * 0.14, r * (0.9 - i * 0.1), -r * 0.24 + i * r * 0.16);
          ctx.lineTo(r * 0.1, r * 0.05 + i * r * 0.08);
          ctx.closePath();
          const v = 245 - i * 15;
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fill();
        }
        ctx.restore();
      }
      drawPolygon(ctx, [[0, -r * 0.84], [r * 0.1, -r * 0.62], [r * 0.08, r * 0.35], [-r * 0.08, r * 0.35], [-r * 0.1, -r * 0.62]]);
      fillReliefGradient(ctx, -r * 0.03, -r * 0.2, r * 0.6, 255, 240, 190);
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.fillRect(-r * 0.32, r * 0.3, r * 0.64, r * 0.1);
      ctx.fillRect(-r * 0.06, r * 0.4, r * 0.12, r * 0.26);
      ctx.beginPath();
      ctx.arc(0, r * 0.7, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'flag-line':
      ctx.beginPath();
      ctx.roundRect(-r * 0.72, -r * 0.48, r * 1.44, r * 0.96, r * 0.12);
      fillReliefGradient(ctx, 0, 0, r * 0.8, 235, 195, 130);
      ctx.lineWidth = r * 0.06;
      ctx.strokeStyle = 'rgb(255,255,255)';
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i === 2 ? 'rgb(255,255,255)' : 'rgb(185,185,185)';
        ctx.fillRect(-r * 0.64, -r * 0.34 + i * r * 0.15, r * 1.28, r * 0.09);
      }
      ctx.fillStyle = 'rgb(215,215,215)';
      ctx.fillRect(-r * 0.64, -r * 0.38, r * 0.56, r * 0.44);
      drawStarPath(ctx, -r * 0.36, -r * 0.16, 5, r * 0.14, r * 0.06);
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.fill();
      break;
    case 'crown':
      drawPolygon(ctx, [
        [-r * 0.62, r * 0.38], [-r * 0.72, -r * 0.36], [-r * 0.34, r * 0.02],
        [0, -r * 0.58], [r * 0.34, r * 0.02], [r * 0.72, -r * 0.36], [r * 0.62, r * 0.38],
      ]);
      fillReliefGradient(ctx, 0, -r * 0.1, r * 0.72, 255, 220, 145);
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.fillRect(-r * 0.64, r * 0.38, r * 1.28, r * 0.18);
      for (const x of [-r * 0.72, 0, r * 0.72]) {
        const y = x === 0 ? -r * 0.62 : -r * 0.4;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case 'compass':
      drawStarPath(ctx, 0, 0, 4, r * 0.84, r * 0.18);
      fillReliefGradient(ctx, 0, 0, r * 0.84, 255, 225, 150);
      drawStarPath(ctx, 0, 0, 4, r * 0.55, r * 0.14, -Math.PI / 4);
      fillReliefGradient(ctx, 0, 0, r * 0.55, 235, 195, 130);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.fill();
      break;
    case 'cross': {
      const a = r * 0.28;
      const b = r * 0.78;
      drawPolygon(ctx, [
        [-a * 0.7, -b], [a * 0.7, -b], [a * 0.48, -a * 0.48], [b, -a * 0.7], [b, a * 0.7],
        [a * 0.48, a * 0.48], [a * 0.7, b], [-a * 0.7, b], [-a * 0.48, a * 0.48],
        [-b, a * 0.7], [-b, -a * 0.7], [-a * 0.48, -a * 0.48],
      ]);
      fillReliefGradient(ctx, 0, 0, b, 255, 215, 135);
      ctx.lineWidth = r * 0.04;
      ctx.strokeStyle = 'rgb(255,255,255)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.19, 0, Math.PI * 2);
      fillReliefGradient(ctx, 0, 0, r * 0.19, 255, 235, 175);
      break;
    }
    case 'scales':
      ctx.strokeStyle = 'rgb(245,245,245)';
      ctx.lineCap = 'round';
      ctx.lineWidth = r * 0.08;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.68);
      ctx.lineTo(0, r * 0.68);
      ctx.moveTo(-r * 0.38, r * 0.68);
      ctx.lineTo(r * 0.38, r * 0.68);
      ctx.moveTo(-r * 0.66, -r * 0.36);
      ctx.lineTo(r * 0.66, -r * 0.36);
      ctx.stroke();
      for (const s of [-1, 1]) {
        const px = s * r * 0.62;
        ctx.lineWidth = r * 0.035;
        ctx.beginPath();
        ctx.moveTo(px, -r * 0.36);
        ctx.lineTo(px - r * 0.18, r * 0.12);
        ctx.moveTo(px, -r * 0.36);
        ctx.lineTo(px + r * 0.18, r * 0.12);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, r * 0.12, r * 0.22, 0, Math.PI);
        ctx.closePath();
        fillReliefGradient(ctx, px, r * 0.18, r * 0.24, 255, 215, 140);
      }
      break;
    case 'fire-axe':
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.rotate(s * 0.62);
        ctx.fillStyle = 'rgb(230,230,230)';
        ctx.fillRect(-r * 0.045, -r * 0.72, r * 0.09, r * 1.44);
        drawPolygon(ctx, [[0, -r * 0.68], [s * r * 0.42, -r * 0.82], [s * r * 0.45, -r * 0.36], [0, -r * 0.48]]);
        fillReliefGradient(ctx, s * r * 0.2, -r * 0.58, r * 0.4, 255, 225, 150);
        ctx.restore();
      }
      break;
    case 'moon-crescent':
      ctx.save();
      ctx.beginPath();
      ctx.arc(-r * 0.05, 0, r * 0.74, 0, Math.PI * 2);
      fillReliefGradient(ctx, -r * 0.25, -r * 0.15, r * 0.8, 255, 225, 145);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(r * 0.26, -r * 0.08, r * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      drawStarPath(ctx, r * 0.36, -r * 0.14, 5, r * 0.26, r * 0.11);
      fillReliefGradient(ctx, r * 0.36, -r * 0.14, r * 0.26, 255, 235, 170);
      ctx.restore();
      break;
    case 'sunburst':
      ctx.beginPath();
      for (let i = 0; i < 32; i++) {
        const rad = i % 2 === 0 ? r * 0.86 : r * 0.48;
        const ang = (i * Math.PI) / 16;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      fillReliefGradient(ctx, 0, 0, r * 0.86, 255, 210, 125);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      fillReliefGradient(ctx, 0, 0, r * 0.42, 255, 240, 185);
      break;
    case 'diamond':
      drawPolygon(ctx, [[-r * 0.52, -r * 0.48], [r * 0.52, -r * 0.48], [r * 0.84, -r * 0.1], [0, r * 0.78], [-r * 0.84, -r * 0.1]]);
      fillReliefGradient(ctx, 0, -r * 0.1, r * 0.84, 255, 225, 150);
      ctx.strokeStyle = 'rgb(95,95,95)';
      ctx.lineWidth = r * 0.03;
      ctx.beginPath();
      ctx.moveTo(-r * 0.84, -r * 0.1);
      ctx.lineTo(r * 0.84, -r * 0.1);
      ctx.moveTo(-r * 0.52, -r * 0.48);
      ctx.lineTo(-r * 0.3, -r * 0.1);
      ctx.lineTo(0, r * 0.78);
      ctx.moveTo(r * 0.52, -r * 0.48);
      ctx.lineTo(r * 0.3, -r * 0.1);
      ctx.lineTo(0, r * 0.78);
      ctx.moveTo(-r * 0.3, -r * 0.1);
      ctx.lineTo(0, -r * 0.48);
      ctx.lineTo(r * 0.3, -r * 0.1);
      ctx.stroke();
      break;
    case 'rose':
      for (let t = 0; t < 3; t++) {
        const ringR = r * (0.72 - t * 0.18);
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI * 2) / 6 + t * 0.45;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * ringR * 0.42, Math.sin(ang) * ringR * 0.42, ringR * 0.52, 0, Math.PI * 2);
          const v = 195 + t * 24;
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fill();
          ctx.strokeStyle = 'rgb(90,90,90)';
          ctx.lineWidth = r * 0.02;
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      fillReliefGradient(ctx, 0, 0, r * 0.2, 255, 235, 175);
      break;
    case 'lightning':
      drawPolygon(ctx, [[r * 0.18, -r * 0.84], [-r * 0.42, r * 0.04], [-r * 0.02, r * 0.04], [-r * 0.22, r * 0.84], [r * 0.44, -r * 0.1], [r * 0.04, -r * 0.1]]);
      fillReliefGradient(ctx, 0, 0, r * 0.85, 255, 230, 155);
      ctx.lineWidth = r * 0.04;
      ctx.strokeStyle = 'rgb(255,255,255)';
      ctx.stroke();
      break;
    case 'trident':
      ctx.strokeStyle = 'rgb(245,245,245)';
      ctx.lineCap = 'round';
      ctx.lineWidth = r * 0.1;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.78);
      ctx.lineTo(0, r * 0.78);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r * 0.44, -r * 0.58);
      ctx.quadraticCurveTo(-r * 0.44, r * 0.04, 0, r * 0.04);
      ctx.quadraticCurveTo(r * 0.44, r * 0.04, r * 0.44, -r * 0.58);
      ctx.stroke();
      for (const tx of [-r * 0.44, 0, r * 0.44]) {
        const ty = tx === 0 ? -r * 0.84 : -r * 0.66;
        drawPolygon(ctx, [[tx, ty], [tx - r * 0.09, ty + r * 0.22], [tx + r * 0.09, ty + r * 0.22]]);
        ctx.fillStyle = 'rgb(255,255,255)';
        ctx.fill();
      }
      break;
    case 'clover':
      for (const [lx, ly] of [[0, -r * 0.38], [r * 0.38, 0], [0, r * 0.38], [-r * 0.38, 0]]) {
        ctx.beginPath();
        ctx.arc(lx, ly, r * 0.34, 0, Math.PI * 2);
        fillReliefGradient(ctx, lx, ly, r * 0.35, 255, 215, 135);
      }
      ctx.strokeStyle = 'rgb(240,240,240)';
      ctx.lineWidth = r * 0.09;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, r * 0.2);
      ctx.quadraticCurveTo(r * 0.1, r * 0.65, r * 0.26, r * 0.82);
      ctx.stroke();
      break;
    case 'infinity':
      ctx.lineWidth = r * 0.16;
      ctx.strokeStyle = 'rgb(250,250,250)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(r * 0.45, -r * 0.56, r * 0.88, r * 0.56, 0, 0);
      ctx.bezierCurveTo(-r * 0.88, -r * 0.56, -r * 0.45, r * 0.56, 0, 0);
      ctx.stroke();
      break;
    case 'paw':
      ctx.beginPath();
      ctx.ellipse(0, r * 0.24, r * 0.38, r * 0.3, 0, 0, Math.PI * 2);
      fillReliefGradient(ctx, 0, r * 0.2, r * 0.38, 255, 220, 145);
      for (const [tx, ty, rot] of [
        [-r * 0.44, -r * 0.16, -0.35],
        [-r * 0.16, -r * 0.42, -0.12],
        [r * 0.16, -r * 0.42, 0.12],
        [r * 0.44, -r * 0.16, 0.35],
      ]) {
        ctx.beginPath();
        ctx.ellipse(tx, ty, r * 0.14, r * 0.2, rot, 0, Math.PI * 2);
        fillReliefGradient(ctx, tx, ty, r * 0.2, 255, 225, 150);
      }
      break;
    default: {
      const tag = (centerTag || 'A').slice(0, 5);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.lineWidth = r * 0.08;
      ctx.strokeStyle = 'rgb(215,215,215)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      fillReliefGradient(ctx, 0, 0, r * 0.68, 140, 110, 80);
      const fs = tag.length === 1 ? r * 1.12 : tag.length === 2 ? r * 0.78 : r * 0.56;
      ctx.font = `900 ${Math.round(fs)}px "Playfair Display", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = r * 0.07;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgb(200,200,200)';
      ctx.strokeText(tag, 0, r * 0.05);
      const g = ctx.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5);
      g.addColorStop(0, 'rgb(255,255,255)');
      g.addColorStop(0.55, 'rgb(245,245,245)');
      g.addColorStop(1, 'rgb(210,210,210)');
      ctx.fillStyle = g;
      ctx.fillText(tag, 0, r * 0.05);
      break;
    }
  }

  if (motif !== 'monogram' && centerTag && centerTag.length <= 5) {
    if (centerOverlay) {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = 'rgb(75,75,75)';
      ctx.fill();
      ctx.lineWidth = r * 0.04;
      ctx.strokeStyle = 'rgb(250,250,250)';
      ctx.stroke();
      const fs = centerTag.length === 1 ? r * 0.46 : r * 0.28;
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.font = `900 ${Math.round(fs)}px "Playfair Display", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(centerTag, 0, r * 0.02);
    } else {
      ctx.fillStyle = 'rgb(255,255,255)';
      ctx.strokeStyle = 'rgb(60,60,60)';
      ctx.lineWidth = r * 0.04;
      ctx.font = `800 ${Math.round(r * 0.24)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText(centerTag, 0, r * 0.68);
      ctx.fillText(centerTag, 0, r * 0.68);
    }
  }

  ctx.restore();
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(
    clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean,
    16
  );
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clampByte(v, min = 0, max = 255) {
  return Math.max(min, Math.min(max, v));
}

function drawCurvedRimText(ctx, text, cx, cy, radius, top, fontSize) {
  if (!text) return;
  const s = text.slice(0, 26);
  ctx.save();
  ctx.font = `900 ${fontSize}px "Inter", "Arial Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const widths = [...s].map((ch) => ctx.measureText(ch).width + fontSize * 0.12);
  const totalW = widths.reduce((a, b) => a + b, 0);
  const maxArc = Math.PI * 0.78 * radius;
  const scale = totalW > maxArc ? maxArc / totalW : 1;
  const arcAngle = (totalW * scale) / radius;
  let angle = top ? -Math.PI / 2 - arcAngle / 2 : Math.PI / 2 + arcAngle / 2;

  for (let i = 0; i < s.length; i++) {
    const step = (widths[i] * scale) / radius;
    const mid = top ? angle + step / 2 : angle - step / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(mid) * radius, cy + Math.sin(mid) * radius);
    ctx.rotate(top ? mid + Math.PI / 2 : mid - Math.PI / 2);
    if (scale < 1) ctx.scale(scale, 1);
    ctx.fillText(s[i], 0, 0);
    ctx.restore();
    angle = top ? angle + step : angle - step;
  }
  ctx.restore();
}

function drawSmallStar(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.42;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function buildNormalCanvas(heightData, size, strength) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const out = img.data;

  const sample = (x, y) => {
    const cx = Math.max(0, Math.min(size - 1, x));
    const cy = Math.max(0, Math.min(size - 1, y));
    return heightData[(cy * size + cx) * 4] / 255;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const idx = (y * size + x) * 4;
      out[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

export function bakeCoinFaceTextures(spec, isFront) {
  const size = 1024;
  const finish = METAL_FINISHES[spec.finish];
  const topText = isFront ? spec.frontTopText : spec.backTopText;
  const bottomText = isFront ? spec.frontBottomText : spec.backBottomText;
  const emblem = isFront ? spec.frontEmblem : spec.backEmblem;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d');

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = size;
  maskCanvas.height = size;
  const mCtx = maskCanvas.getContext('2d');

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = size;
  glowCanvas.height = size;
  const gCtx = glowCanvas.getContext('2d');

  mCtx.fillStyle = 'rgb(0,0,0)';
  mCtx.fillRect(0, 0, size, size);
  gCtx.fillStyle = '#000000';
  gCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = 'rgb(65,65,65)';
  hCtx.fillRect(0, 0, size, size);

  // Outer enamel ring & inner enamel field masks
  mCtx.beginPath();
  mCtx.arc(512, 512, size * 0.455, 0, Math.PI * 2);
  mCtx.arc(512, 512, size * 0.34, 0, Math.PI * 2, true);
  mCtx.fillStyle = 'rgb(255,0,0)';
  mCtx.fill();

  mCtx.beginPath();
  mCtx.arc(512, 512, size * 0.325, 0, Math.PI * 2);
  mCtx.fillStyle = 'rgb(0,255,0)';
  mCtx.fill();

  // Radial background sunray texture
  hCtx.save();
  hCtx.strokeStyle = 'rgba(110,110,110,0.55)';
  hCtx.lineWidth = 2;
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI * 2) / 72;
    hCtx.beginPath();
    hCtx.moveTo(512 + Math.cos(a) * size * 0.08, 512 + Math.sin(a) * size * 0.08);
    hCtx.lineTo(512 + Math.cos(a) * size * 0.32, 512 + Math.sin(a) * size * 0.32);
    hCtx.stroke();
  }
  hCtx.restore();

  // Inner separating ring
  hCtx.beginPath();
  hCtx.arc(512, 512, size * 0.33, 0, Math.PI * 2);
  hCtx.lineWidth = size * 0.018;
  hCtx.strokeStyle = 'rgb(235,235,235)';
  hCtx.stroke();

  if (spec.glowInDark) {
    gCtx.beginPath();
    gCtx.arc(512, 512, size * 0.335, 0, Math.PI * 2);
    gCtx.lineWidth = size * 0.015;
    gCtx.strokeStyle = spec.enamel.accent;
    gCtx.stroke();
  }

  // Outer metallic rim & ring borders
  hCtx.beginPath();
  hCtx.arc(512, 512, size * 0.475, 0, Math.PI * 2);
  hCtx.lineWidth = size * 0.042;
  hCtx.strokeStyle = 'rgb(245,245,245)';
  hCtx.stroke();

  mCtx.beginPath();
  mCtx.arc(512, 512, size * 0.485, 0, Math.PI * 2);
  mCtx.lineWidth = size * 0.055;
  mCtx.strokeStyle = 'rgb(0,0,0)';
  mCtx.stroke();

  hCtx.beginPath();
  hCtx.arc(512, 512, size * 0.34, 0, Math.PI * 2);
  hCtx.lineWidth = size * 0.02;
  hCtx.strokeStyle = 'rgb(245,245,245)';
  hCtx.stroke();

  mCtx.beginPath();
  mCtx.arc(512, 512, size * 0.34, 0, Math.PI * 2);
  mCtx.lineWidth = size * 0.022;
  mCtx.strokeStyle = 'rgb(0,0,0)';
  mCtx.stroke();

  // 64 Beaded perimeter dots
  for (let i = 0; i < 64; i++) {
    const a = (i * Math.PI * 2) / 64;
    const x = 512 + Math.cos(a) * size * 0.456;
    const y = 512 + Math.sin(a) * size * 0.456;
    hCtx.beginPath();
    hCtx.arc(x, y, size * 0.0055, 0, Math.PI * 2);
    hCtx.fillStyle = 'rgb(255,255,255)';
    hCtx.fill();
    mCtx.beginPath();
    mCtx.arc(x, y, size * 0.006, 0, Math.PI * 2);
    mCtx.fillStyle = 'rgb(0,0,0)';
    mCtx.fill();
  }

  // Curved outer rim lettering & side stars
  hCtx.fillStyle = 'rgb(252,252,252)';
  drawCurvedRimText(hCtx, topText, 512, 512, size * 0.398, true, 49);
  drawCurvedRimText(hCtx, bottomText, 512, 512, size * 0.398, false, 45);

  mCtx.fillStyle = 'rgb(0,0,0)';
  drawCurvedRimText(mCtx, topText, 512, 512, size * 0.398, true, 51);
  drawCurvedRimText(mCtx, bottomText, 512, 512, size * 0.398, false, 47);

  if (spec.glowInDark) {
    gCtx.fillStyle = spec.enamel.secondary;
    drawCurvedRimText(gCtx, topText, 512, 512, size * 0.398, true, 47);
  }

  hCtx.fillStyle = 'rgb(255,255,255)';
  drawSmallStar(hCtx, 512 - size * 0.398, 512, size * 0.022);
  drawSmallStar(hCtx, 512 + size * 0.398, 512, size * 0.022);
  mCtx.fillStyle = 'rgb(0,0,0)';
  drawSmallStar(mCtx, 512 - size * 0.398, 512, size * 0.024);
  drawSmallStar(mCtx, 512 + size * 0.398, 512, size * 0.024);

  if (emblem === 'flag-line' || spec.enamel.names.includes('Thin Blue Line')) {
    mCtx.fillStyle = 'rgb(0,0,255)';
    mCtx.fillRect(512 - size * 0.31, 512 - size * 0.026, size * 0.62, size * 0.052);
  }

  // Sculpted centerpiece emblem height canvas
  const sculptCanvas = document.createElement('canvas');
  sculptCanvas.width = size;
  sculptCanvas.height = size;
  const sCtx = sculptCanvas.getContext('2d');
  sCtx.fillStyle = 'rgb(0,0,0)';
  sCtx.fillRect(0, 0, size, size);

  drawEmblemHeightmap(
    sCtx,
    emblem,
    512,
    512,
    size * 0.255,
    isFront ? spec.centerTag : '',
    isFront ? spec.customSculptPaths : undefined,
    isFront ? !!spec.centerOverlay : false
  );

  if (!isFront && spec.serialNumber) {
    sCtx.fillStyle = 'rgb(235,235,235)';
    sCtx.beginPath();
    sCtx.roundRect(512 - size * 0.16, 716.8, size * 0.32, size * 0.068, 12);
    sCtx.fill();
  }

  const sData = sCtx.getImageData(0, 0, size, size).data;
  const hImage = hCtx.getImageData(0, 0, size, size);
  const hData = hImage.data;
  const mData = mCtx.getImageData(0, 0, size, size).data;
  const gData = gCtx.getImageData(0, 0, size, size).data;

  for (let i = 0; i < hData.length; i += 4) {
    const sv = sData[i];
    if (sv > 28) {
      const lifted =
        spec.relief === '3d-sculpted'
          ? Math.min(255, 95 + sv * 0.65)
          : Math.min(255, 130 + sv * 0.45);
      hData[i] = Math.max(hData[i], lifted);
      hData[i + 1] = hData[i];
      hData[i + 2] = hData[i];
    }
  }
  hCtx.putImageData(hImage, 0, 0);

  // 128x128 heightfield grid for raised 3D front sculpt mesh
  const emblemHeightGrid = new Float32Array(128 * 128);
  for (let gy = 0; gy < 128; gy++) {
    for (let gx = 0; gx < 128; gx++) {
      const px = Math.min(1023, Math.floor(((gx + 0.5) / 128) * size));
      const py = Math.min(1023, Math.floor(((gy + 0.5) / 128) * size));
      emblemHeightGrid[gy * 128 + gx] = sData[(py * size + px) * 4] / 255;
    }
  }

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');
  const aImg = aCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');
  const rImg = rCtx.createImageData(size, size);

  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = size;
  metalCanvas.height = size;
  const mtCtx = metalCanvas.getContext('2d');
  const mtImg = mtCtx.createImageData(size, size);

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const eCtx = emissiveCanvas.getContext('2d');
  const eImg = eCtx.createImageData(size, size);

  const baseRgb = hexToRgb(finish.baseHex);
  const hiRgb = hexToRgb(finish.highlightHex);
  const patRgb = hexToRgb(finish.patinaHex);
  const secRgb = hexToRgb(finish.secondaryMetalHex);
  const en1 = hexToRgb(spec.enamel.primary);
  const en2 = hexToRgb(spec.enamel.secondary);
  const en3 = hexToRgb(spec.enamel.accent);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const hVal = hData[idx] / 255;
      const sVal = sData[idx] / 255;
      const mr = mData[idx] / 255;
      const mg = mData[idx + 1] / 255;
      const mb = mData[idx + 2] / 255;

      if (sVal > 0.14 || (mr < 0.25 && mg < 0.25 && mb < 0.25) || hVal > 0.8) {
        const metalBase = spec.finish === 'dual-plated' && sVal > 0.16 ? secRgb : baseRgb;
        const hiT = Math.max(0, (hVal - 0.55) / 0.45);
        const patT = Math.max(0, 1 - hVal * 1.4) * finish.antiqueStrength;

        let cr = lerp(metalBase[0], hiRgb[0], hiT * 0.55);
        let cg = lerp(metalBase[1], hiRgb[1], hiT * 0.55);
        let cb = lerp(metalBase[2], hiRgb[2], hiT * 0.55);
        cr = lerp(cr, patRgb[0], patT);
        cg = lerp(cg, patRgb[1], patT);
        cb = lerp(cb, patRgb[2], patT);

        aImg.data[idx] = clampByte(cr);
        aImg.data[idx + 1] = clampByte(cg);
        aImg.data[idx + 2] = clampByte(cb);
        aImg.data[idx + 3] = 255;

        const rv = clampByte((finish.roughness + patT * 0.28 - hiT * 0.08) * 255);
        rImg.data[idx] = rv;
        rImg.data[idx + 1] = rv;
        rImg.data[idx + 2] = rv;
        rImg.data[idx + 3] = 255;

        const mv = clampByte(finish.metalness * 255);
        mtImg.data[idx] = mv;
        mtImg.data[idx + 1] = mv;
        mtImg.data[idx + 2] = mv;
        mtImg.data[idx + 3] = 255;
      } else {
        let enColor = en1;
        if (mb > 0.4) enColor = en3;
        else if (mg > 0.4) enColor = en2;
        const shade = 0.92 + hVal * 0.16;
        aImg.data[idx] = clampByte(enColor[0] * shade);
        aImg.data[idx + 1] = clampByte(enColor[1] * shade);
        aImg.data[idx + 2] = clampByte(enColor[2] * shade);
        aImg.data[idx + 3] = 255;

        rImg.data[idx] = 28;
        rImg.data[idx + 1] = 28;
        rImg.data[idx + 2] = 28;
        rImg.data[idx + 3] = 255;

        mtImg.data[idx] = 16;
        mtImg.data[idx + 1] = 16;
        mtImg.data[idx + 2] = 16;
        mtImg.data[idx + 3] = 255;
      }

      if (spec.glowInDark) {
        const rimGlow = sVal > 0.22 && sVal < 0.42 ? 0.55 : 0;
        eImg.data[idx] = clampByte(Math.max(gData[idx], en3[0] * rimGlow));
        eImg.data[idx + 1] = clampByte(Math.max(gData[idx + 1], en3[1] * rimGlow));
        eImg.data[idx + 2] = clampByte(Math.max(gData[idx + 2], en3[2] * rimGlow));
        eImg.data[idx + 3] = 255;
      } else {
        eImg.data[idx] = 0;
        eImg.data[idx + 1] = 0;
        eImg.data[idx + 2] = 0;
        eImg.data[idx + 3] = 255;
      }
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  mtCtx.putImageData(mtImg, 0, 0);
  eCtx.putImageData(eImg, 0, 0);

  if (!isFront && spec.serialNumber) {
    aCtx.fillStyle = '#141414';
    aCtx.font = '800 32px "Inter", sans-serif';
    aCtx.textAlign = 'center';
    aCtx.textBaseline = 'middle';
    aCtx.fillText(spec.serialNumber, 512, 752.64);
  }

  const normalCanvas = buildNormalCanvas(hData, size, spec.relief === '3d-sculpted' ? 3.2 : 1.9);

  const makeTex = (canvas, isColor = false) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : '';
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    albedoMap: makeTex(albedoCanvas, true),
    normalMap: makeTex(normalCanvas, false),
    roughnessMap: makeTex(roughCanvas, false),
    metalnessMap: makeTex(metalCanvas, false),
    emissiveMap: makeTex(emissiveCanvas, true),
    bumpMap: makeTex(heightCanvas, false),
    emblemHeightGrid,
    emblemGridSize: 128,
  };
}

export function bakeEdgeTextTexture(spec) {
  const w = 1024;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const finish = METAL_FINISHES[spec.finish];
  ctx.fillStyle = finish.baseHex;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = finish.patinaHex;
  ctx.font = '800 38px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${spec.edgeText}   •   ${spec.edgeText}`, w / 2, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

export function renderShaded2DFace(spec, isFront, nightMode) {
  const baked = bakeCoinFaceTextures(spec, isFront);
  const aImg = baked.albedoMap.image;
  const nImg = baked.normalMap.image;
  const eImg = baked.emissiveMap.image;
  const s = aImg.width;
  const out = document.createElement('canvas');
  out.width = s;
  out.height = s;
  const ctx = out.getContext('2d');

  const aData = aImg.getContext('2d').getImageData(0, 0, s, s).data;
  const nData = nImg.getContext('2d').getImageData(0, 0, s, s).data;
  const eData = eImg.getContext('2d').getImageData(0, 0, s, s).data;
  const imgData = ctx.createImageData(s, s);
  const d = imgData.data;

  const lx = -0.45;
  const ly = -0.55;
  const lz = 0.7;
  const len = Math.hypot(lx, ly, lz);
  const vx = lx / len;
  const vy = ly / len;
  const vz = lz / len;

  for (let i = 0; i < aData.length; i += 4) {
    const nx = (nData[i] / 255) * 2 - 1;
    const ny = (nData[i + 1] / 255) * 2 - 1;
    const nz = (nData[i + 2] / 255) * 2 - 1;
    const diff = Math.max(0.25, nx * vx + ny * vy + nz * vz);
    const hx = vx;
    const hy = vy;
    const hz = vz + 1;
    const hLen = Math.hypot(hx, hy, hz);
    const specHighlight = Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen) ** 24 * 75;
    const amb = nightMode ? 0.42 : 0.92;
    const emBoost = nightMode ? 1.35 : 0.4;

    d[i] = Math.min(255, Math.round(aData[i] * diff * amb + specHighlight + eData[i] * emBoost));
    d[i + 1] = Math.min(255, Math.round(aData[i + 1] * diff * amb + specHighlight + eData[i + 1] * emBoost));
    d[i + 2] = Math.min(255, Math.round(aData[i + 2] * diff * amb + specHighlight + eData[i + 2] * emBoost));
    d[i + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  baked.albedoMap.dispose();
  baked.normalMap.dispose();
  baked.roughnessMap.dispose();
  baked.metalnessMap.dispose();
  baked.emissiveMap.dispose();
  baked.bumpMap.dispose();
  return out;
}
