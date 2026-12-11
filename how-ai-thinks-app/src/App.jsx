import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Bot, BookOpen, Contrast, Square, TriangleAlert, X, GraduationCap, Home, Puzzle, TextCursorInput, Users, Volume2, VolumeX } from "lucide-react"
import { AllieAvatar } from "@/components/Allie"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Introduction } from "@/components/sections/Introduction"
import { VisualTokens } from "@/components/sections/VisualTokens"
import { SentenceBuilder } from "@/components/sections/SentenceBuilder"
import { TrainingVsPredicting } from "@/components/sections/TrainingVsPredicting"
import { ModelVsHuman } from "@/components/sections/ModelVsHuman"
import { BuildABot } from "@/components/sections/BuildABot"
import { Glossary } from "@/components/sections/Glossary"
import { useAccessibility } from "@/hooks/useAccessibility"
import { cn } from "@/lib/utils"

// To add a section: create a component in components/sections and add it here.
const SECTIONS = [
  { id: "intro", title: "Introduction", icon: Home, component: Introduction },
  { id: "tokens", title: "Visual Tokens", icon: Puzzle, component: VisualTokens, color: "bg-sky/40", blurb: "See how AI chops sentences into tokens." },
  { id: "sentence", title: "Sentence Builder", icon: TextCursorInput, component: SentenceBuilder, color: "bg-sun/50", blurb: "Guess the next word like an AI does." },
  { id: "training", title: "Training vs Predicting", icon: GraduationCap, component: TrainingVsPredicting, color: "bg-mint/45", blurb: "Teach Allie, then test what she learned." },
  { id: "human", title: "Model vs Human", icon: Users, component: ModelVsHuman, color: "bg-coral/35", blurb: "Can you spot text written by AI?" },
  { id: "bot", title: "Build-a-Bot", icon: Bot, component: BuildABot, color: "bg-allie/20", blurb: "Design a chatbot and choose what it learns." },
  { id: "glossary", title: "Glossary", icon: BookOpen, component: Glossary, color: "bg-muted", blurb: "Important AI words explained simply." },
]

function sectionFromHash() {
  const id = window.location.hash.slice(1)
  return SECTIONS.some((s) => s.id === id) ? id : "intro"
}

function AccessibilityToolbar() {
  const a11y = useAccessibility()
  return (
    <div role="toolbar" aria-label="Accessibility options" className="flex items-center gap-1.5">
      {a11y.speechSupported && (
        <Button
          variant={a11y.speechOn ? "default" : "outline"}
          aria-pressed={a11y.speechOn}
          onClick={() => a11y.setSpeechOn(!a11y.speechOn)}
          className="h-10 px-3"
          title="Read pages and answers aloud"
        >
          {a11y.speechOn ? <Volume2 /> : <VolumeX />}
          <span className="hidden sm:inline">Read aloud</span>
        </Button>
      )}
      {a11y.speaking && (
        <Button variant="outline" className="h-10 px-3" onClick={a11y.stop} aria-label="Stop reading">
          <Square className="fill-current" /> <span className="hidden sm:inline">Stop</span>
        </Button>
      )}
      <Button variant="outline" className="h-10 w-11 font-bold" onClick={a11y.decreaseFont} disabled={!a11y.canDecrease} aria-label="Make text smaller">
        A-
      </Button>
      <Button variant="outline" className="h-10 w-11 text-base font-bold" onClick={a11y.increaseFont} disabled={!a11y.canIncrease} aria-label="Make text bigger">
        A+
      </Button>
      <Button
        variant={a11y.highContrast ? "default" : "outline"}
        aria-pressed={a11y.highContrast}
        onClick={() => a11y.setHighContrast(!a11y.highContrast)}
        className="h-10 px-3"
        title="High contrast colours"
      >
        <Contrast /> <span className="hidden sm:inline">Contrast</span>
      </Button>
    </div>
  )
}

export default function App() {
  const { stop, speak, speechOn, speechError, clearSpeechError } = useAccessibility()
  // Latest speech settings, read by the page-change effect without re-running it.
  const speechRef = useRef({ speechOn, speak, stop })
  useEffect(() => {
    speechRef.current = { speechOn, speak, stop }
  }, [speechOn, speak, stop])
  const [active, setActive] = useState(sectionFromHash)
  const [visited, setVisited] = useState(() => new Set([sectionFromHash()]))
  const mainRef = useRef(null)
  const firstRender = useRef(true)

  const index = SECTIONS.findIndex((s) => s.id === active)
  const { component: Current } = SECTIONS[index]
  const prev = SECTIONS[index - 1]
  const next = SECTIONS[index + 1]

  useEffect(() => {
    const onHash = () => {
      const id = sectionFromHash()
      setActive(id)
      setVisited((v) => (v.has(id) ? v : new Set(v).add(id)))
    }
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  // On section change: read the new page (if Read aloud is on), scroll up, and move focus
  // to the content for keyboard/screen-reader users.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const speech = speechRef.current
    if (speech.speechOn) {
      const main = mainRef.current
      const title = main?.querySelector("h1")?.textContent ?? ""
      const intro = main?.querySelector("[data-speak]")?.textContent ?? ""
      speech.speak(`${title}. ${intro}`)
    } else {
      speech.stop()
    }
    window.scrollTo({ top: 0, behavior: "smooth" })
    mainRef.current?.focus({ preventScroll: true })
  }, [active])

  function go(id) {
    window.location.hash = id
    setActive(id)
    setVisited((v) => (v.has(id) ? v : new Set(v).add(id)))
  }

  return (
    <div className="min-h-svh">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b-2 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <button onClick={() => go("intro")} className="flex items-center gap-2 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <AllieAvatar className="size-10" />
            <span className="font-heading text-xl font-semibold">How AI Thinks</span>
          </button>
          <AccessibilityToolbar />
        </div>
      </header>

      {speechError && (
        <div role="alert" className="mx-auto mt-4 flex max-w-7xl items-start gap-3 px-4">
          <div className="tinted flex flex-1 items-start gap-3 rounded-2xl border-2 border-coral bg-coral/15 p-4 text-base">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p className="flex-1"><strong>Read aloud isn't working.</strong> {speechError}</p>
            <Button variant="ghost" size="icon-sm" onClick={clearSpeechError} aria-label="Dismiss">
              <X />
            </Button>
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6">
        <nav aria-label="Lessons" className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="space-y-2 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
              <p className="text-sm font-semibold">
                Your journey: {visited.size} of {SECTIONS.length}
              </p>
              <Progress value={(visited.size / SECTIONS.length) * 100} aria-label="Sections visited" />
            </div>
            <NavList active={active} visited={visited} onGo={go} />
          </div>
        </nav>

        <div className="min-w-0 flex-1">
          {/* Mobile nav: horizontal scrolling chips */}
          <nav aria-label="Lessons" className="-mx-4 mb-6 overflow-x-auto px-4 pb-2 lg:hidden">
            <ul className="flex gap-2">
              {SECTIONS.map(({ id, title, icon: Icon }) => (
                <li key={id}>
                  <Button
                    variant={active === id ? "default" : "outline"}
                    aria-current={active === id ? "page" : undefined}
                    onClick={() => go(id)}
                    className="h-10 px-3 text-sm"
                  >
                    <Icon /> {title}
                  </Button>
                </li>
              ))}
            </ul>
          </nav>

          <main id="main" ref={mainRef} tabIndex={-1} className="outline-none">
            <Current key={active} sections={SECTIONS} onGo={go} />
          </main>

          <footer className="mt-10 flex items-center justify-between gap-4 border-t-2 pt-6">
            {prev ? (
              <Button variant="outline" className="h-11 px-4 text-base" onClick={() => go(prev.id)}>
                <ArrowLeft /> {prev.title}
              </Button>
            ) : <span />}
            {next && (
              <Button className="h-11 px-4 text-base" onClick={() => go(next.id)}>
                {next.title} <ArrowRight />
              </Button>
            )}
          </footer>
        </div>
      </div>
    </div>
  )
}

function NavList({ active, visited, onGo }) {
  return (
    <ul className="space-y-1">
      {SECTIONS.map(({ id, title, icon: Icon }) => (
        <li key={id}>
          <button
            onClick={() => onGo(id)}
            aria-current={active === id ? "page" : undefined}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-base outline-none transition focus-visible:ring-3 focus-visible:ring-ring/50",
              active === id ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-sidebar-accent",
            )}
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            <span className="flex-1">{title}</span>
            {visited.has(id) && active !== id && <span className="text-mint" aria-label="visited">●</span>}
          </button>
        </li>
      ))}
    </ul>
  )
}
