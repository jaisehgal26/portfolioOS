export const GITHUB_USER = "jaisehgal26";
export const CONTRIBUTION_DAYS = 90;

export interface ContributionDay {
  /** YYYY-MM-DD */
  date: string;
  count: number;
  /** GitHub's colour step, from 0 (none) to 4 (most). */
  level: number;
}

const DAY = /data-date="([\d-]+)" id="([\w-]+)" data-level="(\d)"/g;
const COUNT = /for="([\w-]+)"[^>]*>(\d+) contributions?/g;

/** Reads the latest days from GitHub's public profile HTML; its JSON API needs a token for this. */
export function parseContributions(html: string): ContributionDay[] {
  const counts = new Map([...html.matchAll(COUNT)].map(([, id, count]) => [id, Number(count)]));
  return [...html.matchAll(DAY)]
    .map(([, date, id, level]) => ({ date, count: counts.get(id) ?? 0, level: Number(level) }))
    // The table is ordered by weekday, not by date.
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-CONTRIBUTION_DAYS);
}
