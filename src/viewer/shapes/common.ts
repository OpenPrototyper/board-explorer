import * as THREE from 'three';

/*
 * Helpers every shape builder shares.
 */

/** Marks, contacts and printed areas stand this far proud of the face they sit on, enough to never flicker. */
export const PROUD = 0.02;

/** A mesh of `geo` in `mat`, moved to (x, y, z) inside its builder's group. */
export function at(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  return mesh;
}
