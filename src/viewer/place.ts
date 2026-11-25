import * as THREE from 'three';
import type { VShape } from '../lib/viewer-model';

/**
 * Puts a builder's group on the board and returns the holder it now sits in. The group must stand on
 * y = 0, centred on its footprint, with its front toward +x; it is added as a child, untransformed.
 *
 * Turn: `rot` swings the front from +x toward +z, so 0 → +x, 90 → +z, 180 → -x, 270 → -z, on either face.
 * three.js is right-handed with y up, so a positive rotation about y turns +x toward -z: `rot` 90 is a
 * rotation of -π/2 about y.
 *
 * Face: a top part stands on the board's top face, y = 0. A bottom part hangs from the bottom face,
 * y = -t, at the same x and z as its data (seen through the board from above). It is first turned half a
 * turn about its own front axis, x: its +y then points down and it hangs below the board, its front still
 * points along +x, and its local z is reversed. The yaw comes after, about the board's y axis, so the front
 * ends up exactly where it would on the top face. Both steps are rotations, never a mirror, so a marking on
 * the part's top, now facing down, reads correctly to someone looking from below.
 *
 * (The prototype flipped about z instead, which sends the front to -x; and with three.js's default Euler
 * order, XYZ, the yaw would act inside the flipped frame and send `rot` 90 to -z. Hence order YXZ, whose
 * matrix is Ry · Rx: the flip acts on the part first, the yaw second.)
 */
export function placeShape(object: THREE.Object3D, s: VShape, t: number): THREE.Group {
  const holder = new THREE.Group();
  const bottom = s.face === 'bottom';
  holder.position.set(s.x, bottom ? -t : 0, s.z);
  holder.rotation.set(bottom ? Math.PI : 0, (-s.rot * Math.PI) / 180, 0, 'YXZ');
  holder.add(object);
  return holder;
}
