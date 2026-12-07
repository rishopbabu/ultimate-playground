import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// PLAN §7. v2 fields are optional-with-defaults so old lessons stay valid (§17.1 contract 2).
const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    track: z.enum(['frontend-web', 'dsa', 'system-design', 'ios-swift', 'ios-swiftui', 'android-kotlin', 'react-native', 'flutter', 'backend-fastapi', 'backend-sql']),
    level: z.enum(['L0', 'L1', 'L2', 'L3', 'L4', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'S0', 'S1', 'S2', 'S3', 'S4', 'S5']), // additive: DSA D*, System Design S* ladders
    module: z.string(),
    order: z.number().int(),
    estMinutes: z.number().int().max(25),
    prerequisites: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    runner: z.enum(['html', 'js', 'pyodide', 'react', 'fastapi', 'sql', 'none']).default('none'),
    schemaVersion: z.literal(2).default(2),
    status: z.enum(['draft', 'preview', 'stable', 'deprecated']).default('draft'),
    visuals: z.array(z.string()).default([]),
    playables: z.array(z.string()).default([]),
    visualExemption: z.string().optional(),
  }),
});

// PLAN §13.1. Tests are append-only: add new ones with a bumped revision, never edit existing ones (§17.8).
const problems = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/problems' }),
  schema: z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    schemaVersion: z.literal(2).default(2),
    revision: z.number().int().min(1),
    status: z.enum(['draft', 'preview', 'stable', 'deprecated']).default('draft'),
    title: z.string(),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    level: z.enum(['D0', 'D1', 'D2', 'D3', 'D4', 'D5']),
    topics: z.array(z.string()),
    tier: z.number().int().optional(),
    patterns: z.array(z.string()).default([]),
    statement: z.string(),
    constraints: z.array(z.string()).default([]),
    examples: z.array(z.object({ input: z.string(), output: z.string(), note: z.string().optional() })).min(1),
    signature: z.object({ name: z.string(), params: z.array(z.object({ name: z.string(), type: z.string() })), returns: z.string(), methods: z.array(z.string()).default([]) }),
    compareMode: z.enum(['exact', 'unordered', 'unordered-deep']).default('exact'),
    tests: z.array(z.object({ input: z.record(z.string(), z.unknown()), expected: z.unknown() })).min(6),
    hints: z.array(z.string()).length(4),
    approaches: z.array(z.object({ name: z.string(), time: z.string(), space: z.string(), explanation: z.string() })).min(1),
    realWorld: z.array(z.string()).min(3),
    followUps: z.array(z.string()).default([]),
  }),
});

const quizzes = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/quizzes' }),
  schema: z.object({
    lesson: z.string(),
    schemaVersion: z.literal(2).default(2),
    questions: z.array(z.object({
      id: z.string(),
      type: z.literal('single'),
      difficulty: z.enum(['easy', 'medium', 'hard']).default('easy'),
      prompt: z.string(),
      options: z.array(z.object({ id: z.string(), text: z.string(), correct: z.boolean().optional(), why: z.string().optional() })).min(2)
        .refine((o) => o.filter((x) => x.correct).length === 1, 'exactly one correct option')
        .refine((o) => o.every((x) => x.correct || x.why), 'every wrong option needs a `why`'),
      explanation: z.string(),
    })).min(5),
  }),
});

// Capstone projects: a brief (MDX body), requirements, a self-review rubric and a starter for the playground.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    track: z.enum(['frontend-web', 'dsa', 'system-design', 'backend-fastapi', 'backend-sql']),
    level: z.enum(['L1', 'L2', 'L3']),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
    estHours: z.number(),
    schemaVersion: z.literal(2).default(2),
    status: z.enum(['draft', 'preview', 'stable', 'deprecated']).default('draft'),
    summary: z.string(),
    prerequisites: z.array(z.string()).min(1),
    requirements: z.array(z.string()).min(5),
    stretch: z.array(z.string()).default([]),
    rubric: z.array(z.string()).min(5),
    // A web project starts from html/css/js files; a React project starts from one JSX file (additive: old projects stay valid)
    starter: z.union([z.object({ html: z.string(), css: z.string(), js: z.string() }), z.object({ jsx: z.string(), css: z.string().default('') }), z.object({ app: z.string(), tests: z.string(), acceptance: z.string() }), z.object({ sql: z.string(), setup: z.string(), presets: z.array(z.object({ label: z.string(), sql: z.string() })).default([]) }), z.object({ py: z.string(), presets: z.array(z.object({ label: z.string(), method: z.string(), path: z.string(), query: z.string().optional(), body: z.string().optional() })).default([]) })]),
  }),
});

export const collections = { lessons, problems, quizzes, projects };
