import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string(),
    description: z.string(),
    category: z.enum(['Scanning', 'QR Codes', 'Payments', 'Barcodes']),
    readingTime: z.string(),
    datePublished: z.string(),
    dateModified: z.string(),
    author: z.string().default('Rakibul Ariyan'),
    relatedTool: z.object({
      label: z.string(),
      href: z.string(),
      description: z.string(),
    }),
    relatedGuides: z.array(z.string()).default([]),
  }),
});

export const collections = { guides };
