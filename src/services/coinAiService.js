import {
  EMBLEM_MOTIFS,
  ENAMEL_KEYWORDS,
  METAL_FINISHES,
  PRODUCT_TYPES,
  VALID_EMBLEMS,
  VALID_EMBLEM_SET,
} from '../data/coinStudioConfig.js';

function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function normalizeEmblem(val, fallback) {
  if (typeof val !== 'string' || !val.trim()) return fallback;
  const slug = val.trim().toLowerCase().replace(/[\s_]+/g, '-');
  if (VALID_EMBLEM_SET.has(slug)) return slug;
  for (const m of EMBLEM_MOTIFS) {
    if (m.keywords.some((kw) => slug.includes(kw.replace(/\s+/g, '-')))) {
      return m.motif;
    }
  }
  if (/monogram|letter|alphabet|initial/.test(slug)) return 'monogram';
  return fallback;
}

function detectShape(lower, fallback) {
  if (/\bdog\s*tag\b|\btag\b/.test(lower)) return 'dogtag';
  if (/\bshield\b/.test(lower)) return 'shield';
  if (/\bstar\s*shape\b|\bsheriff\b/.test(lower)) return 'star';
  if (/\bhex\b|\bhexagon\b|\bcustom cutout\b|\boctagon\b/.test(lower)) return 'hexagon';
  if (/\bround\b|\bcircle\b/.test(lower)) return 'round';
  return fallback;
}

function detectFinish(lower, fallback) {
  if (/\bdual\b|\btwo[- ]tone\b|\bsilver and gold\b|\bgold and silver\b|\bblack and gold\b/.test(lower)) return 'dual-plated';
  if (/\brose\b|\bcopper\b|\bbronze\b/.test(lower)) return 'rose-copper';
  if (/\btactical black\b|\bmatte black\b|\bblack metal\b|\bstealth\b|\bobsidian\b/.test(lower)) return 'tactical-black';
  if (/\bantique silver\b|\bsilver\b|\bchrome\b|\bpewter\b|\bplatinum\b/.test(lower)) return 'antique-silver';
  if (/\bpolished gold\b|\b24k\b|\bgold\b/.test(lower)) return 'polished-gold';
  if (/\bantique brass\b|\bbrass\b|\baged\b|\bvintage\b/.test(lower)) return 'antique-brass';
  return fallback;
}

function detectEdgeStyle(lower, fallback) {
  if (/\brope\b|\btwisted\b/.test(lower)) return 'rope';
  if (/\bdiamond\b|\bcross[- ]cut\b|\bknurl/.test(lower)) return 'diamond';
  if (/\breed/.test(lower)) return 'reeded';
  if (/\bflat\b|\bsmooth\b|\bsleek\b/.test(lower)) return 'flat';
  return fallback;
}

function detectProductType(lower, fallback) {
  if (/\blapel\s*pin\b|\bpin\b/.test(lower)) return 'lapel-pin';
  if (/\bduty\s*badge\b|\bbadge\b/.test(lower)) return 'duty-badge';
  if (/\bmedal\b|\bribbon\b/.test(lower)) return 'medal-ribbon';
  if (/\bbottle\s*opener\b|\bopener\b/.test(lower)) return 'bottle-opener';
  if (/\bvehicle\b|\bautomotive\b|\bfender\b|\b3m\b/.test(lower)) return 'vehicle-badge';
  if (/\bchallenge\s*coin\b|\bcoin\b/.test(lower)) return 'challenge-coin';
  return fallback;
}

function detectEnamel(lower, glow, existing) {
  const found = [];
  for (const item of ENAMEL_KEYWORDS) {
    if (item.keywords.some((kw) => lower.includes(kw)) && !found.some((f) => f.name === item.name)) {
      found.push({ hex: item.hex, name: item.name });
    }
  }
  if (found.length === 0) {
    if (existing) return existing;
    return glow
      ? { primary: '#16181A', secondary: '#00E5FF', accent: '#D4A529', names: ['Tactical Black', 'Cyber Cyan', 'Enamel Gold'] }
      : { primary: '#16181A', secondary: '#1D6FD8', accent: '#D4A529', names: ['Tactical Black', 'Thin Blue Line'] };
  }
  const primary = found[0].hex;
  return {
    primary,
    secondary: found[1]?.hex ?? (primary === '#16181A' ? '#1D6FD8' : '#16181A'),
    accent: found[2]?.hex ?? (glow ? '#00E5FF' : '#D4A529'),
    names: found.slice(0, 4).map((f) => f.name),
  };
}

function findSingleMotif(lower) {
  for (const item of EMBLEM_MOTIFS) {
    for (const kw of item.keywords) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`\\b${escaped}\\b`, 'i').test(lower)) {
        return item.motif;
      }
    }
  }
  return null;
}

function detectMotifs(lower, productType) {
  const hits = [];
  for (const item of EMBLEM_MOTIFS) {
    const matched = item.keywords.some((kw) => {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp(`\\b${escaped}\\b`, 'i').test(lower);
    });
    if (matched) hits.push(item);
  }
  if (hits.length >= 2) {
    return { front: hits[0].motif, back: hits[1].motif, motto: hits[0].defaultMotto };
  }
  if (hits.length === 1) {
    const back =
      hits[0].motif === 'shield-crest'
        ? 'flag-line'
        : hits[0].motif === 'eagle'
          ? 'shield-crest'
          : 'star-badge';
    return { front: hits[0].motif, back, motto: hits[0].defaultMotto };
  }
  switch (productType) {
    case 'duty-badge':
      return { front: 'eagle', back: 'shield-crest', motto: ['PROTECT & SERVE', 'ESTABLISHED 2026'] };
    case 'lapel-pin':
      return { front: 'crown', back: 'monogram', motto: ['HONOR & PRIDE', 'ELITE SERIES'] };
    case 'medal-ribbon':
      return { front: 'sword-wings', back: 'shield-crest', motto: ['DISTINGUISHED', 'VALOR & SERVICE'] };
    case 'bottle-opener':
      return { front: 'spartan', back: 'anchor', motto: ['COLD STEEL', 'TACTICAL EDITION'] };
    case 'vehicle-badge':
      return { front: 'dragon', back: 'mountain', motto: ['APEX EDITION', 'HEAVY DUTY'] };
    default:
      return { front: 'eagle', back: 'flag-line', motto: ['HONOR & COURAGE', 'FRONTLINE EDITION'] };
  }
}

function extractCenterTag(text) {
  const quoted = text.match(/["“”'‘’]([a-zA-Z0-9]{1,5})["“”'‘’]/);
  if (quoted?.[1]) return quoted[1].toUpperCase();
  const named = text.match(/\b(?:alphabet|letter|initial|monogram|character|digit|number)\s+(?:is\s+|of\s+|called\s+)?([a-zA-Z0-9]{1,5})\b/i);
  if (named?.[1]) return named[1].toUpperCase();
  const inside = text.match(/\b(?:put|add|place|write|engrave)\s+([a-zA-Z0-9]{1,4})\s+(?:inside|on|in|over)\b/i);
  if (inside?.[1] && !['a', 'an', 'the', 'my'].includes(inside[1].toLowerCase())) {
    return inside[1].toUpperCase();
  }
  const direct = text.trim().match(/^(?:add|make|put|set|show|write)?\s*([a-zA-Z0-9]{1,3})$/i);
  return direct?.[1] ? direct[1].toUpperCase() : null;
}

function extractRimTexts(text, fallbackMotto) {
  const quoted = [];
  const rx = /["“”'‘’]([^"“”'‘’]{1,36})["“”'‘’]/g;
  let m;
  while ((m = rx.exec(text)) !== null) {
    const val = m[1].trim().toUpperCase();
    if (val) quoted.push(val);
  }
  if (quoted.length === 0) {
    const saying = text.match(/(?:saying|text|engraved|lettering|motto|word)\s+([a-zA-Z0-9 &.+/-]{2,26})/i);
    if (saying?.[1]) quoted.push(saying[1].trim().toUpperCase());
  }
  const year = text.match(/\b(17\d{2}|18\d{2}|19\d{2}|20\d{2})\b/);
  const unit = text.match(/\b(UNIT\s*\d+|#\d+|EST\.?\s*\d{4})\b/i);
  return {
    frontTop: quoted[0] ?? fallbackMotto[0],
    frontBottom: quoted[1] ?? year?.[1] ?? fallbackMotto[1],
    backTop: quoted[2] ?? 'CUSTOM FORGED',
    backBottom: unit?.[1]?.toUpperCase() ?? (year ? `EST. ${year[1]}` : 'LIMITED EDITION'),
    centerTag:
      extractCenterTag(text) ??
      (quoted[0] && quoted[0].length <= 5 ? quoted[0] : unit?.[1]?.toUpperCase() ?? ''),
  };
}

function extractExplicitRimOverrides(text, current) {
  const quoted = [];
  const rx = /["“”'‘’]([^"“”'‘’]{1,36})["“”'‘’]/g;
  let m;
  while ((m = rx.exec(text)) !== null) {
    const val = m[1].trim().toUpperCase();
    if (val) quoted.push(val);
  }
  const fTop = text.match(/(?:front\s*)?top(?:\s*text)?\s*[:=]\s*([^,;\n]+)/i);
  const fBot = text.match(/(?:front\s*)?bottom(?:\s*text)?\s*[:=]\s*([^,;\n]+)/i);
  const bTop = text.match(/back\s*top(?:\s*text)?\s*[:=]\s*([^,;\n]+)/i);
  const bBot = text.match(/back\s*bottom(?:\s*text)?\s*[:=]\s*([^,;\n]+)/i);
  const cTag = text.match(/(?:center\s*tag|tag|code|unit)\s*[:=]\s*([^,;\n]+)/i);
  const clean = (v) => v?.replace(/["“”'‘’]/g, '').trim().toUpperCase().slice(0, 26);

  let frontTopText = clean(fTop?.[1]) ?? quoted[0] ?? current.frontTopText;
  const frontBottomText = clean(fBot?.[1]) ?? quoted[1] ?? current.frontBottomText;
  const backTopText = clean(bTop?.[1]) ?? quoted[2] ?? current.backTopText;
  const backBottomText = clean(bBot?.[1]) ?? quoted[3] ?? current.backBottomText;
  const centerTag = clean(cTag?.[1]) ?? current.centerTag;

  if (!fTop && !fBot && quoted.length === 0 && text.trim().length <= 32) {
    frontTopText = text.trim().toUpperCase();
  }
  return { frontTopText, frontBottomText, backTopText, backBottomText, centerTag };
}

function buildTitle(prompt, frontEmblem, finish) {
  const words = prompt
    .replace(/["“”'‘’]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !['with', 'and', 'the', 'for', 'coin', 'make', 'create', 'want'].includes(w.toLowerCase()));
  if (words.length >= 2) {
    return words
      .slice(0, 4)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }
  const fmt = (s) => s.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return `${fmt(finish)} ${fmt(frontEmblem)}`;
}

function validateSculptPaths(paths) {
  if (!Array.isArray(paths) || paths.length < 3) return undefined;
  const clean = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const item of paths) {
    if (!item || typeof item !== 'object' || typeof item.d !== 'string' || item.d.trim().length < 8) {
      continue;
    }
    const nums = item.d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      minX = Math.min(minX, nums[i]);
      maxX = Math.max(maxX, nums[i]);
      minY = Math.min(minY, nums[i + 1]);
      maxY = Math.max(maxY, nums[i + 1]);
    }
    const level = typeof item.level === 'number' ? Math.max(1, Math.min(5, Math.round(item.level))) : 3;
    clean.push({
      d: item.d.trim(),
      level,
      fill: typeof item.fill === 'boolean' ? item.fill : true,
      strokeWidth: typeof item.strokeWidth === 'number' ? item.strokeWidth : 0,
    });
  }
  if (clean.length < 3) return undefined;
  const spanX = maxX - minX;
  const spanY = maxY - minY;
  if (!Number.isFinite(spanX) || !Number.isFinite(spanY) || (spanX < 35 && spanY < 35)) {
    return undefined;
  }
  return clean;
}

function postProcessSpec(spec, promptText, partId = 'all') {
  const lower = promptText.toLowerCase();
  const next = { ...spec };
  const tag = extractCenterTag(promptText);
  const motif = findSingleMotif(lower);
  const hasInside = /\b(inside|within|on top of|over the|center of|middle of)\b/i.test(lower);
  const hasMonogramIntent = !!tag || /\b(alphabet|letter|initial|monogram)\b/i.test(lower);

  if (partId === 'all' || partId === 'emblem') {
    if (hasMonogramIntent && motif && hasInside) {
      next.frontEmblem = motif;
      next.centerTag = tag || next.centerTag || 'A';
      next.centerOverlay = true;
      next.customSculptPaths = undefined;
    } else if (hasMonogramIntent && !motif) {
      next.frontEmblem = 'monogram';
      next.centerTag = tag || next.centerTag || 'A';
      next.centerOverlay = false;
      next.customSculptPaths = undefined;
    } else if (motif) {
      next.frontEmblem = motif;
      next.customSculptPaths = undefined;
      if (tag) {
        next.centerTag = tag;
        next.centerOverlay = hasInside;
      }
    }
  }

  if (partId === 'back-emblem' && motif) {
    next.backEmblem = motif;
  }

  if (next.frontEmblem === 'monogram') {
    next.customSculptPaths = undefined;
    if (!next.centerTag) next.centerTag = tag || 'A';
  }
  if (next.customSculptPaths) {
    next.customSculptPaths = validateSculptPaths(next.customSculptPaths);
  }

  if (partId === 'ring-text') {
    const overrides = extractExplicitRimOverrides(promptText, next);
    if (/(?:front\s*)?top(?:\s*text)?\s*[:=]/i.test(promptText)) next.frontTopText = overrides.frontTopText;
    if (/(?:front\s*)?bottom(?:\s*text)?\s*[:=]/i.test(promptText)) next.frontBottomText = overrides.frontBottomText;
    if (/back\s*top(?:\s*text)?\s*[:=]/i.test(promptText)) next.backTopText = overrides.backTopText;
    if (/back\s*bottom(?:\s*text)?\s*[:=]/i.test(promptText)) next.backBottomText = overrides.backBottomText;
  }

  if (/\bno dome\b|\bremove dome\b|\bwithout dome\b/.test(lower)) next.epoxyDome = false;
  if (/\bno glow\b|\bremove glow\b|\bdisable glow\b/.test(lower)) next.glowInDark = false;

  return next;
}

export function parseCoinPrompt(productType, prompt, existing) {
  const raw = prompt.trim() || 'Antique brass 3D sculpted eagle challenge coin with thin blue line enamel and rope edge';
  const lower = raw.toLowerCase();
  const typeMeta = PRODUCT_TYPES.find((t) => t.id === productType) ?? PRODUCT_TYPES[0];
  const preserve = !!(existing && existing.productType === productType);

  const shape = detectShape(lower, preserve ? existing.shape : typeMeta.defaultShape);
  const finish = detectFinish(lower, preserve ? existing.finish : typeMeta.defaultFinish);
  const edgeStyle = detectEdgeStyle(lower, preserve ? existing.edgeStyle : typeMeta.defaultEdge);
  const glowInDark = /\bglow\b|\bneon\b|\bluminous\b|\bdark\b|\bcyber\b|\bphosphor/.test(lower)
    ? true
    : preserve
      ? existing.glowInDark
      : false;
  const epoxyDome =
    /\bepoxy\b|\bdome\b|\bglass\b|\bglossy\b|\bprotective\b/.test(lower) ||
    productType === 'lapel-pin' ||
    productType === 'vehicle-badge'
      ? true
      : preserve
        ? existing.epoxyDome
        : false;
  const relief = /\b2d\b|\bflat enamel\b/.test(lower) ? '2d-classic' : '3d-sculpted';

  const serialMatch = raw.match(/\b(\d{3}\s*\/\s*\d{2,4})\b/);
  const hasSerial = /\bserial\b|\bnumbered\b/.test(lower) || !!serialMatch;
  const serialNumber = serialMatch ? serialMatch[1].replace(/\s+/g, '') : hasSerial ? '001/100' : null;

  const enamel = detectEnamel(lower, glowInDark);
  const motifs = detectMotifs(lower, productType);
  const texts = extractRimTexts(raw, motifs.motto);
  const ribbonColors = [enamel.primary, enamel.secondary, enamel.accent];

  const finishName = finish.replace('-', ' ');
  const emblemName = motifs.front.replace('-', ' ');
  const aiSummary = `Forged a ${relief === '3d-sculpted' ? 'high-relief 3D sculpted' : 'precision 2D'} ${finishName} ${typeMeta.name.toLowerCase().replace(/s$/, '')} featuring a ${emblemName} centerpiece, ${enamel.names.join(' + ')} enamel fills, and a ${edgeStyle} rim${epoxyDome ? ' under an optical epoxy dome' : ''}${glowInDark ? ' with glow-in-dark accents' : ''}.`;

  return postProcessSpec(
    {
      id: `coin-${Date.now()}-${hashString(raw).toString(36).slice(0, 5)}`,
      productType,
      prompt: raw,
      title: buildTitle(raw, motifs.front, finish),
      shape,
      finish,
      edgeStyle,
      relief,
      reliefDepth: relief === '3d-sculpted' ? 0.92 : 0.45,
      enamel,
      frontEmblem: motifs.front,
      backEmblem: motifs.back,
      frontTopText: texts.frontTop,
      frontBottomText: texts.frontBottom,
      backTopText: texts.backTop,
      backBottomText: texts.backBottom,
      centerTag: texts.centerTag,
      centerOverlay: false,
      edgeText: serialNumber
        ? `SERIAL ${serialNumber} • ${texts.frontTop}`
        : `${texts.frontTop} • ${texts.frontBottom}`,
      epoxyDome,
      glowInDark,
      serialNumber,
      ribbonColors,
      aiSummary,
      seed: hashString(raw + productType),
    },
    raw,
    'all'
  );
}

export function refineCoinPartLocally(spec, partId, instruction) {
  if (partId === 'all') {
    return parseCoinPrompt(spec.productType, instruction, spec);
  }
  const lower = instruction.toLowerCase();
  const next = {
    ...spec,
    id: `coin-${Date.now()}-${hashString(instruction + partId).toString(36).slice(0, 5)}`,
    prompt: `${spec.prompt} | [${partId}] ${instruction}`,
  };

  switch (partId) {
    case 'emblem': {
      const tag = extractCenterTag(instruction);
      const hasMonogram = !!tag || /\b(alphabet|letter|initial|monogram)\b/i.test(lower);
      const motif = findSingleMotif(lower);
      const inside = /\b(inside|within|on top of|over the|center of|middle of)\b/i.test(lower);
      if (hasMonogram && motif && inside) {
        next.frontEmblem = motif;
        next.centerTag = tag || next.centerTag || 'A';
        next.centerOverlay = true;
        next.customSculptPaths = undefined;
      } else if (hasMonogram && !motif) {
        next.frontEmblem = 'monogram';
        next.centerTag = tag || next.centerTag || 'A';
        next.centerOverlay = false;
        next.customSculptPaths = undefined;
      } else {
        const motifs = detectMotifs(lower, spec.productType);
        next.frontEmblem = motif || motifs.front;
        next.centerOverlay = inside && !!tag;
        if (tag) next.centerTag = tag;
        next.customSculptPaths = undefined;
      }
      if (/\b2d\b|\bflat\b/.test(lower)) next.relief = '2d-classic';
      else if (/\b3d\b|\bsculpt|\bdeep\b|\brelief\b/.test(lower)) next.relief = '3d-sculpted';
      next.aiSummary =
        next.frontEmblem === 'monogram'
          ? `Updated center to 3D sculpted monogram '${next.centerTag}'.`
          : `Updated front centerpiece to ${next.frontEmblem.replace('-', ' ')}${next.centerOverlay ? ` with '${next.centerTag}' centered inside` : ''}.`;
      break;
    }
    case 'back-emblem': {
      const motifs = detectMotifs(lower, spec.productType);
      next.backEmblem = findSingleMotif(lower) || motifs.back;
      const serial = instruction.match(/\b(\d{3}\s*\/\s*\d{2,4})\b/);
      if (serial) next.serialNumber = serial[1].replace(/\s+/g, '');
      else if (/\bserial\b|\bnumbered\b/.test(lower) && !next.serialNumber) next.serialNumber = '001/100';
      next.aiSummary = `Updated reverse relief to ${next.backEmblem.replace('-', ' ')}${next.serialNumber ? ` (Serial ${next.serialNumber})` : ''}.`;
      break;
    }
    case 'ring-text': {
      const overrides = extractExplicitRimOverrides(instruction, spec);
      next.frontTopText = overrides.frontTopText;
      next.frontBottomText = overrides.frontBottomText;
      next.backTopText = overrides.backTopText;
      next.backBottomText = overrides.backBottomText;
      next.centerTag = overrides.centerTag;
      next.edgeText = `${next.frontTopText} • ${next.frontBottomText}`;
      next.aiSummary = `Updated rim lettering to "${next.frontTopText}" / "${next.frontBottomText}".`;
      break;
    }
    case 'edge': {
      next.edgeStyle = detectEdgeStyle(lower, spec.edgeStyle);
      const overrides = extractExplicitRimOverrides(instruction, spec);
      if (overrides.frontTopText !== spec.frontTopText || /serial|engrave|text/i.test(lower)) {
        next.edgeText = instruction.replace(/["“”]/g, '').trim().toUpperCase().slice(0, 32) || next.edgeText;
      }
      next.aiSummary = `Updated coin edge profile to ${next.edgeStyle.toUpperCase()} cut.`;
      break;
    }
    case 'metal': {
      next.finish = detectFinish(lower, spec.finish);
      next.shape = detectShape(lower, spec.shape);
      next.aiSummary = `Updated plating to ${METAL_FINISHES[next.finish].label} in ${next.shape} silhouette.`;
      break;
    }
    case 'enamel': {
      if (/\bglow\b|\bneon\b|\bcyan\b|\bluminous\b/.test(lower)) next.glowInDark = true;
      if (/\bno glow\b|\bdisable glow\b/.test(lower)) next.glowInDark = false;
      if (/\bepoxy\b|\bdome\b|\bglossy\b/.test(lower)) next.epoxyDome = true;
      if (/\bno dome\b|\bmatte\b/.test(lower)) next.epoxyDome = false;
      const enamel = detectEnamel(lower, next.glowInDark, spec.enamel);
      next.enamel = enamel;
      next.ribbonColors = [enamel.primary, enamel.secondary, enamel.accent];
      next.aiSummary = `Updated enamel palette (${enamel.names.join(', ')})${next.epoxyDome ? ' + epoxy dome' : ''}${next.glowInDark ? ' + glow accents' : ''}.`;
      break;
    }
    case 'hardware': {
      next.productType = detectProductType(lower, spec.productType);
      const enamel = detectEnamel(lower, next.glowInDark, spec.enamel);
      if (enamel.names.length > 0 && /ribbon|color|red|blue|gold|black|green|navy|crimson/.test(lower)) {
        next.ribbonColors = [enamel.primary, enamel.secondary, enamel.accent];
      }
      next.aiSummary = `Updated hardware assembly for ${next.productType.replace('-', ' ')} specifications.`;
      break;
    }
  }

  return postProcessSpec(next, instruction, partId);
}

const GEMINI_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    productType: { type: 'STRING', enum: ['challenge-coin', 'lapel-pin', 'duty-badge', 'medal-ribbon', 'bottle-opener', 'vehicle-badge'] },
    shape: { type: 'STRING', enum: ['round', 'shield', 'star', 'dogtag', 'hexagon'] },
    finish: { type: 'STRING', enum: ['antique-brass', 'polished-gold', 'antique-silver', 'dual-plated', 'tactical-black', 'rose-copper'] },
    edgeStyle: { type: 'STRING', enum: ['rope', 'reeded', 'diamond', 'flat'] },
    relief: { type: 'STRING', enum: ['3d-sculpted', '2d-classic'] },
    frontEmblem: { type: 'STRING', enum: VALID_EMBLEMS },
    backEmblem: { type: 'STRING', enum: VALID_EMBLEMS },
    frontTopText: { type: 'STRING' },
    frontBottomText: { type: 'STRING' },
    backTopText: { type: 'STRING' },
    backBottomText: { type: 'STRING' },
    centerTag: { type: 'STRING' },
    centerOverlay: { type: 'BOOLEAN' },
    edgeText: { type: 'STRING' },
    enamelPrimary: { type: 'STRING' },
    enamelSecondary: { type: 'STRING' },
    enamelAccent: { type: 'STRING' },
    enamelNames: { type: 'ARRAY', items: { type: 'STRING' } },
    epoxyDome: { type: 'BOOLEAN' },
    glowInDark: { type: 'BOOLEAN' },
    serialNumber: { type: 'STRING', nullable: true },
    ribbonColors: { type: 'ARRAY', items: { type: 'STRING' } },
    customSculptPaths: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          d: { type: 'STRING' },
          level: { type: 'INTEGER' },
          fill: { type: 'BOOLEAN' },
          strokeWidth: { type: 'NUMBER' },
        },
        required: ['d', 'level', 'fill', 'strokeWidth'],
      },
    },
    aiSummary: { type: 'STRING' },
  },
  required: ['frontEmblem', 'aiSummary'],
};

async function callGemini(promptText, apiKey) {
  const key = apiKey?.trim();
  if (!key) return null;
  for (const model of ['gemini-2.5-flash-lite', 'gemini-2.5-flash']) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': key,
          },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.2,
              responseSchema: GEMINI_SCHEMA,
            },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch {
      // fallback to built-in instant engine
    }
  }
  return null;
}

export async function forgeCoinWithAI(productType, prompt, apiKey, existing) {
  const localSpec = parseCoinPrompt(productType, prompt, existing);
  if (!apiKey?.trim()) {
    return { spec: localSpec, usedCloudAI: false };
  }
  try {
    const rawJson = await callGemini(
      `You are a master 3D mint & challenge coin sculptor. Convert the user's wish into structured JSON.
Available presets (${VALID_EMBLEMS.length}): ${VALID_EMBLEMS.join(', ')}.
Prefer presets when matched and keep customSculptPaths: [].
Product type: ${productType}
User wish: ${prompt}`,
      apiKey
    );
    if (!rawJson) return { spec: localSpec, usedCloudAI: false };
    const parsed = JSON.parse(rawJson);
    const customPaths = validateSculptPaths(parsed.customSculptPaths);
    const frontEmblem = normalizeEmblem(parsed.frontEmblem, localSpec.frontEmblem);
    const tag = extractCenterTag(prompt);

    return {
      spec: postProcessSpec(
        {
          ...localSpec,
          title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title : localSpec.title,
          shape: ['round', 'shield', 'star', 'dogtag', 'hexagon'].includes(parsed.shape) ? parsed.shape : localSpec.shape,
          finish: METAL_FINISHES[parsed.finish] ? parsed.finish : localSpec.finish,
          edgeStyle: ['rope', 'reeded', 'diamond', 'flat'].includes(parsed.edgeStyle) ? parsed.edgeStyle : localSpec.edgeStyle,
          relief: parsed.relief === '2d-classic' ? '2d-classic' : '3d-sculpted',
          frontEmblem,
          backEmblem: normalizeEmblem(parsed.backEmblem, localSpec.backEmblem),
          centerTag:
            typeof parsed.centerTag === 'string' && parsed.centerTag.trim()
              ? parsed.centerTag.toUpperCase().slice(0, 8)
              : frontEmblem === 'monogram'
                ? tag || localSpec.centerTag || 'A'
                : localSpec.centerTag,
          centerOverlay: typeof parsed.centerOverlay === 'boolean' ? parsed.centerOverlay : localSpec.centerOverlay,
          customSculptPaths: frontEmblem === 'monogram' ? undefined : customPaths,
          frontTopText:
            typeof parsed.frontTopText === 'string' && parsed.frontTopText.trim()
              ? parsed.frontTopText.toUpperCase().slice(0, 28)
              : localSpec.frontTopText,
          frontBottomText:
            typeof parsed.frontBottomText === 'string' && parsed.frontBottomText.trim()
              ? parsed.frontBottomText.toUpperCase().slice(0, 28)
              : localSpec.frontBottomText,
          backTopText:
            typeof parsed.backTopText === 'string' && parsed.backTopText.trim()
              ? parsed.backTopText.toUpperCase().slice(0, 28)
              : localSpec.backTopText,
          backBottomText:
            typeof parsed.backBottomText === 'string' && parsed.backBottomText.trim()
              ? parsed.backBottomText.toUpperCase().slice(0, 28)
              : localSpec.backBottomText,
          enamel: {
            primary: parsed.enamelPrimary || localSpec.enamel.primary,
            secondary: parsed.enamelSecondary || localSpec.enamel.secondary,
            accent: parsed.enamelAccent || localSpec.enamel.accent,
            names: Array.isArray(parsed.enamelNames) && parsed.enamelNames.length ? parsed.enamelNames : localSpec.enamel.names,
          },
          epoxyDome: typeof parsed.epoxyDome === 'boolean' ? parsed.epoxyDome : localSpec.epoxyDome,
          glowInDark: typeof parsed.glowInDark === 'boolean' ? parsed.glowInDark : localSpec.glowInDark,
          serialNumber: parsed.serialNumber === undefined ? localSpec.serialNumber : parsed.serialNumber,
          aiSummary: typeof parsed.aiSummary === 'string' && parsed.aiSummary.trim() ? parsed.aiSummary : localSpec.aiSummary,
        },
        prompt,
        'all'
      ),
      usedCloudAI: true,
    };
  } catch {
    return { spec: localSpec, usedCloudAI: false };
  }
}

export async function refinePartWithAI(spec, partId, instruction, apiKey) {
  if (partId === 'all') {
    return forgeCoinWithAI(spec.productType, instruction, apiKey, spec);
  }
  const localRefined = refineCoinPartLocally(spec, partId, instruction);
  if (!apiKey?.trim()) {
    return { spec: localRefined, usedCloudAI: false };
  }
  try {
    const rawJson = await callGemini(
      `Precision 3D coin craftsman performing a targeted edit on part "${partId}".
Current coin JSON: ${JSON.stringify({
        productType: spec.productType,
        shape: spec.shape,
        finish: spec.finish,
        edgeStyle: spec.edgeStyle,
        frontEmblem: spec.frontEmblem,
        backEmblem: spec.backEmblem,
        frontTopText: spec.frontTopText,
        frontBottomText: spec.frontBottomText,
        backTopText: spec.backTopText,
        backBottomText: spec.backBottomText,
        centerTag: spec.centerTag,
      })}
User instruction: ${instruction}`,
      apiKey
    );
    if (!rawJson) return { spec: localRefined, usedCloudAI: false };
    const parsed = JSON.parse(rawJson);
    return {
      spec: postProcessSpec(
        {
          ...localRefined,
          frontEmblem: normalizeEmblem(parsed.frontEmblem, localRefined.frontEmblem),
          backEmblem: normalizeEmblem(parsed.backEmblem, localRefined.backEmblem),
          finish: METAL_FINISHES[parsed.finish] ? parsed.finish : localRefined.finish,
          shape: ['round', 'shield', 'star', 'dogtag', 'hexagon'].includes(parsed.shape) ? parsed.shape : localRefined.shape,
          edgeStyle: ['rope', 'reeded', 'diamond', 'flat'].includes(parsed.edgeStyle) ? parsed.edgeStyle : localRefined.edgeStyle,
          aiSummary: typeof parsed.aiSummary === 'string' && parsed.aiSummary.trim() ? parsed.aiSummary : localRefined.aiSummary,
        },
        instruction,
        partId
      ),
      usedCloudAI: true,
    };
  } catch {
    return { spec: localRefined, usedCloudAI: false };
  }
}
