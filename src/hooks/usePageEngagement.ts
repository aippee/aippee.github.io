import { useEffect } from "react";
import { track } from "@/lib/analytics";

const SCROLL_MILESTONES = [25, 50, 75, 100];
const TIME_MILESTONES = [15, 30, 60, 120, 300]; // seconds of active (visible-tab) time

/**
 * Engagement tracking for a landing page:
 * - "section-view": first time each [data-section] element is at least 40% visible
 * - "scroll-depth": 25/50/75/100% of the page reached
 * - "time-on-page": active time milestones (paused while the tab is hidden)
 * Each event fires at most once per page view.
 */
export const usePageEngagement = (page: string) => {
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    // Sections seen
    const seenSections = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const name = (entry.target as HTMLElement).dataset.section;
          if (!name || !entry.isIntersecting || seenSections.has(name)) continue;
          seenSections.add(name);
          track("section-view", { page, section: name });
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.4 },
    );
    document.querySelectorAll<HTMLElement>("[data-section]").forEach((el) => observer.observe(el));
    cleanups.push(() => observer.disconnect());

    // Scroll depth
    const hitDepths = new Set<number>();
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const pct = scrollable <= 0 ? 100 : ((window.scrollY + 1) / scrollable) * 100;
      for (const m of SCROLL_MILESTONES) {
        if (pct >= m && !hitDepths.has(m)) {
          hitDepths.add(m);
          track("scroll-depth", { page, depth: m });
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    cleanups.push(() => window.removeEventListener("scroll", onScroll));

    // Active time on page
    let activeSeconds = 0;
    let nextMilestone = 0;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      activeSeconds += 1;
      if (nextMilestone < TIME_MILESTONES.length && activeSeconds >= TIME_MILESTONES[nextMilestone]) {
        track("time-on-page", { page, seconds: TIME_MILESTONES[nextMilestone] });
        nextMilestone += 1;
      }
    }, 1000);
    cleanups.push(() => window.clearInterval(timer));

    return () => cleanups.forEach((fn) => fn());
  }, [page]);
};
