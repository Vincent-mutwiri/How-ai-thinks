import { useState } from "react"
import { ArrowRight, Bot, RotateCcw, User, Users } from "lucide-react"
import { BigIdea, SectionShell } from "@/components/SectionShell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useAccessibility } from "@/hooks/useAccessibility"
import { cn } from "@/lib/utils"

const SNIPPETS = [
  {
    text: "omg my little brother put SALT in my tea instead of sugar 😭 i almost spat it on the cat",
    author: "human",
    clue: "Messy capitals, a funny personal moment and an emoji — this feels like a real person texting.",
  },
  {
    text: "Elephants are fascinating animals. They are known for their intelligence, strong memory, and close family bonds. Overall, elephants play an important role in their ecosystems.",
    author: "ai",
    clue: "Very tidy, a bit general, and it ends with an “Overall…” summary. AI often writes like this.",
  },
  {
    text: "Our class went to the museum today. The dinosaur bones were huge but Wanjiru said the gift shop was the best part. I disagree!!",
    author: "human",
    clue: "A real classmate's name, a personal opinion and two exclamation marks — a human memory.",
  },
  {
    text: "Here are three tips for staying healthy: 1. Drink plenty of water. 2. Get enough sleep. 3. Exercise regularly. Remember, small changes can make a big difference!",
    author: "ai",
    clue: "A neat numbered list with a cheerful ending. Helpful, but it could be about anyone.",
  },
  {
    text: "The rain was so loud on the iron roof last night that I dreamed I was inside a drum.",
    author: "human",
    clue: "A surprising, specific image from someone's own night. Tricky — AI can write like this too!",
  },
  {
    text: "Friendship is a valuable part of life. Good friends support each other, share experiences, and help each other grow. It is important to value the friends we have.",
    author: "ai",
    clue: "Smooth and correct, but no names, places or real stories. That's a common AI clue.",
  },
]

const WHO = {
  ai: { name: "AI", icon: Bot },
  human: { name: "Human", icon: User },
}

export function ModelVsHuman() {
  const { speak } = useAccessibility()
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState(null)
  const [score, setScore] = useState(0)
  const done = index >= SNIPPETS.length
  const snippet = SNIPPETS[index]

  function guess(who) {
    if (answer) return
    setAnswer(who)
    const right = who === snippet.author
    if (right) setScore((s) => s + 1)
    speak(`${right ? "Correct!" : "Not quite."} This was written by ${snippet.author === "ai" ? "an AI" : "a human"}. ${snippet.clue}`)
  }

  function next() {
    setIndex((i) => i + 1)
    setAnswer(null)
  }

  return (
    <SectionShell
      step="Activity 4"
      title="Model vs Human"
      icon={Users}
      intro={
        <>
          AI can write text that sounds a lot like a person. Can you tell who wrote each one — a <strong>human</strong>{" "}
          or an <strong>AI</strong>? Look for clues!
        </>
      }
      introSpeech="AI can write text that sounds a lot like a person. Can you tell who wrote each one, a human or an AI? Look for clues!"
    >
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div className="flex-1 space-y-2">
            <CardTitle className="text-xl">{done ? "Challenge complete!" : `Text ${index + 1} of ${SNIPPETS.length}`}</CardTitle>
            <Progress value={(Math.min(index + (answer ? 1 : 0), SNIPPETS.length) / SNIPPETS.length) * 100} aria-label="Challenge progress" />
          </div>
          <Badge className="h-8 px-3 text-base">Score: {score}</Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          {done ? (
            <div className="space-y-4 text-center">
              <p className="font-heading text-2xl">You spotted {score} out of {SNIPPETS.length}!</p>
              <p className="text-muted-foreground">
                Even experts find this hard. That's why it matters to check where information comes from.
              </p>
              <Button size="lg" className="h-11 px-5 text-base" onClick={() => { setIndex(0); setScore(0); setAnswer(null) }}>
                <RotateCcw /> Try again
              </Button>
            </div>
          ) : (
            <>
              <blockquote className="rounded-2xl border-l-8 border-allie bg-muted p-5 text-xl leading-relaxed">
                “{snippet.text}”
              </blockquote>
              <CardDescription className="text-base">Who wrote this?</CardDescription>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(WHO).map(([key, { name, icon: Icon }]) => {
                  const correct = answer && key === snippet.author
                  const wrong = answer === key && key !== snippet.author
                  return (
                    <Button
                      key={key}
                      variant="outline"
                      onClick={() => guess(key)}
                      disabled={!!answer && !correct && !wrong}
                      className={cn(
                        "h-20 flex-col gap-1 text-xl",
                        correct && "border-mint bg-mint/30 hover:bg-mint/30",
                        wrong && "border-coral bg-coral/25 hover:bg-coral/25",
                      )}
                    >
                      <Icon className="size-7" /> {name}
                    </Button>
                  )
                })}
              </div>
              {answer && (
                <div className="pop-in space-y-3 rounded-2xl bg-sun/20 p-4" aria-live="polite">
                  <p className="text-lg font-semibold">
                    {answer === snippet.author ? "✅ Correct!" : "❌ Not quite!"} Written by{" "}
                    {snippet.author === "ai" ? "an AI" : "a human"}.
                  </p>
                  <p>🔎 Clue: {snippet.clue}</p>
                  <Button className="h-10 px-4" onClick={next}>
                    {index + 1 < SNIPPETS.length ? "Next text" : "See my score"} <ArrowRight />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <BigIdea>
        AI text is often very neat and general, without real names, places or feelings from a person's own life. But
        these are only clues, not rules! Always ask: <em>who made this, and how do I know it's true?</em>
      </BigIdea>
    </SectionShell>
  )
}
