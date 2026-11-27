import { describe, expect, it } from "vitest";
import contentText from "@/content/portfolio.txt?raw";
import { parsePortfolioContent } from "@/lib/portfolio-content";

describe("Editable portfolio content", () => {
  it("reads every editable section from the text file", () => {
    const content = parsePortfolioContent(contentText);
    expect(content.about.length).toBeGreaterThan(0);
    expect(content.about.every((paragraph) => paragraph.trim().length > 0)).toBe(true);
    expect(content.researchInterests.length).toBeGreaterThan(0);
    expect(content.researchInterests.every((interest) => interest.trim().length > 0)).toBe(true);
    for (const entry of [...content.experience, ...content.education]) {
      expect(entry.title.trim().length).toBeGreaterThan(0);
      expect(entry.organization.trim().length).toBeGreaterThan(0);
      expect(entry.dates.trim().length).toBeGreaterThan(0);
    }
    expect(content.projects.length).toBeLessThanOrEqual(6);
  });

  it("supports additions, edits, and removals in every editable section", () => {
    const original = parsePortfolioContent(contentText);
    const edited = {
      about: [...original.about.slice(1), "Test paragraph"],
      researchInterests: ["Test interest", ...original.researchInterests.slice(2)],
      experience: [{ title: "Test role", organization: "Test organization", dates: "Test dates", url: "" }],
      education: [],
      projects: [{ title: "Test project", description: "Test description", url: "" }],
    };
    const content = parsePortfolioContent(JSON.stringify(edited));
    expect(content.about.at(-1)).toBe("Test paragraph");
    expect(content.about).not.toContain(original.about[0]);
    expect(content.researchInterests[0]).toBe("Test interest");
    expect(content.researchInterests).not.toContain("Causal Inference");
    expect(content.experience[0]?.title).toBe("Test role");
    expect(content.experience).toHaveLength(1);
    expect(content.education).toEqual([]);
    expect(content.projects[0]?.title).toBe("Test project");
    expect(content.projects[0]?.url).toBe("");
    expect(content.projects).toHaveLength(1);
  });

  it("displays no more than six projects and preserves the first six in file order", () => {
    const original = parsePortfolioContent(contentText);
    const projects = Array.from({ length: 7 }, (_, index) => ({ title: `Test project ${index + 1}`, description: "Test" }));
    const content = parsePortfolioContent(JSON.stringify({ ...original, projects }));
    expect(content.projects).toHaveLength(6);
    expect(content.projects.map((project) => project.title)).toEqual([
      "Test project 1", "Test project 2", "Test project 3", "Test project 4", "Test project 5", "Test project 6",
    ]);
  });

  it("allows all editable lists to be emptied", () => {
    expect(parsePortfolioContent(JSON.stringify({ about: [], researchInterests: [], experience: [], education: [], projects: [] })))
      .toEqual({ about: [], researchInterests: [], experience: [], education: [], projects: [] });
  });

  it("rejects executable links in content", () => {
    const content = parsePortfolioContent(contentText);
    expect(() => parsePortfolioContent(JSON.stringify({ ...content, projects: [{ title: "Test", description: "Test", url: "javascript:alert(1)" }] }))).toThrow();
  });
});