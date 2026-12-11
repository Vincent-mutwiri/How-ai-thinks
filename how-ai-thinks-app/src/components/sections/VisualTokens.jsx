import { useMemo, useState } from "react"
import { Puzzle } from "lucide-react"
import { BigIdea, SectionShell } from "@/components/SectionShell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { tokenize } from "@/lib/tokenizer"

const COLORS = ["bg-sky/40", "bg-mint/45", "bg-sun/50", "bg-coral/35", "bg-allie/20"]
const EXAMPLES = [
  "The cat sat on the mat.",
  "Unbelievable! My homework disappeared.",
  "I have 3 apples and 12 oranges.",
  "Supercalifragilistic",
]

export function VisualTokens() {
  const [text, setText] = useState("AI reads sentences in small pieces called tokens!")
  const [showIds, setShowIds] = useState(false)
  const tokens = useMemo(() => tokenize(text), [text])
  const words = text.trim() ? text.trim().split(/\s+/).length : 0

  return (
    <SectionShell
      step="Activity 1"
      title="Visual Tokens"
      icon={Puzzle}
      intro={
        <>
          Before I can read anything, I chop the text into pieces called <strong>tokens</strong>. A token can be a
          whole word, part of a word, or a punctuation mark. Type a sentence and watch me chop it up!
        </>
      }
      introSpeech="Before I can read anything, I chop the text into pieces called tokens. A token can be a whole word, part of a word, or a punctuation mark. Type a sentence and watch me chop it up!"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">
            <label htmlFor="token-input">Type any sentence</label>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            id="token-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="h-12 text-lg"
            placeholder="Type something here…"
            autoComplete="off"
          />
          <div className="flex flex-wrap gap-2">
            <span className="self-center text-sm text-muted-foreground">Try:</span>
            {EXAMPLES.map((ex) => (
              <Button key={ex} variant="outline" size="sm" onClick={() => setText(ex)}>
                {ex}
              </Button>
            ))}
          </div>

          <div
            aria-live="polite"
            aria-label={`${tokens.length} tokens`}
            className="flex min-h-24 flex-wrap items-start gap-1.5 rounded-2xl border-2 border-dashed bg-muted/60 p-4"
          >
            {tokens.length === 0 && <p className="text-muted-foreground">Your tokens will appear here.</p>}
            {tokens.map((t, i) => (
              <span
                key={`${i}-${t.text}`}
                className={`tinted pop-in inline-flex flex-col items-center rounded-lg px-2 py-1 font-mono text-lg ${COLORS[i % COLORS.length]}`}
                style={{ animationDelay: `${Math.min(i, 20) * 25}ms` }}
              >
                <span>
                  {t.leadingSpace && <span className="text-muted-foreground" title="This token includes a space">·</span>}
                  {t.text}
                </span>
                {showIds && <span className="text-xs text-muted-foreground">#{t.id}</span>}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <dl className="flex gap-6 text-center">
              {[
                ["Characters", text.length],
                ["Words", words],
                ["Tokens", tokens.length],
              ].map(([label, n]) => (
                <div key={label}>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="font-heading text-3xl font-semibold">{n}</dd>
                </div>
              ))}
            </dl>
            <label className="flex items-center gap-3 text-base">
              <Switch checked={showIds} onCheckedChange={setShowIds} />
              Show token numbers
            </label>
          </div>
        </CardContent>
      </Card>

      <BigIdea>
        Computers work with numbers, not letters. Every token gets its own number (its <strong>token ID</strong>), so
        to me your sentence is really a list of numbers. The little dot <span className="font-mono">·</span> means the
        token starts with a space. Notice how long words often become two or three tokens!
      </BigIdea>
    </SectionShell>
  )
}
