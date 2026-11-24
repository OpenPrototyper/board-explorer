import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { boardSchema, ID_PATTERN } from './schema/board';

const id = z.string().regex(ID_PATTERN);

const boards = defineCollection({
  // One folder per board; the folder name is the entry id.
  loader: glob({ base: './boards', pattern: '*/board.json', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: boardSchema,
});

const families = defineCollection({
  loader: file('src/data/families.json'),
  schema: z.object({ id, name: z.string(), blurb: z.string(), mask: z.string().regex(/^#[0-9A-Fa-f]{6}$/) }),
});

const makers = defineCollection({
  loader: file('src/data/makers.json'),
  schema: z.object({ id, name: z.string() }),
});

export const collections = { boards, families, makers };
