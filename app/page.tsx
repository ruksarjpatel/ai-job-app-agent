import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function Home() {
  return (
    <main className="flex min-h-svh flex-col bg-[#f4f1ea] text-foreground">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-foreground text-sm font-semibold text-background">
            AJ
          </span>
          <span className="text-sm font-medium">AI Job Agent</span>
        </div>
        <Link
          href="/sign-in"
          className={cn(buttonVariants({ variant: "outline" }), "h-10 rounded-xl px-3 text-sm")}
        >
          Sign in
        </Link>
      </header>
      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 pb-20">
        <p className="text-xs font-medium tracking-[0.22em] text-stone-500 uppercase">
          Job search workspace
        </p>
        <h1 className="max-w-xl text-5xl leading-tight font-semibold tracking-tight text-stone-950">
          Sign in, then get back to the work.
        </h1>
        <p className="max-w-lg text-base leading-7 text-stone-600">
          Email and Google sign-in open the same dashboard. Visitors who are
          not signed in stay on the public pages.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/sign-up"
            className={cn(buttonVariants(), "h-11 rounded-xl px-4 text-sm")}
          >
            Create account
          </Link>
          <Link
            href="/sign-in"
            className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-xl px-4 text-sm")}
          >
            I already have an account
          </Link>
        </div>
      </section>
    </main>
  )
}
