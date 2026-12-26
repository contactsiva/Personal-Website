import profileData from '@/data/profile.json';
import journeyData from '@/data/journey.json';
import researchData from '@/data/research.json';
import projectsData from '@/data/projects.json';
import publicationsData from '@/data/publications.json';
import teachingData from '@/data/teaching.json';
import achievementsData from '@/data/achievements.json';

/**
 * Single data-access layer for the portfolio.
 * To connect a visual admin dashboard, CMS API, or Git-based editor later,
 * replace these imports with API/content-collection loaders without editing UI components.
 */

export type ProfileData = typeof profileData;
export type JourneyData = typeof journeyData;
export type ResearchData = typeof researchData;
export type ProjectsData = typeof projectsData;
export type Publication = (typeof publicationsData)[number];
export type TeachingData = typeof teachingData;
export type AchievementsData = typeof achievementsData;

export function getProfile(): ProfileData {
  return profileData;
}

export function getVisibleSections() {
  return [...profileData.sections]
    .filter((section) => section.visible)
    .sort((a, b) => a.order - b.order);
}

export function getJourney(): JourneyData {
  return journeyData;
}

export function getResearch(): ResearchData {
  return researchData;
}

export function getProjects(): ProjectsData {
  return projectsData;
}

export function getPublications(): Publication[] {
  return [...publicationsData].sort((a, b) => b.year - a.year);
}

export function getTeaching(): TeachingData {
  return teachingData;
}

export function getAchievements(): AchievementsData {
  return achievementsData;
}

/**
 * Prefix root-relative public asset paths with Astro's configured `base`
 * so links and downloads work under subpaths like `/Personal-Website/`.
 */
export function withBase(path: string): string {
  if (!path || /^(https?:|mailto:|tel:|#|data:)/i.test(path)) {
    return path;
  }
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return `${base}${path.replace(/^\/+/, '')}`;
}
