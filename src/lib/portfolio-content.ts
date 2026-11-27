import { z } from "zod";
import contentText from "@/content/portfolio.txt?raw";

export const MAX_PROJECTS = 6;

const optionalUrl = z.union([
  z.literal(""),
  z.url().refine((url) => /^https?:\/\//i.test(url), "Use an http or https link"),
]).optional();

const timelineEntry = z.object({
  title: z.string(),
  organization: z.string(),
  dates: z.string(),
  url: optionalUrl,
});

const contentSchema = z.object({
  about: z.array(z.string()),
  researchInterests: z.array(z.string()),
  experience: z.array(timelineEntry),
  education: z.array(timelineEntry),
  projects: z.array(z.object({
    title: z.string(),
    description: z.string(),
    url: optionalUrl,
    linkLabel: z.string().default("View project →"),
  })).transform((projects) => projects.slice(0, MAX_PROJECTS)),
});

export type TimelineEntry = z.infer<typeof timelineEntry>;

export function parsePortfolioContent(text: string) {
  return contentSchema.parse(JSON.parse(text));
}

export const portfolioContent = parsePortfolioContent(contentText);