import { ArrowRight, Sparkles } from "lucide-react"
import { AllieAvatar } from "@/components/Allie"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useAccessibility } from "@/hooks/useAccessibility"

const WELCOME =
  "Hi! I'm Allie, your AI guide. Have you ever wondered how a chatbot knows what to say? It doesn't think like you do. It reads text in tiny pieces called tokens, and it guesses which word comes next, again and again, very fast. Let's explore how it works together!"

export function Introduction({ sections, onGo }) {
  const { speak, speechSupported } = useAccessibility()
  const activities = sections.filter((s) => s.id !== "intro")

  return (
    <section aria-labelledby="section-title" className="pop-in space-y-8">
      <div className="tinted relative overflow-hidden rounded-3xl bg-allie px-6 py-10 text-allie-foreground md:px-10">
        <div aria-hidden="true" className="absolute -top-10 -right-10 size-48 rounded-full bg-sun/30" />
        <div aria-hidden="true" className="absolute -bottom-16 right-24 size-40 rounded-full bg-mint/25" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
          <div className="rounded-3xl bg-card p-3 shadow-lg">
            <AllieAvatar className="size-24" />
          </div>
          <div className="space-y-3">
            <p className="flex items-center gap-2 font-heading text-lg">
              <Sparkles className="size-5" aria-hidden="true" /> Welcome, explorer!
            </p>
            <h1 id="section-title" className="text-4xl font-bold tracking-tight md:text-5xl">
              How AI Thinks
            </h1>
            <p data-speak className="max-w-xl text-lg leading-relaxed opacity-95">{WELCOME}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" variant="secondary" className="h-11 px-5 text-base" onClick={() => onGo(activities[0].id)}>
                Start exploring <ArrowRight />
              </Button>
              {speechSupported && (
                <Button
                  size="lg"
                  variant="outline"
                  className="h-11 border-allie-foreground/60 bg-transparent px-5 text-base text-allie-foreground hover:bg-allie-foreground/15 hover:text-allie-foreground"
                  onClick={() => speak(WELCOME, { force: true })}
                >
                  Hear Allie
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-2xl font-semibold">What you'll explore</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map(({ id, title, icon: Icon, blurb, color }) => (
            <Card
              key={id}
              className="group relative cursor-pointer transition hover:-translate-y-0.5 hover:shadow-md focus-within:ring-3 focus-within:ring-ring/50"
            >
              <CardContent className="flex gap-4">
                <div className={`tinted grid size-12 shrink-0 place-items-center rounded-2xl ${color}`}>
                  <Icon className="size-6 text-foreground" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">
                    <button className="text-left outline-none after:absolute after:inset-0" onClick={() => onGo(id)}>
                      {title}
                    </button>
                  </h3>
                  <p className="text-sm text-muted-foreground">{blurb}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
