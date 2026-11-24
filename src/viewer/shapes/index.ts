import type * as THREE from 'three';
import { SHAPE_KINDS, type ShapeKind } from '../../schema/board';
import type { Materials } from '../materials';
import { SMALL } from './small';
import { SOCKETS } from './sockets';

/**
 * Builds one part from its size. The group stands on y = 0, centred on its footprint: `w` along x, `d` along
 * z, `h` up, its front (the opening a plug goes into) toward +x. It uses the shared materials it is given and
 * never positions itself; `placeShape` does that.
 */
export type Builder = (s: { w: number; d: number; h: number; label?: string }, m: Materials) => THREE.Group;

const BUILT: Partial<Record<ShapeKind, Builder>> = { ...SOCKETS, ...SMALL };

/** One builder per shape name. Names without their own builder yet (task 4) draw as a plain `box`. */
export const BUILDERS = Object.fromEntries(SHAPE_KINDS.map((k) => [k, BUILT[k] ?? SMALL.box])) as Record<ShapeKind, Builder>;
