import { z } from 'astro/zod';

export const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const id = z.string().regex(ID_PATTERN);

export const SHAPE_KINDS = [
  'usb-micro', 'usb-mini', 'usb-b', 'usb-c', 'usb-a', 'usb-a-stack', 'barrel-jack', 'hdmi', 'hdmi-mini', 'hdmi-micro',
  'rj45', 'audio-jack', 'microsd', 'fpc', 'jst', 'ufl', 'sma', 'vga', 'jumper', 'chip', 'chip-leaded', 'chip-soic',
  'chip-dip', 'chip-lid', 'module', 'can', 'antenna', 'regulator', 'crystal', 'crystal-smd', 'capacitor-can', 'capacitor',
  'inductor', 'diode', 'fuse', 'button', 'button-side', 'switch', 'led', 'led-rgb', 'display', 'seven-segment', 'speaker',
  'microphone', 'camera', 'pad', 'box',
] as const;
export const HEADER_STYLES = [
  'male-down', 'male-up', 'male-both', 'female-up', 'female-side', 'male-side', 'castellated', 'holes', 'edge', 'smt-pad', 'socket',
] as const;
const face = z.enum(['top', 'bottom']);
const colour = z.string().regex(/^#[0-9A-Fa-f]{6}$/);
const srcKeys = z.array(z.string());
/** A length that must be more than zero: a pitch, a width, a diameter. */
const size = z.number().positive();

const category = z.enum(['power', 'ground', 'digital', 'analog', 'bus', 'control', 'nc']);
const warningLevel = z.enum(['careful', 'do-not-use']);
const busKind = z.enum(['i2c', 'spi', 'serial', 'can', 'i2s', 'usb', 'debug']);
const tagId = z.enum(['analog-in', 'touch', 'dac', 'input-only', 'pwm', 'interrupt', '5v-tolerant']);
const sourceKind = z.enum([
  'product-page', 'user-guide', 'datasheet', 'schematic', 'pinout',
  'dimensions', 'code', 'reference', 'repository', 'other',
]);

const source = z.object({
  key: id,
  label: z.string(),
  publisher: z.string(),
  url: z.string().startsWith('https://'),
  kind: sourceKind,
});

const pin = z.object({
  id,
  name: z.string(),
  printed: z.string().optional(),
  code: z.string().optional(),
  type: z.enum(['P', 'G', 'I', 'O', 'I/O']).optional(),
  span: z.number().int().min(1).optional(),
  category,
  buses: z
    .array(z.object({ bus: busKind, role: z.string(), signal: z.string().optional(), default: z.boolean().optional() }))
    .optional(),
  tags: z.array(z.object({ id: tagId, limited: z.boolean().optional() })).optional(),
  functions: z.array(z.string()).optional(),
  warning: z.object({ level: warningLevel, text: z.string() }).optional(),
  note: z.string().optional(),
  sharedWith: z.array(z.string()).optional(),
  src: srcKeys,
});

const header = z.object({
  id,
  label: z.string(),
  title: z.string(),
  axis: z.enum(['x', 'z']),
  origin: z.object({ x: z.number(), z: z.number() }),
  pitch: size,
  step: z.union([z.literal(1), z.literal(-1)]),
  // The number printed beside the header's first pin (default 1): 21 where a row of 40 is drawn as two headers.
  firstNumber: z.number().int().min(1).optional(),
  rows: z.union([z.literal(1), z.literal(2)]).optional(),
  rowPitch: size.optional(),
  rowStep: z.union([z.literal(1), z.literal(-1)]).optional(),
  order: z.enum(['zigzag', 'by-row']).optional(),
  face: face.optional(),
  style: z.enum(HEADER_STYLES),
  pins: z.array(pin).min(1),
});

const shape = z.object({
  kind: z.enum(SHAPE_KINDS),
  face: face.optional(),
  x: z.number(),
  z: z.number(),
  w: size,
  d: size,
  // 0 is a flat shape, such as a pad.
  h: z.number().min(0),
  // Right angles only: the recipe allows no others and the flat drawing cannot turn a shape by any other.
  rot: z.number().multipleOf(90, 'rot must be a multiple of 90').optional(),
  label: z.string().optional(),
  overhang: z.boolean().optional(),
  // A seven-segment display's number of digits; without it, the viewer works it out from the size.
  digits: z.number().int().min(1).optional(),
});

const part = z.object({
  id,
  name: z.string(),
  partNumber: z.string().optional(),
  summary: z.string(),
  body: z.array(z.string()).optional(),
  facts: z.array(z.tuple([z.string(), z.string()])).optional(),
  pins: z.array(z.string()).optional(),
  tryIt: z.string().optional(),
  shapes: z.array(shape).optional(),
  src: srcKeys,
});

const watchOut = z.object({
  id,
  title: z.string(),
  text: z.string(),
  badge: z.union([category, warningLevel, z.literal('note')]),
  badgeLabel: z.string().optional(),
  pins: z.array(z.string()).optional(),
});

const limitRow = z.object({
  parameter: z.string(),
  min: z.string().optional(),
  typ: z.string().optional(),
  max: z.string().optional(),
  unit: z.string(),
  src: srcKeys,
  note: z.string().optional(),
});

export const boardSchema = z.object({
  id,
  name: z.string(),
  maker: z.string(),
  provenance: z.enum(['maker', 'community']).default('maker'),
  provenanceNote: z.string().optional(),
  // At least one: the board page's breadcrumb links to the first family.
  families: z.array(z.string()).min(1),
  kind: z.enum(['mcu', 'sbc', 'fpga']),
  variant: z.string().optional(),
  summary: z.string(),
  aliases: z.array(z.string()),
  facts: z.array(z.object({ label: z.string(), src: srcKeys })),
  cardFacts: z.tuple([z.string(), z.string(), z.string()]),
  filters: z.object({
    logic: z.enum(['3.3', '5']),
    wireless: z.array(z.enum(['wifi', 'bluetooth', 'lora', '802154'])),
    shape: z.array(z.enum(['breadboard', 'uno-shield', 'hat-40', 'feather', 'nano', 'pmod'])),
    core: z.string(),
    armCortex: z.boolean(),
    linux: z.boolean(),
  }),
  appearance: z.object({ mask: colour, silk: colour, pad: colour }),
  size: z.object({ x: size, z: size, t: size }),
  outline: z.discriminatedUnion('type', [
    z.object({ type: z.literal('rounded-rect'), radius: z.number().min(0) }),
    z.object({ type: z.literal('polygon'), points: z.array(z.tuple([z.number(), z.number()])).min(3) }),
  ]),
  headers: z.array(header),
  holes: z.array(z.object({ x: z.number(), z: z.number(), d: size })).optional(),
  tagFootnote: z.string().optional(),
  pinIntro: z.string(),
  watchOuts: z.array(watchOut),
  limits: z.object({
    absoluteMax: z.array(limitRow),
    recommended: z.array(limitRow),
    drive: z.array(limitRow),
    driveNote: z.string().optional(),
    note: z.string().optional(),
  }),
  features: z.array(z.string()),
  parts: z.array(part),
  conflicts: z.array(z.object({ topic: z.string(), text: z.string() })),
  sources: z.array(source),
  checkedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  modelNote: z.string(),
});

export type Category = z.infer<typeof category>;
export type WarningLevel = z.infer<typeof warningLevel>;
export type BusKind = z.infer<typeof busKind>;
export type TagId = z.infer<typeof tagId>;
export type SourceKind = z.infer<typeof sourceKind>;
export type Source = z.infer<typeof source>;
export type Pin = z.infer<typeof pin>;
export type Header = z.infer<typeof header>;
export type Shape = z.infer<typeof shape>;
export type Part = z.infer<typeof part>;
export type WatchOut = z.infer<typeof watchOut>;
export type LimitRow = z.infer<typeof limitRow>;
export type Board = z.infer<typeof boardSchema>;
export type ShapeKind = (typeof SHAPE_KINDS)[number];
export type HeaderStyle = (typeof HEADER_STYLES)[number];
