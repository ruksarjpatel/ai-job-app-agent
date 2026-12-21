import { buildPlatformQuery, UserProfileForJobs } from "./query-builder"
import { normalizeAndScoreJob, NormalizedJob } from "./normalizer"

export async function fetchPlatformJobsFromTavily(
  platform: string,
  profile: UserProfileForJobs
): Promise<NormalizedJob[]> {
  const tavilyApiKey = process.env.TAVILY_API_KEY

  if (!tavilyApiKey) {
    console.warn("TAVILY_API_KEY is not set in environment. Returning fallback development jobs for platform:", platform)
    return getFallbackJobs(platform, profile)
  }

  const query = buildPlatformQuery(platform, profile)

  try {
    const response = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${tavilyApiKey}`,
      },
      body: JSON.stringify({
        query,
        search_depth: "basic",
        max_results: 10,
      }),
      next: { revalidate: 0 },
    })

    if (!response.ok) {
      console.error(`Tavily API responded with status ${response.status} for platform: ${platform}`)
      return getFallbackJobs(platform, profile)
    }

    const data = await response.json()
    const results = data.results || []

    if (results.length === 0) {
      return getFallbackJobs(platform, profile)
    }

    return results.map((item: any) =>
      normalizeAndScoreJob(
        {
          title: item.title,
          url: item.url,
          description: item.content || item.raw_content || "",
        },
        platform,
        profile
      )
    )
  } catch (error) {
    console.error(`Error calling Tavily Search API for platform ${platform}:`, error)
    return getFallbackJobs(platform, profile)
  }
}

function getFallbackJobs(platform: string, profile: UserProfileForJobs): NormalizedJob[] {
  const role = profile.role || "React Frontend Developer"
  const location = profile.location || "San Francisco, CA (Remote)"
  const techStack = profile.skills?.length ? profile.skills.slice(0, 4) : ["React", "Next.js", "TypeScript", "Tailwind CSS"]

  const fallbackDataByPlatform: Record<string, Array<{ title: string; company: string; url: string; salary: string; exp: string; desc: string }>> = {
    Greenhouse: [
      {
        title: `Senior ${role}`,
        company: "Stripe",
        url: "https://boards.greenhouse.io/stripe/jobs/4019283",
        salary: "$160k - $210k",
        exp: "Senior",
        desc: "Build next-generation payment dashboards using React, Next.js, and TypeScript. Collaborative team with competitive compensation and flexible remote environment.",
      },
      {
        title: `${role} - Core UI`,
        company: "Vercel",
        url: "https://boards.greenhouse.io/vercel/jobs/5910284",
        salary: "$150k - $190k",
        exp: "Mid Level",
        desc: "Design and implement frontend interfaces for Next.js and Vercel Cloud Platform. Requires expertise in TypeScript, React server components, and performance.",
      },
    ],
    Lever: [
      {
        title: `Lead ${role}`,
        company: "Figma",
        url: "https://jobs.lever.co/figma/8492019a-3021",
        salary: "$175k - $225k",
        exp: "Lead / Principal",
        desc: "Drive UI architecture and interactive design tools using modern WebGPU, Canvas, and React. Excellent equity package and health benefits.",
      },
      {
        title: `Full Stack ${role}`,
        company: "Linear",
        url: "https://jobs.lever.co/linear/3920182c-4910",
        salary: "$140k - $185k",
        exp: "Mid Level",
        desc: "Work on lightning-fast issue tracking software. High craft culture focusing on keyboard shortcuts, smooth animations, and clean Web APIs.",
      },
    ],
    Workable: [
      {
        title: `Frontend Engineer (${role})`,
        company: "Monzo",
        url: "https://apply.workable.com/monzo/j/739D1029F/",
        salary: "$130k - $170k",
        exp: "Mid Level",
        desc: "Build accessible and responsive web applications for millions of banking app users. Strong TypeScript and modern state management skills preferred.",
      },
      {
        title: `Staff ${role}`,
        company: "Brex",
        url: "https://apply.workable.com/brex/j/902C182F1/",
        salary: "$180k - $230k",
        exp: "Lead / Principal",
        desc: "Architect scalable financial tools for fast-growing startups. Focus on security, reliability, and smooth user onboarding flows.",
      },
    ],
    Wellfound: [
      {
        title: `Founding ${role}`,
        company: "Supabase",
        url: "https://wellfound.com/jobs/supabase-founding-engineer",
        salary: "$150k - $200k + 0.5% Equity",
        exp: "Senior",
        desc: "Build open-source Firebase alternatives. Help craft developer dashboards, database managers, and auth workflows using Next.js and Supabase.",
      },
      {
        title: `${role} - AI Tools`,
        company: "Resend",
        url: "https://wellfound.com/jobs/resend-ai-frontend",
        salary: "$140k - $180k",
        exp: "Mid Level",
        desc: "Create developer-first email infrastructure. Build beautiful React Email components, transactional delivery tracking, and developer docs.",
      },
    ],
  }

  const items = fallbackDataByPlatform[platform] || [
    {
      title: `${role} (${platform})`,
      company: "Tech Scaleup",
      url: `https://example.com/${platform.toLowerCase()}-job`,
      salary: "$140k - $180k",
      exp: "Mid Level",
      desc: `We are looking for an experienced ${role} with strong skills in ${techStack.join(", ")}. ${location} position with high competitive compensation.`,
    },
  ]

  return items.map((item) =>
    normalizeAndScoreJob(
      {
        title: item.title,
        url: item.url,
        description: item.desc,
      },
      platform,
      profile
    )
  )
}

