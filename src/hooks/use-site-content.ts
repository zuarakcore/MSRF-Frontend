import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { api, type Job, type Programme, type SiteEvent, type TeamMember } from "@/lib/api";

// Always treat public content as stale, so a change saved in the admin shows on the next page view.
const STALE_TIME = 0;

// `initialData` is the copy the server rendered into the page (src/lib/api-server.ts), when it had one.

export const GALLERY_PAGE_SIZE = 24;

export function useProgrammes(initialData?: Programme[] | undefined) {
  return useQuery({
    queryKey: ["public", "programmes"],
    queryFn: api.programmes,
    initialData,
    staleTime: STALE_TIME,
  });
}

export function useEvents(initialData?: SiteEvent[] | undefined) {
  return useQuery({
    queryKey: ["public", "events"],
    queryFn: api.events,
    initialData,
    staleTime: STALE_TIME,
  });
}

export function useTeamMembers(initialData?: TeamMember[] | undefined) {
  return useQuery({
    queryKey: ["public", "team-members"],
    queryFn: api.teamMembers,
    initialData,
    staleTime: STALE_TIME,
  });
}

export function useGalleryCategories() {
  return useQuery({
    queryKey: ["public", "gallery-categories"],
    queryFn: api.galleryCategories,
    staleTime: STALE_TIME,
  });
}

/** `category` undefined means all categories. */
export function useGalleryItems(category?: string) {
  return useInfiniteQuery({
    queryKey: ["public", "gallery-items", category ?? null],
    queryFn: ({ pageParam }) =>
      api.galleryItems({ page: pageParam, pageSize: GALLERY_PAGE_SIZE, category }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.pages ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
    staleTime: STALE_TIME,
  });
}

export function useJobs(initialData?: Job[] | undefined) {
  return useQuery({ queryKey: ["public", "jobs"], queryFn: api.jobs, initialData, staleTime: STALE_TIME });
}
