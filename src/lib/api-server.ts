/**
 * Server-side reads of the backend's `/public/*` content, so programmes, team and jobs are in the HTML
 * that search engines and link previews see. Every request asks the API afresh (no Next data cache), so a
 * change saved in the admin shows on the next page load.
 *
 * Failures return undefined instead of throwing: the page still renders and the browser fetches the
 * content itself, exactly as before.
 */
import { API_BASE_URL, type Job, type Programme, type SiteEvent, type TeamMember } from "@/lib/api";

const TIMEOUT_MS = 4000;

async function getPublic<T>(path: string): Promise<T | undefined> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return response.ok ? ((await response.json()) as T) : undefined;
  } catch {
    return undefined;
  }
}

export const publicContent = {
  programmes: () => getPublic<Programme[]>("/public/programmes"),
  events: () => getPublic<SiteEvent[]>("/public/events"),
  teamMembers: () => getPublic<TeamMember[]>("/public/team-members"),
  jobs: () => getPublic<Job[]>("/public/jobs"),
};
