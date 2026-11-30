import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// PLAN §7. v2 fields are optional-with-defaults so old lessons stay valid (§17.1 contract 2).
const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    track: z.enum(['frontend-web', 'dsa', 'system-design', 'ios-swift', 'ios-swiftui', 'android-kotlin', 'react-native', 'flutter', 'backend-fastapi']),
    level: z.enum(['L0', 'L1', 'L2', 'L3', 'L4']),
    module: z.string(),
    order: z.number().int(),
    estMinutes: z.number().int().max(25),
    prerequisites: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    runner: z.enum(['html', 'js', 'pyodide', 'react', 'none']).default('none'),
    schemaVersion: z.literal(2).default(2),
    status: z.enum(['draft', 'preview', 'stable', 'deprecated']).default('draft'),
    visuals: z.array(z.string()).default([]),
    playables: z.array(z.string()).default([]),
  }),
});

export const collections = { lessons };
