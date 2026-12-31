import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

/**
 * Case studies are the core content unit of the site. The schema encodes
 * the case-study template from CLAUDE.md so every entry carries the same
 * structure — the content model is part of the design system.
 */
const caseStudies = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/case-studies" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      client: z.string(),
      summary: z.string().max(280),
      role: z.string(),
      timeline: z.string().optional(),
      /** Where the project stands, for work that is not finished. */
      status: z.string().optional(),
      team: z.string().optional(),
      tools: z.array(z.string()),
      tags: z
        .array(z.enum(["product-design", "design-systems", "motion-emerging-tech"]))
        .min(1),
      /** One-line outcome, shown in a callout under the body. */
      outcome: z.string(),
      /** Lead image: on the card, and at the top of the case study. */
      cover: image().optional(),
      coverAlt: z.string().optional(),
      /** Card-only wording, where it differs from the case study's own. */
      card: z
        .object({
          eyebrow: z.string().optional(),
          summary: z.string().max(280).optional(),
          tagLabel: z.string().optional(),
        })
        .optional(),
      /** Featured entries surface on Home. */
      featured: z.boolean().default(false),
      /** Enterprise work pending NDA review renders with a disclosure note. */
      nda: z.boolean().default(false),
      /** Sort order on the Work index (lower first). */
      order: z.number().default(99),
      /** Drafts are not built. */
      draft: z.boolean().default(false),
    }),
});

export const collections = { caseStudies };
