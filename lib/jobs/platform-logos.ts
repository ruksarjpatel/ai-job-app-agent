export type PlatformKey = "greenhouse" | "lever" | "wellfound" | "workable"

export interface PlatformConfig {
  id: PlatformKey | string
  name: string
  logo: string
  description: string
  initials: string
}

export const PLATFORM_CONFIGS: Record<PlatformKey, PlatformConfig> = {
  greenhouse: {
    id: "greenhouse",
    name: "Greenhouse",
    logo: "/logos/greenhouse.svg",
    description: "Tech & scale-up boards",
    initials: "GH",
  },
  lever: {
    id: "lever",
    name: "Lever",
    logo: "/logos/lever.svg",
    description: "Fast-growing companies",
    initials: "LV",
  },
  wellfound: {
    id: "wellfound",
    name: "Wellfound",
    logo: "/logos/wellfound.svg",
    description: "Startups & tech roles",
    initials: "WF",
  },
  workable: {
    id: "workable",
    name: "Workable",
    logo: "/logos/workable.svg",
    description: "Global career pages",
    initials: "WK",
  },
}

export function getPlatformConfig(platformName: string): PlatformConfig {
  const key = (platformName || "").toLowerCase().trim() as PlatformKey
  if (PLATFORM_CONFIGS[key]) {
    return PLATFORM_CONFIGS[key]
  }

  return {
    id: key,
    name: platformName,
    logo: `/logos/${key}.svg`,
    description: "Job Platform",
    initials: (platformName || "JB").trim().slice(0, 2).toUpperCase() || "JB",
  }
}

export function getPlatformLogo(platformName: string): string {
  return getPlatformConfig(platformName).logo
}

export function getPlatformInitials(platformName: string): string {
  return getPlatformConfig(platformName).initials
}