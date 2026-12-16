// The order the project pages follow each other in — the same order the
// cards run in on the home page (SelectedWorks.tsx's PROJECTS). Only the
// projects that have a page of their own; "Next" on the last one wraps
// around to the first.
export const PROJECT_ORDER = ["beacon", "robotics", "documentary", "monday"] as const;

export type ProjectSlug = (typeof PROJECT_ORDER)[number];

export function nextProject(current: ProjectSlug): ProjectSlug {
  return PROJECT_ORDER[(PROJECT_ORDER.indexOf(current) + 1) % PROJECT_ORDER.length];
}
