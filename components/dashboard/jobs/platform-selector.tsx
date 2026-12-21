"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"
import { PLATFORM_CONFIGS, getPlatformConfig } from "@/lib/jobs/platform-logos"

export const PLATFORMS = [
  PLATFORM_CONFIGS.greenhouse,
  PLATFORM_CONFIGS.lever,
  PLATFORM_CONFIGS.workable,
  PLATFORM_CONFIGS.wellfound,
]

interface PlatformSelectorProps {
  selectedPlatforms: string[]
  onSelectionChange: (platforms: string[]) => void
}

function PlatformLogoImg({
  name,
  logoSrc,
  initials,
}: {
  name: string
  logoSrc: string
  initials: string
}) {
  const [hasError, setHasError] = React.useState(false)

  if (hasError) {
    return (
      <span className="text-[11px] font-bold text-neutral-800 dark:text-neutral-200">
        {initials}
      </span>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logoSrc}
      alt={`${name} logo`}
      onError={() => setHasError(true)}
      className="size-full object-contain"
    />
  )
}

export function PlatformSelector({ selectedPlatforms, onSelectionChange }: PlatformSelectorProps) {
  const togglePlatform = (id: string) => {
    if (selectedPlatforms.includes(id)) {
      if (selectedPlatforms.length === 1) return // Keep at least one selected
      onSelectionChange(selectedPlatforms.filter((p) => p !== id))
    } else {
      onSelectionChange([...selectedPlatforms, id])
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          Target Job Platforms
        </h2>
        <span className="text-xs text-neutral-500">
          {selectedPlatforms.length} of {PLATFORMS.length} selected
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PLATFORMS.map((platform) => {
          const isSelected = selectedPlatforms.includes(platform.id)
          const config = getPlatformConfig(platform.id)
          return (
            <button
              key={platform.id}
              type="button"
              onClick={() => togglePlatform(platform.id)}
              className={cn(
                "relative flex flex-col items-start justify-between rounded-xl border p-3.5 text-left transition-all duration-200",
                "hover:border-primary/50 hover:bg-neutral-50 dark:hover:bg-neutral-800/50",
                isSelected
                  ? "border-primary bg-primary/5 shadow-2xs dark:bg-primary/10"
                  : "border-neutral-200/80 bg-card dark:border-neutral-800"
              )}
            >
              <div className="flex w-full items-center justify-between">
                <div className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100 p-1 text-xs font-bold text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200">
                  <PlatformLogoImg
                    name={config.name}
                    logoSrc={config.logo}
                    initials={config.initials}
                  />
                </div>
                {isSelected && (
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    strokeWidth={2}
                    className="size-4 shrink-0 text-primary"
                  />
                )}
              </div>
              <div className="mt-3">
                <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                  {config.name}
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {config.description}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

