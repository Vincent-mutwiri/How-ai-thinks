import { useState } from "react"
import { ArrowRight, RotateCcw, Shuffle, TextCursorInput } from "lucide-react"
import { BigIdea, SectionShell } from "@/components/SectionShell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAccessibility } from "@/hooks/useAccessibility"
import { cn } from "@/lib/utils"

// Each round: a sentence start and the "model's" probability for each next word.
const ROUNDS = [
  { start: "Once upon a", next: [["time", 92], ["hill", 3], ["day", 3], ["banana", 2]] },
  { start: "The sun rises in the", next: [["east", 71], ["morning", 24], ["sky", 4], ["fridge", 1]] },
  { start: "I brushed my", next: [["teeth", 78], ["hair", 18], ["dog", 3], ["homework", 1]] },
  { start: "Fish live in", next: [["water", 64], ["the", 22], ["rivers", 12], ["trees", 2]] },
  { start: "After school, I like to play", next: [["football", 46], ["with", 31], ["games", 20], ["dishes", 3]] },
  { start: "Two plus two equals", next: [["four", 88], ["4", 10], ["five", 1], ["purple", 1]] },
]

function sampleWord(next) {
  let r = Math.random() * 100
  for (const [word, p] of next) {
    r -= p
    if (r <= 0) return word
  }
  return next[0][0]
}

export function SentenceBuilder() {
  const { speak } = useAccessibility()
  const [round, setRound] = useState(0)
  const [guess, setGuess] = useState(null)
  const [score, setScore] = useState(0)
  const [sampled, setSampled] = useState(null)
  const finished = round >= ROUNDS.length
  const current = ROUNDS[round]
  // Show the options in a fixed shuffled order so the top answer isn't always first.
  const options = current ? [...current.next].sort((a, b) => a[0].localeCompare(b[0])) : []
  const top = current?.next[0][0]

  function choose(word) {
    if (guess) return
    setGuess(word)
    const hit = word === top
    if (hit) setScore((s) => s + 1)
    speak(hit ? `Yes! ${word} is my top guess too.` : `Good try! My top guess was ${top}.`)
  }

  function nextRound() {
    setRound((r) => r + 1)
    setGuess(null)
    setSampled(null)
  }

  function restart() {
    setRound(0)
    setGuess(null)
    setScore(0)
    setSampled(null)
  }

  return (
    <SectionShell
      step="Activity 2"
      title="Sentence Builder"
      icon={TextCursorInput}
      intro={
        <>
          Here's my secret: I write by guessing the <strong>next word</strong>, one word at a time. For each word I
          could pick, I work out how likely it is. Can you guess the word I think is most likely?
        </>
      }
      introSpeech="Here's my secret: I write by guessing the next word, one word at a time. For each word I could pick, I work out how likely it is. Can you guess the word I think is most likely?"
    >
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">{finished ? "All done!" : `Round ${round + 1} of ${ROUNDS.length}`}</CardTitle>
            <CardDescription>Pick the word you think comes next.</CardDescription>
          </div>
          <Badge className="h-8 px-3 text-base">Score: {score}</Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          {finished ? (
            <div className="space-y-4 text-center">
              <p className="font-heading text-2xl">
                You matched my top guess {score} out of {ROUNDS.length} times!
              </p>
              <p className="text-muted-foreground">
                {score >= 4 ? "You think a lot like a language model 🤖" : "Humans are more creative than me — that's a good thing!"}
              </p>
              <Button size="lg" className="h-11 px-5 text-base" onClick={restart}>
                <RotateCcw /> Play again
              </Button>
            </div>
          ) : (
            <>
              <p className="rounded-2xl bg-muted p-5 font-heading text-2xl md:text-3xl">
                {current.start}{" "}
                <span
                  className={cn(
                    "inline-block min-w-24 rounded-lg border-b-4 px-2 text-center",
                    guess ? "border-allie text-allie" : "animate-pulse border-dashed border-muted-foreground",
                  )}
                >
                  {sampled ?? guess ?? "___"}
                </span>
              </p>

              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {options.map(([word]) => {
                  const isTop = guess && word === top
                  const isWrongPick = guess === word && word !== top
                  return (
                    <Button
                      key={word}
                      variant="outline"
                      disabled={!!guess && !isTop && !isWrongPick}
                      onClick={() => choose(word)}
                      className={cn(
                        "h-14 text-lg disabled:opacity-60",
                        isTop && "border-mint bg-mint/30 hover:bg-mint/30",
                        isWrongPick && "border-coral bg-coral/25 hover:bg-coral/25",
                      )}
                    >
                      {word}
                    </Button>
                  )
                })}
              </div>

              {guess && (
                <div className="pop-in space-y-3" aria-live="polite">
                  <p className="text-lg font-semibold">
                    {guess === top ? "🎉 You matched my top guess!" : `Nice try! My top guess was “${top}”.`}
                  </p>
                  <p className="text-sm text-muted-foreground">How likely I think each word is:</p>
                  <ul className="space-y-2">
                    {current.next.map(([word, p]) => (
                      <li key={word} className="grid grid-cols-[6rem_1fr_3rem] items-center gap-3">
                        <span className="font-mono">{word}</span>
                        <span className="h-4 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                          <span
                            className="tinted block h-full rounded-full bg-allie transition-[width] duration-700"
                            style={{ width: `${p}%` }}
                          />
                        </span>
                        <span className="text-right tabular-nums">{p}%</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button variant="secondary" className="h-10 px-4" onClick={() => setSampled(sampleWord(current.next))}>
                      <Shuffle /> Let Allie roll the dice
                    </Button>
                    <Button className="h-10 px-4" onClick={nextRound}>
                      {round + 1 < ROUNDS.length ? "Next sentence" : "See my score"} <ArrowRight />
                    </Button>
                  </div>
                  {sampled && (
                    <p className="text-sm text-muted-foreground">
                      I picked “{sampled}”. I don't always choose the top word — sometimes I roll the dice, so my
                      answers can change each time!
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <BigIdea>
        A language model is a <strong>prediction machine</strong>. It doesn't “know” the answer the way you do — it
        picks words that were most common after similar words in all the text it learned from.
      </BigIdea>
    </SectionShell>
  )
}
