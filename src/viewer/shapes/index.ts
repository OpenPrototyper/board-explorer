import type * as THREE from 'three';
import type { ShapeKind } from '../../schema/board';
import type { Materials } from '../materials';
import { CHIPS } from './chips';
import { SMALL } from './small';
import { SOCKETS } from './sockets';
import { UI } from './ui';

/**
 * Builds one part from its size. The group stands on y = 0, centred on its footprint: `w` along x, `d` along
 * z, `h` up, its front (the opening a plug goes into) toward +x. It uses the shared materials it is given and
 * never positions itself; `placeShape` does that. The one exception to shared materials is a printed `label`,
 * whose material (named "label") owns its canvas texture.
 */
export type Builder = (s: { w: number; d: number; h: number; label?: string; digits?: number }, m: Materials) => THREE.Group;

/** One builder per shape name. */
export const BUILDERS: Record<ShapeKind, Builder> = { ...SOCKETS, ...SMALL, ...CHIPS, ...UI };
