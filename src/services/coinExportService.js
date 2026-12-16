import * as THREE from 'three';

const VAULT_STORAGE_KEY = 'frontline_3d_vault_v1';
const GEMINI_KEY_STORAGE = 'frontline_3d_gemini_key';

export function loadVaultDesigns() {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveVaultDesigns(designs) {
  try {
    localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(designs.slice(0, 12)));
  } catch {
    // ignore quota errors
  }
}

export function loadGeminiApiKey() {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveGeminiApiKey(key) {
  try {
    localStorage.setItem(GEMINI_KEY_STORAGE, key);
  } catch {
    // ignore storage errors
  }
}

export function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export function exportCoinObj(rootObject, filename) {
  let objContent = '# Frontline Coins USA 3D Coin Studio Export\n';
  let vOffset = 1;
  let vnOffset = 1;

  rootObject.updateMatrixWorld(true);
  rootObject.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || child instanceof THREE.InstancedMesh) return;
    const geom = child.geometry;
    const pos = geom.attributes.position;
    if (!pos) return;
    const norm = geom.attributes.normal;
    const matWorld = child.matrixWorld;
    const normMat = new THREE.Matrix3().getNormalMatrix(matWorld);
    const vec = new THREE.Vector3();
    const nVec = new THREE.Vector3();

    objContent += `o ${child.name || 'coin_part'}\n`;
    for (let i = 0; i < pos.count; i++) {
      vec.fromBufferAttribute(pos, i).applyMatrix4(matWorld);
      objContent += `v ${vec.x.toFixed(5)} ${vec.y.toFixed(5)} ${vec.z.toFixed(5)}\n`;
    }
    if (norm) {
      for (let i = 0; i < norm.count; i++) {
        nVec.fromBufferAttribute(norm, i).applyMatrix3(normMat).normalize();
        objContent += `vn ${nVec.x.toFixed(5)} ${nVec.y.toFixed(5)} ${nVec.z.toFixed(5)}\n`;
      }
    }
    const idx = geom.index;
    const count = idx ? idx.count : pos.count;
    for (let i = 0; i < count; i += 3) {
      const a = (idx ? idx.getX(i) : i) + vOffset;
      const b = (idx ? idx.getX(i + 1) : i + 1) + vOffset;
      const c = (idx ? idx.getX(i + 2) : i + 2) + vOffset;
      if (norm) {
        const na = (idx ? idx.getX(i) : i) + vnOffset;
        const nb = (idx ? idx.getX(i + 1) : i + 1) + vnOffset;
        const nc = (idx ? idx.getX(i + 2) : i + 2) + vnOffset;
        objContent += `f ${a}//${na} ${b}//${nb} ${c}//${nc}\n`;
      } else {
        objContent += `f ${a} ${b} ${c}\n`;
      }
    }
    vOffset += pos.count;
    if (norm) vnOffset += norm.count;
  });

  const blob = new Blob([objContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  downloadDataUrl(url, filename);
  URL.revokeObjectURL(url);
}
