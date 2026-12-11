import { useMemo, useState } from "react"
import { Brain, Eraser, GraduationCap, Plus, Wand2, X } from "lucide-react"
import { BigIdea, SectionShell } from "@/components/SectionShell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAccessibility } from "@/hooks/useAccessibility"
import { cn } from "@/lib/utils"

const LABELS = {
  happy: { emoji: "😊", name: "Happy", className: "bg-mint/35 border-mint" },
  sad: { emoji: "😢", name: "Sad", className: "bg-sky/35 border-sky" },
}

const STARTER = [
  { text: "I love sunny days at the beach", label: "happy" },
  { text: "My best friend gave me a gift", label: "happy" },
  { text: "I lost my favourite toy", label: "sad" },
  { text: "It rained and the trip was cancelled", label: "sad" },
]

const IGNORE = new Set("a an the i my me and to was is at it of in on we our".split(" "))
const words = (s) => s.toLowerCase().match(/[a-z']+/g)?.filter((w) => !IGNORE.has(w)) ?? []

/** A tiny word-counting model: each word votes for the label it appeared with in training. */
function train(examples) {
  const counts = { happy: {}, sad: {} }
  for (const { text, label } of examples) for (const w of words(text)) counts[label][w] = (counts[label][w] ?? 0) + 1
  return counts
}

function predict(model, text) {
  let happy = 0
  let sad = 0
  const clues = []
  for (const w of new Set(words(text))) {
    const h = model.happy[w] ?? 0
    const s = model.sad[w] ?? 0
    if (h || s) clues.push({ word: w, leans: h > s ? "happy" : s > h ? "sad" : "both" })
    happy += h
    sad += s
  }
  if (happy + sad === 0) return { label: null, confidence: 0, clues }
  const label = happy >= sad ? "happy" : "sad"
  return { label: happy === sad ? null : label, confidence: Math.round((Math.max(happy, sad) / (happy + sad)) * 100), clues }
}

export function TrainingVsPredicting() {
  const { speak } = useAccessibility()
  const [examples, setExamples] = useState(STARTER)
  const [draft, setDraft] = useState("")
  const [testText, setTestText] = useState("")
  const [result, setResult] = useState(null)
  const model = useMemo(() => train(examples), [examples])

  function addExample(label) {
    if (!draft.trim()) return
    setExamples((ex) => [...ex, { text: draft.trim(), label }])
    setDraft("")
    setResult(null)
  }

  function runPrediction(e) {
    e.preventDefault()
    if (!testText.trim()) return
    const r = predict(model, testText)
    setResult(r)
    speak(r.label ? `I predict this sentence is ${r.label}.` : "Hmm, I haven't learned enough words to decide.")
  }

  return (
    <SectionShell
      step="Activity 3"
      title="Training vs Predicting"
      icon={GraduationCap}
      intro={
        <>
          AI has two stages. First comes <strong>training</strong>: I study lots of examples. Then comes{" "}
          <strong>predicting</strong>: I use what I learned on something new. Teach me to spot happy and sad
          sentences, then test me!
        </>
      }
      introSpeech="AI has two stages. First comes training: I study lots of examples. Then comes predicting: I use what I learned on something new. Teach me to spot happy and sad sentences, then test me!"
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <span className="tinted grid size-8 place-items-center rounded-full bg-sun font-heading text-base">1</span>
              Training: teach Allie
            </CardTitle>
            <CardDescription>Write a sentence, then tell Allie if it's happy or sad.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              aria-label="Training sentence"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="e.g. We won the football match"
              className="h-11 text-base"
            />
            <div className="flex gap-3">
              {Object.entries(LABELS).map(([key, l]) => (
                <Button key={key} variant="outline" className="h-10 flex-1 text-base" disabled={!draft.trim()} onClick={() => addExample(key)}>
                  <Plus /> {l.emoji} {l.name}
                </Button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Training data ({examples.length} examples)</p>
              <Button variant="ghost" size="sm" onClick={() => { setExamples([]); setResult(null) }} disabled={!examples.length}>
                <Eraser /> Wipe memory
              </Button>
            </div>
            <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {examples.length === 0 && (
                <li className="rounded-xl border-2 border-dashed p-4 text-center text-muted-foreground">
                  My memory is empty. I can't predict anything without training data!
                </li>
              )}
              {examples.map((ex, i) => (
                <li key={i} className={cn("tinted flex items-center gap-2 rounded-xl border-2 px-3 py-2", LABELS[ex.label].className)}>
                  <span aria-label={LABELS[ex.label].name}>{LABELS[ex.label].emoji}</span>
                  <span className="flex-1">{ex.text}</span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove “${ex.text}”`}
                    onClick={() => { setExamples((all) => all.filter((_, j) => j !== i)); setResult(null) }}
                  >
                    <X />
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              <span className="tinted grid size-8 place-items-center rounded-full bg-mint font-heading text-base">2</span>
              Predicting: test Allie
            </CardTitle>
            <CardDescription>Type a new sentence Allie has never seen.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={runPrediction} className="flex gap-3">
              <Input
                aria-label="Sentence to test"
                value={testText}
                onChange={(e) => { setTestText(e.target.value); setResult(null) }}
                placeholder="e.g. I love my new gift"
                className="h-11 text-base"
              />
              <Button type="submit" className="h-11 px-4 text-base" disabled={!testText.trim()}>
                <Wand2 /> Predict
              </Button>
            </form>

            <div aria-live="polite" className="min-h-40">
              {result && (
                <div className="pop-in space-y-4 rounded-2xl bg-muted p-5">
                  {result.label ? (
                    <p className="font-heading text-2xl">
                      I predict: {LABELS[result.label].emoji} {LABELS[result.label].name}
                      <span className="ml-2 text-base text-muted-foreground">({result.confidence}% sure)</span>
                    </p>
                  ) : (
                    <p className="font-heading text-2xl">🤷 I'm not sure!</p>
                  )}
                  {result.clues.length > 0 ? (
                    <div>
                      <p className="mb-2 text-sm text-muted-foreground">Words I recognised from training:</p>
                      <div className="flex flex-wrap gap-2">
                        {result.clues.map((c) => (
                          <Badge key={c.word} variant="outline" className={cn("tinted h-7 px-3 text-sm", LABELS[c.leans]?.className)}>
                            {c.word} {LABELS[c.leans]?.emoji ?? "⚖️"}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">
                      None of these words were in my training data. Teach me more examples on the left!
                    </p>
                  )}
                </div>
              )}
              {!result && (
                <div className="grid h-40 place-items-center rounded-2xl border-2 border-dashed text-muted-foreground">
                  <span className="flex items-center gap-2"><Brain className="size-5" /> Waiting for a sentence…</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <BigIdea>
        An AI is only as good as its <strong>training data</strong>. Try wiping my memory and predicting again — I
        can't do anything! Then try training me with only happy sentences. What happens? Real AI models are trained on
        billions of sentences, but the idea is the same.
      </BigIdea>
    </SectionShell>
  )
}
