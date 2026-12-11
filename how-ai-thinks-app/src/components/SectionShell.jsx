import { AllieSays } from "@/components/Allie"
import { Badge } from "@/components/ui/badge"

/** Common page frame for every lesson section: title, Allie's intro, then the activity. */
export function SectionShell({ step, title, icon: Icon, intro, introSpeech, children }) {
  return (
    <section aria-labelledby="section-title" className="pop-in space-y-6">
      <header className="space-y-2">
        {step && <Badge variant="secondary" className="h-6 px-3 text-sm">{step}</Badge>}
        <h1 id="section-title" className="flex items-center gap-3 text-3xl font-semibold tracking-tight md:text-4xl">
          {Icon && <Icon className="size-8 text-allie" aria-hidden="true" />}
          {title}
        </h1>
      </header>
      {intro && <AllieSays speech={introSpeech}>{intro}</AllieSays>}
      {children}
    </section>
  )
}

/** "Big idea" callout shown under activities. */
export function BigIdea({ children }) {
  return (
    <aside className="tinted rounded-2xl border-2 border-sun bg-sun/15 p-4 text-base leading-relaxed">
      <p className="mb-1 font-heading text-lg font-semibold">💡 Big idea</p>
      {children}
    </aside>
  )
}
