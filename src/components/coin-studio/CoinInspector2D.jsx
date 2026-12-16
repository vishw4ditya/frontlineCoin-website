import { forwardRef, useImperativeHandle, useMemo } from 'react';
import { METAL_FINISHES } from '../../data/coinStudioConfig';
import { renderShaded2DFace } from '../../utils/coinTextures';
import { downloadDataUrl } from '../../services/coinExportService';

function draw2DClipShape(ctx, shapeType, cx, cy, r) {
  ctx.beginPath();
  switch (shapeType) {
    case 'shield':
      ctx.moveTo(cx, cy - r * 0.96);
      ctx.quadraticCurveTo(cx + r * 0.45, cy - r * 0.78, cx + r * 0.88, cy - r * 0.84);
      ctx.quadraticCurveTo(cx + r * 0.94, cy + r * 0.08, cx, cy + r);
      ctx.quadraticCurveTo(cx - r * 0.94, cy + r * 0.08, cx - r * 0.88, cy - r * 0.84);
      ctx.quadraticCurveTo(cx - r * 0.45, cy - r * 0.78, cx, cy - r * 0.96);
      break;
    case 'star':
      for (let i = 0; i < 14; i++) {
        const rad = i % 2 === 0 ? r * 1.02 : r * 0.62;
        const ang = -Math.PI / 2 + (i * Math.PI) / 7;
        const x = cx + Math.cos(ang) * rad;
        const y = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      break;
    case 'dogtag':
      ctx.roundRect(cx - r * 0.72, cy - r * 1.02, r * 1.44, r * 2.04, r * 0.24);
      break;
    case 'hexagon':
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI / 6 + (i * Math.PI * 2) / 6;
        const x = cx + Math.cos(ang) * r * 0.98;
        const y = cy + Math.sin(ang) * r * 0.98;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      break;
    default:
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
  }
}

const CoinInspector2D = forwardRef(function CoinInspector2D(
  { spec, activePart, nightMode, onSelectPart },
  ref
) {
  const proofDataUrl = useMemo(() => {
    const w = 1000;
    const h = 760;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (nightMode) {
      bg.addColorStop(0, '#101C2B');
      bg.addColorStop(1, '#080D14');
    } else {
      bg.addColorStop(0, '#FFFFFF');
      bg.addColorStop(1, '#F2F0E9');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = nightMode ? 'rgba(255,255,255,0.04)' : 'rgba(16,28,43,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const frontFace = renderShaded2DFace(spec, true, nightMode);
    const backFace = renderShaded2DFace(spec, false, nightMode);
    const finish = METAL_FINISHES[spec.finish];

    const drawCoinDisc = (faceCanvas, cx, cy, rad, label) => {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      draw2DClipShape(ctx, spec.shape, cx, cy, rad);
      ctx.fillStyle = finish.baseHex;
      ctx.fill();
      ctx.restore();

      ctx.save();
      draw2DClipShape(ctx, spec.shape, cx, cy, rad);
      ctx.clip();
      ctx.drawImage(faceCanvas, cx - rad, cy - rad, rad * 2, rad * 2);

      if (spec.epoxyDome) {
        const gloss = ctx.createLinearGradient(cx - rad, cy - rad, cx + rad * 0.4, cy + rad * 0.4);
        gloss.addColorStop(0, 'rgba(255,255,255,0.34)');
        gloss.addColorStop(0.42, 'rgba(255,255,255,0.06)');
        gloss.addColorStop(0.55, 'rgba(255,255,255,0)');
        ctx.fillStyle = gloss;
        ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }

      if (spec.productType === 'bottle-opener') {
        ctx.fillStyle = nightMode ? '#0b0e14' : '#dedad0';
        ctx.beginPath();
        ctx.roundRect(cx - rad * 0.34, cy + rad * 0.38, rad * 0.68, rad * 0.24, 16);
        ctx.fill();
        ctx.strokeStyle = finish.highlightHex;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      draw2DClipShape(ctx, spec.shape, cx, cy, rad);
      ctx.strokeStyle = finish.highlightHex;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = nightMode ? '#D0AC69' : '#101C2B';
      ctx.font = '800 18px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, cy + rad + 36);
    };

    if (spec.productType === 'medal-ribbon') {
      spec.ribbonColors.forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.fillRect(233 + idx * 28, 24, 29, 76);
      });
      ctx.strokeStyle = finish.highlightHex;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(275, 108, 16, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawCoinDisc(frontFace, 275, 290, 190, 'FRONT (OBVERSE)');
    drawCoinDisc(backFace, 725, 290, 190, 'BACK (REVERSE)');

    // Edge Profile diagram
    ctx.save();
    ctx.fillStyle = finish.baseHex;
    ctx.beginPath();
    ctx.roundRect(60, 565, 430, 74, 14);
    ctx.fill();
    ctx.clip();
    if (spec.edgeStyle === 'rope') {
      ctx.strokeStyle = finish.patinaHex;
      ctx.lineWidth = 6;
      for (let x = 40; x < 510; x += 18) {
        ctx.beginPath();
        ctx.moveTo(x, 565);
        ctx.lineTo(x + 24, 639);
        ctx.stroke();
      }
    } else if (spec.edgeStyle === 'reeded') {
      ctx.fillStyle = finish.patinaHex;
      for (let x = 66; x < 490; x += 9) ctx.fillRect(x, 565, 3, 74);
    } else if (spec.edgeStyle === 'diamond') {
      ctx.strokeStyle = finish.patinaHex;
      ctx.lineWidth = 3;
      for (let x = 40; x < 510; x += 18) {
        ctx.beginPath();
        ctx.moveTo(x, 565);
        ctx.lineTo(x + 26, 639);
        ctx.moveTo(x + 26, 565);
        ctx.lineTo(x, 639);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = finish.patinaHex;
      ctx.font = '800 18px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(spec.edgeText, 275, 602);
    }
    ctx.restore();

    ctx.fillStyle = nightMode ? '#D0AC69' : '#101C2B';
    ctx.font = '800 15px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`EDGE PROFILE: ${spec.edgeStyle.toUpperCase()}`, 60, 665);

    ctx.fillStyle = nightMode ? 'rgba(255,255,255,0.06)' : '#ffffff';
    ctx.strokeStyle = nightMode ? 'rgba(255,255,255,0.14)' : '#dcd9cc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(525, 565, 415, 74, 14);
    ctx.fill();
    ctx.stroke();

    [spec.enamel.primary, spec.enamel.secondary, spec.enamel.accent].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(559 + i * 42, 602, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    ctx.fillStyle = nightMode ? '#eef2ff' : '#101C2B';
    ctx.font = '700 15px Inter, sans-serif';
    ctx.fillText(
      `${spec.epoxyDome ? 'Epoxy Dome' : 'Raw Relief'} • ${spec.glowInDark ? 'Glow On' : 'No Glow'}`,
      685,
      597
    );
    ctx.fillStyle = nightMode ? '#9eb0cf' : '#5A626E';
    ctx.font = '600 13px Inter, sans-serif';
    ctx.fillText(`Hardware: ${spec.productType.replace('-', ' ').toUpperCase()}`, 685, 618);

    return canvas.toDataURL('image/png');
  }, [spec, nightMode]);

  useImperativeHandle(ref, () => ({
    download2DPng() {
      if (!proofDataUrl) return;
      downloadDataUrl(proofDataUrl, `${spec.title.toLowerCase().replace(/\s+/g, '-')}-2d-proof.png`);
    },
  }));

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 760;

    if (y > 545 && x < 505) {
      onSelectPart('edge');
      return;
    }
    if (y > 545 && x >= 505) {
      onSelectPart(x < 685 ? 'enamel' : 'hardware');
      return;
    }
    const dFront = Math.hypot(x - 275, y - 290);
    if (dFront < 215) {
      onSelectPart(dFront < 108 ? 'emblem' : dFront < 172 ? 'ring-text' : 'metal');
      return;
    }
    const dBack = Math.hypot(x - 725, y - 290);
    onSelectPart(
      dBack < 215 ? (dBack < 112 ? 'back-emblem' : dBack < 172 ? 'ring-text' : 'metal') : 'all'
    );
  };

  return (
    <div
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onSelectPart('all');
      }}
      className={`relative w-full h-full flex items-center justify-center p-4 sm:p-8 cursor-crosshair select-none ${
        nightMode ? 'bg-[#090E16]' : 'bg-[#F5F4EE]'
      }`}
    >
      {proofDataUrl && (
        <img
          src={proofDataUrl}
          alt={`2D Proof Image of ${spec.title}`}
          draggable={false}
          className="max-w-full max-h-full object-contain rounded-md shadow-md"
        />
      )}

      <svg
        viewBox="0 0 1000 760"
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none absolute inset-4 sm:inset-8 w-[calc(100%-2rem)] sm:w-[calc(100%-4rem)] h-[calc(100%-2rem)] sm:h-[calc(100%-4rem)]"
      >
        {activePart === 'emblem' && (
          <g>
            <circle cx="275" cy="290" r="108" fill="rgba(196,154,74,0.16)" stroke="#C49A4A" strokeWidth="7" strokeDasharray="16 10" />
            <text x="275" y="72" textAnchor="middle" fill="#101C2B" stroke="#D0AC69" strokeWidth="8" paintOrder="stroke" fontSize="22" fontWeight="900">
              ACTIVE: FRONT EMBLEM
            </text>
          </g>
        )}
        {activePart === 'back-emblem' && (
          <g>
            <circle cx="725" cy="290" r="110" fill="rgba(196,154,74,0.16)" stroke="#C49A4A" strokeWidth="7" strokeDasharray="16 10" />
            <text x="725" y="72" textAnchor="middle" fill="#101C2B" stroke="#D0AC69" strokeWidth="8" paintOrder="stroke" fontSize="22" fontWeight="900">
              ACTIVE: BACK RELIEF
            </text>
          </g>
        )}
        {activePart === 'ring-text' && (
          <g>
            <circle cx="275" cy="290" r="154" fill="rgba(196,154,74,0.14)" stroke="#C49A4A" strokeWidth="7" strokeDasharray="16 10" />
            <circle cx="725" cy="290" r="154" fill="rgba(196,154,74,0.14)" stroke="#C49A4A" strokeWidth="7" strokeDasharray="16 10" />
            <text x="500" y="92" textAnchor="middle" fill="#101C2B" stroke="#D0AC69" strokeWidth="8" paintOrder="stroke" fontSize="22" fontWeight="900">
              ACTIVE: RIM &amp; LETTERING
            </text>
          </g>
        )}
        {activePart === 'metal' && (
          <g>
            <circle cx="275" cy="290" r="196" fill="rgba(196,154,74,0.14)" stroke="#C49A4A" strokeWidth="7" strokeDasharray="16 10" />
            <circle cx="725" cy="290" r="196" fill="rgba(196,154,74,0.14)" stroke="#C49A4A" strokeWidth="7" strokeDasharray="16 10" />
            <text x="500" y="92" textAnchor="middle" fill="#101C2B" stroke="#D0AC69" strokeWidth="8" paintOrder="stroke" fontSize="22" fontWeight="900">
              ACTIVE: METAL BODY &amp; SHAPE
            </text>
          </g>
        )}
        {activePart === 'edge' && (
          <g>
            <rect x="54" y="559" width="442" height="86" rx="16" fill="rgba(196,154,74,0.16)" stroke="#C49A4A" strokeWidth="7" strokeDasharray="16 10" />
            <text x="275" y="545" textAnchor="middle" fill="#101C2B" stroke="#D0AC69" strokeWidth="8" paintOrder="stroke" fontSize="22" fontWeight="900">
              ACTIVE: EDGE CUT
            </text>
          </g>
        )}
        {activePart === 'enamel' && (
          <g>
            <rect x="525" y="559" width="165" height="86" rx="16" fill="rgba(196,154,74,0.16)" stroke="#C49A4A" strokeWidth="7" strokeDasharray="16 10" />
            <text x="607" y="545" textAnchor="middle" fill="#101C2B" stroke="#D0AC69" strokeWidth="8" paintOrder="stroke" fontSize="22" fontWeight="900">
              ACTIVE: ENAMEL &amp; DOME
            </text>
          </g>
        )}
        {activePart === 'hardware' && (
          <g>
            <rect x="690" y="559" width="252" height="86" rx="16" fill="rgba(196,154,74,0.16)" stroke="#C49A4A" strokeWidth="7" strokeDasharray="16 10" />
            <text x="816" y="545" textAnchor="middle" fill="#101C2B" stroke="#D0AC69" strokeWidth="8" paintOrder="stroke" fontSize="22" fontWeight="900">
              ACTIVE: HARDWARE
            </text>
          </g>
        )}
      </svg>
    </div>
  );
});

export default CoinInspector2D;
