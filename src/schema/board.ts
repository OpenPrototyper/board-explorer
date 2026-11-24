import { z } from 'astro/zod';

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const colour = z.string().regex(/^#[0-9A-Fa-f]{6}$/);
const srcKeys = z.array(z.string());

const category = z.enum(['power', 'ground', 'digital', 'analog', 'bus', 'control']);
const warningLevel = z.enum(['careful', 'do-not-use']);
const busKind = z.enum(['i2c', 'spi', 'serial']);
const tagId = z.enum(['analog-in', 'touch', 'dac', 'input-only', 'pwm']);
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
  pitch: z.number(),
  step: z.union([z.literal(1), z.literal(-1)]),
  style: z.enum(['male-down', 'female-up', 'castellated']),
  pins: z.array(pin),
});

const shape = z.object({
  kind: z.string(),
  x: z.number(),
  z: z.number(),
  w: z.number(),
  d: z.number(),
  h: z.number(),
  rot: z.number().optional(),
  label: z.string().optional(),
  overhang: z.boolean().optional(),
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
  families: z.array(z.string()),
  kind: z.enum(['mcu', 'sbc', 'fpga']),
  variant: z.string().optional(),
  summary: z.string(),
  aliases: z.array(z.string()),
  facts: z.array(z.object({ label: z.string(), src: srcKeys })),
  cardFacts: z.tuple([z.string(), z.string(), z.string()]),
  filters: z.object({
    logic: z.enum(['3.3', '5']),
    wireless: z.array(z.enum(['wifi', 'bluetooth'])),
    shape: z.array(z.enum(['breadboard', 'uno-shield', 'hat-40'])),
    core: z.string(),
    armCortex: z.boolean(),
    linux: z.boolean(),
  }),
  appearance: z.object({ mask: colour, silk: colour, pad: colour }),
  size: z.object({ x: z.number(), z: z.number(), t: z.number() }),
  outline: z.union([
    z.object({ type: z.literal('rounded-rect'), radius: z.number() }),
    z.object({ type: z.literal('polygon'), points: z.array(z.tuple([z.number(), z.number()])) }),
  ]),
  headers: z.array(header),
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
