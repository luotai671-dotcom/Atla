import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const faqSchema = z
  .array(
    z.object({
      question: z.string(),
      answer: z.string(),
    })
  )
  .optional();

const reviewSchema = z.object({
  title: z.string(),
  description: z.string(),
  brandSlug: z.string(),
  brandName: z.string(),
  primaryKeyword: z.string().optional(),
  directAnswer: z.string().optional(),
  publishDate: z.string(),
  updatedDate: z.string(),
  overallScore: z.number().min(0).max(10).nullable().optional(),
  verdict: z.string(),
  readingTime: z.string(),
  dimensions: z
    .array(
      z.object({
        label: z.string(),
        score: z.number().min(0).max(10),
      })
    )
    .optional(),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  tags: z.array(z.string()).default([]),
  faq: faqSchema,
});

const articleSchema = z.object({
  title: z.string(),
  description: z.string(),
  categoryLabel: z.string(),
  primaryKeyword: z.string().optional(),
  directAnswer: z.string().optional(),
  publishDate: z.string(),
  updatedDate: z.string(),
  readingTime: z.string(),
  tags: z.array(z.string()),
  featured: z.boolean().default(false),
  faq: faqSchema,
});

const guideSchema = z.object({
  title: z.string(),
  description: z.string(),
  section: z.enum(['rankings', 'free', 'oneyuan', 'budget', 'speedlab']),
  categoryLabel: z.string(),
  primaryKeyword: z.string(),
  secondaryKeywords: z.array(z.string()).default([]),
  directAnswer: z.string(),
  publishDate: z.string(),
  updatedDate: z.string(),
  readingTime: z.string(),
  tags: z.array(z.string()),
  faq: faqSchema,
});

export const collections = {
  guides: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/guides' }),
    schema: guideSchema,
  }),
  reviews: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/reviews' }),
    schema: reviewSchema,
  }),
  tutorials: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/tutorials' }),
    schema: articleSchema,
  }),
  tech: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/tech' }),
    schema: articleSchema,
  }),
  wiki: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/wiki' }),
    schema: articleSchema,
  }),
  aiTools: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/ai-tools' }),
    schema: articleSchema,
  }),
};
