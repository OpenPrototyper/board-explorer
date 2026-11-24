import * as THREE from 'three';

/*
 * Shared geometry for the shape builders. Units are millimetres, y is up. `slab`, `box` and `cylinder`
 * stand on y = 0 and are centred on their footprint: w along x, d along z, h up (handoff brief, section 5).
 * `tube` is centred along x and keeps its cross-section's own y, so the caller lifts it.
 */

/** A w by d rectangle in the shape's own x-y plane, centred on the origin, corners rounded by r. */
export function roundedRect(w: number, d: number, r: number): THREE.Shape {
  const x = w / 2;
  const y = d / 2;
  // Keep the straight edges a hair longer than zero, so no two outline points coincide.
  const k = Math.min(Math.max(r, 0), Math.min(x, y) * 0.999);
  const s = new THREE.Shape();
  if (k < 1e-4) {
    s.moveTo(-x, -y);
    s.lineTo(x, -y);
    s.lineTo(x, y);
    s.lineTo(-x, y);
    s.closePath();
    return s;
  }
  s.moveTo(-x + k, -y);
  s.lineTo(x - k, -y);
  s.absarc(x - k, -y + k, k, -Math.PI / 2, 0, false);
  s.lineTo(x, y - k);
  s.absarc(x - k, y - k, k, 0, Math.PI / 2, false);
  s.lineTo(-x + k, y);
  s.absarc(-x + k, y - k, k, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + k);
  s.absarc(-x + k, -y + k, k, Math.PI, Math.PI * 1.5, false);
  return s;
}

/**
 * A block standing on y = 0: w along x, d along z, h up. `r` rounds the footprint's corners and `bevel`
 * softens every edge; neither changes the outside size. `segments` sets how finely the corners are drawn
 * (each quarter turn takes twice that many steps); small parts pass a low number to save triangles.
 */
export function slab(w: number, d: number, h: number, r = 0, bevel = 0, segments = 6): THREE.BufferGeometry {
  const b = Math.max(0, Math.min(bevel, w / 4, d / 4, h / 4));
  // The bevel grows the outline by b on every side, and grows a corner's radius by b too.
  const geo = new THREE.ExtrudeGeometry(roundedRect(w - 2 * b, d - 2 * b, Math.max(r - b, 0)), {
    depth: h - 2 * b,
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: segments,
  });
  // ExtrudeGeometry extrudes along +z from -b to h - b; stand it up along +y and lift it onto y = 0.
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, b, 0);
  return geo;
}

/** A plain block standing on y = 0: w along x, d along z, h up. */
export function box(w: number, d: number, h: number): THREE.BufferGeometry {
  return new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
}

/**
 * A hollow extrusion along x, from -length/2 to +length/2, for socket shells. Draw `outer` and `inner` as
 * seen from in front of the opening (from +x, looking toward -x): the shape's x runs along -z, its y is y.
 * Either winding works: three.js only fixes a hole's winding when the outer runs counter-clockwise, so
 * both are resampled here as outer counter-clockwise, hole clockwise. The caller's shapes are left untouched.
 */
export function tube(outer: THREE.Shape, inner: THREE.Shape, length: number): THREE.BufferGeometry {
  const SEGMENTS = 6;
  const wound = (s: THREE.Shape, clockwise: boolean) => {
    const pts = s.getPoints(SEGMENTS);
    return THREE.ShapeUtils.isClockWise(pts) === clockwise ? pts : pts.reverse();
  };
  const shape = new THREE.Shape(wound(outer, false));
  shape.holes.push(new THREE.Path(wound(inner, true)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, curveSegments: SEGMENTS });
  // Extrusion runs along +z; a quarter turn about y sends +z to +x (and the shape's x to -z).
  geo.rotateY(Math.PI / 2);
  geo.translate(-length / 2, 0, 0);
  return geo;
}

/** A cylinder of radius r standing on y = 0, its axis along y, h tall. */
export function cylinder(r: number, h: number): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(r, r, h, 24).translate(0, h / 2, 0);
}
