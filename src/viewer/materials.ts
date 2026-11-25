import * as THREE from 'three';
import { KEY } from '../lib/key';
import type { ViewerModel } from '../lib/viewer-model';
import type { Category, WarningLevel } from '../schema/board';

/** Page colours the viewer needs, read from the page's CSS custom properties by the caller. */
export interface Theme { stage: string; text: string; highlight: string }

/**
 * The shared materials of one viewer. Builders use these instances and never make their own (a printed label's
 * material is the one exception). The assembler (scene.ts) then gives every part its own copies, so one part can
 * glow alone; the scene's dispose walk frees those copies, and `dispose` frees these and the cached ones. Colours
 * are hex strings in sRGB; three.js converts them to its linear working space.
 */
export type Materials = {
  /** Solder mask, the board's own colour. */
  mask: THREE.MeshStandardMaterial;
  /** Silkscreen, the board's own colour. */
  silk: THREE.MeshStandardMaterial;
  /** The board's own pad finish (`appearance.pad`), for plated holes, castellations and pads. */
  pad: THREE.MeshStandardMaterial;
  padTin: THREE.MeshStandardMaterial;
  padGold: THREE.MeshStandardMaterial;
  plasticBlack: THREE.MeshStandardMaterial;
  plasticWhite: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
  metalDark: THREE.MeshStandardMaterial;
  chipBody: THREE.MeshStandardMaterial;
  chipMark: THREE.MeshStandardMaterial;
  /** A clear LED lens. */
  lens: THREE.MeshPhysicalMaterial;
  /** Dark display or camera glass. */
  glass: THREE.MeshPhysicalMaterial;
  /** The yellow of a Careful ring; the ring itself is geometry. */
  careful: THREE.MeshStandardMaterial;
  /** Hover and selection rings in the page's highlight colour, unlit so they read from any side. */
  highlight: THREE.MeshBasicMaterial;
  /**
   * Invisible pick targets: the raycaster still hits them, but they draw nothing (handoff brief, gotcha 6).
   * Marked `userData.invisible`, so highlight code skips them.
   */
  pick: THREE.MeshBasicMaterial;
  /**
   * A pin marker's fill: the colour-key colour of its category, or a light neutral for control and nc.
   * A Careful pin keeps its category colour (its yellow ring is extra geometry); a Do not use pin's dashed
   * ring is drawn in the silk colour, as the flat pinout does. One cached instance per pair.
   */
  keyColour(category: Category, warning?: WarningLevel): THREE.MeshStandardMaterial;
  /**
   * A see-through copy of a marker's material, for a pin out of focus: opacity FADED, no depth writes, so it never
   * hides what is behind it. One cached copy per material.
   */
  faded(material: THREE.Material): THREE.Material;
  /**
   * A glowing copy of a marker's material, for a pin in focus: its own colour given off as light (LIT_GLOW), so a
   * beginner finds it at a glance. It writes no depth: grown markers overlap their neighbours, and drawn after the
   * rest of the scene (the caller sets the render order) the overlaps resolve by draw order, without flicker.
   * One cached copy per material.
   */
  lit(material: THREE.Material): THREE.Material;
  /** Frees every material here, the cached key colours, faded and glowing copies included. */
  dispose(): void;
};

/** How visible a pin marker out of focus stays. */
export const FADED = 0.14;
/** How strongly a marker in focus gives off its own colour. */
export const LIT_GLOW = 0.9;
/** Careful, from the colour key (global constraints); key.ts carries the five categories only. */
const CAREFUL = '#FFD43B';
/** Control and nc pins: the flat pinout's plain pad fill. */
const PLAIN = '#E9EDF5';

function std(name: string, color: string, roughness: number, metalness: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ name, color, roughness, metalness });
}

export function makeMaterials(appearance: ViewerModel['appearance'], theme: Theme): Materials {
  const keyed = new Map<string, THREE.MeshStandardMaterial>();
  const faint = new Map<THREE.Material, THREE.Material>();
  const glowing = new Map<THREE.Material, THREE.Material>();
  const m: Materials = {
    mask: std('mask', appearance.mask, 0.55, 0),
    silk: std('silk', appearance.silk, 0.8, 0),
    pad: std('pad', appearance.pad, 0.35, 0.9),
    padTin: std('padTin', '#C9CDD1', 0.4, 0.9),
    padGold: std('padGold', '#E0AC45', 0.3, 1),
    plasticBlack: std('plasticBlack', '#101113', 0.75, 0.05),
    plasticWhite: std('plasticWhite', '#F1EFE8', 0.5, 0),
    metal: std('metal', '#D3D6DA', 0.22, 1),
    metalDark: std('metalDark', '#7A8088', 0.45, 1),
    chipBody: std('chipBody', '#1B1C20', 0.6, 0.1),
    chipMark: std('chipMark', '#C4C9D0', 0.7, 0),
    lens: new THREE.MeshPhysicalMaterial({
      name: 'lens', color: '#F3F5F7', roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, transparent: true, opacity: 0.85,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      name: 'glass', color: '#0D1117', roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03,
    }),
    careful: std('careful', CAREFUL, 0.6, 0),
    highlight: new THREE.MeshBasicMaterial({ name: 'highlight', color: theme.highlight, side: THREE.DoubleSide }),
    pick: Object.assign(new THREE.MeshBasicMaterial({ name: 'pick', transparent: true, opacity: 0, colorWrite: false, depthWrite: false }), {
      userData: { invisible: true },
    }),
    keyColour(category, warning) {
      const id = `${category}:${warning ?? 'none'}`;
      let mat = keyed.get(id);
      if (!mat) {
        const colour = warning === 'do-not-use' ? appearance.silk : (KEY.find((k) => k.id === category)?.color ?? PLAIN);
        mat = std(`key:${id}`, colour, 0.6, 0);
        keyed.set(id, mat);
      }
      return mat;
    },
    faded(material) {
      let f = faint.get(material);
      if (!f) {
        f = material.clone();
        f.name = `${material.name}:faded`;
        Object.assign(f, { transparent: true, opacity: FADED, depthWrite: false });
        faint.set(material, f);
      }
      return f;
    },
    lit(material) {
      let g = glowing.get(material);
      if (!g) {
        g = material.clone();
        g.name = `${material.name}:lit`;
        const s = g as THREE.MeshStandardMaterial;
        if (s.emissive) {
          s.emissive.copy(s.color);
          s.emissiveIntensity = LIT_GLOW;
        }
        g.depthWrite = false;
        glowing.set(material, g);
      }
      return g;
    },
    dispose() {
      for (const v of Object.values(m)) if ((v as THREE.Material).isMaterial) (v as THREE.Material).dispose();
      for (const v of [...keyed.values(), ...faint.values(), ...glowing.values()]) v.dispose();
      keyed.clear();
      faint.clear();
      glowing.clear();
    },
  };
  return m;
}
