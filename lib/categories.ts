export const CATEGORIES = ["project", "event", "certification"] as const;
export type Category = (typeof CATEGORIES)[number];

export const SECTIONS: Record<
  string,
  { category: Category; title: string; singular: string }
> = {
  projects: { category: "project", title: "Projects", singular: "Project" },
  events: { category: "event", title: "Events", singular: "Event" },
  certifications: {
    category: "certification",
    title: "Certifications",
    singular: "Certification",
  },
};

export function isCategory(v: unknown): v is Category {
  return typeof v === "string" && (CATEGORIES as readonly string[]).includes(v);
}
