import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/posts',
    generateId: ({ entry }) => entry.replace(/\.md$/, '')
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    summary: z.string().default(''),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.string().default('Article'),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    draft: z.boolean().default(false)
  })
});

const paperAuthor = z.union([
  z.string(),
  z.object({
    name: z.string(),
    affil: z.array(z.number()).default([]),
    corresponding: z.boolean().default(false)
  })
]);

const paperAffiliation = z.union([
  z.string(),
  z.object({
    id: z.number(),
    name: z.string(),
    dept: z.string().default(''),
    country: z.string().default('')
  })
]);

const papers = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/papers',
    generateId: ({ entry }) => entry.replace(/\.md$/, '')
  }),
  schema: z.object({
    title: z.string(),
    abstract: z.string().default(''),
    authors: z.array(paperAuthor).default([]),
    affiliations: z.array(paperAffiliation).default([]),
    venue: z.string().default(''),
    venueType: z.string().optional(),
    year: z.coerce.number().optional(),
    doi: z.string().optional(),
    tags: z.array(z.string()).default([]),
    keywords: z.array(z.string()).default([]),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    figure: z.string().optional(),
    figureCaption: z.string().default(''),
    pdf: z.string().optional(),
    extra: z.array(z.string()).default([]),
    draft: z.boolean().default(false)
  })
});

export const collections = { posts, papers };
