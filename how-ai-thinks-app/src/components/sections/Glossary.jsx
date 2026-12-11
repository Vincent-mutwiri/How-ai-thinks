import { useState } from "react"
import { BookOpen, Search, Volume2 } from "lucide-react"
import { SectionShell } from "@/components/SectionShell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAccessibility } from "@/hooks/useAccessibility"

const TERMS = [
  { term: "Artificial Intelligence (AI)", def: "Computer programs that can do tasks that usually need human thinking, like understanding language or recognising pictures.", example: "A voice assistant that answers your questions." },
  { term: "Algorithm", def: "A set of step-by-step instructions a computer follows to solve a problem.", example: "A recipe is like an algorithm for cooking." },
  { term: "Bias", def: "When an AI gives unfair or one-sided answers because its training data was unfair or incomplete.", example: "A bot trained only on happy sentences thinks everything is happy." },
  { term: "Chatbot", def: "A computer program you can talk to by typing or speaking.", example: "The bot you built in Build-a-Bot." },
  { term: "Data", def: "Facts, words, numbers or pictures that a computer can use and learn from.", example: "The happy and sad sentences you used for training." },
  { term: "Hallucination", def: "When an AI confidently says something that is made up or wrong.", example: "An AI inventing a book that was never written." },
  { term: "Large Language Model (LLM)", def: "A very big AI model trained on huge amounts of text so it can predict and write language.", example: "The kind of AI behind many chatbots." },
  { term: "Machine Learning", def: "A way of making AI where the computer learns patterns from examples instead of being told every rule.", example: "Learning to spot sad sentences from examples." },
  { term: "Model", def: "The 'brain' of an AI: what it has learned from its training, used to make predictions.", example: "Allie's word-counting memory in Training vs Predicting." },
  { term: "Prediction", def: "The AI's best guess about an answer, like which word comes next.", example: "Guessing “time” after “Once upon a…”." },
  { term: "Probability", def: "How likely something is to happen, often shown as a percentage.", example: "“time” had a 92% chance of coming next." },
  { term: "Prompt", def: "The question or instruction you give to an AI.", example: "“Write a poem about the rain.”" },
  { term: "Token", def: "A small piece of text — a word, part of a word, or a punctuation mark — that an AI reads.", example: "“Unbelievable” might become “Un” + “believ” + “able”." },
  { term: "Training", def: "The stage where an AI studies lots of examples to learn patterns.", example: "Adding sentences to Allie's training data." },
  { term: "Training data", def: "All the examples an AI learns from. It decides what the AI knows.", example: "Switching topics on and off in Build-a-Bot." },
]

export function Glossary() {
  const { speak, speechSupported } = useAccessibility()
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase()
  const shown = TERMS.filter((t) => !q || t.term.toLowerCase().includes(q) || t.def.toLowerCase().includes(q))

  return (
    <SectionShell
      step="Word bank"
      title="Glossary"
      icon={BookOpen}
      intro="Here are the important AI words we've used. Search for a word, or press the speaker to hear it read out."
    >
      <div className="relative max-w-md">
        <Search className="absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          aria-label="Search the glossary"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a word…"
          className="h-12 pl-10 text-base"
          type="search"
        />
      </div>
      <p className="sr-only" aria-live="polite">{shown.length} words found</p>

      {shown.length === 0 ? (
        <p className="text-muted-foreground">No words match “{query}”.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shown.map(({ term, def, example }) => (
            <Card key={term} size="sm">
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <CardTitle className="text-lg"><h2>{term}</h2></CardTitle>
                {speechSupported && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Hear the meaning of ${term}`}
                    onClick={() => speak(`${term}. ${def} For example: ${example}`, { force: true })}
                  >
                    <Volume2 />
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-base leading-relaxed">{def}</p>
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold">Example:</span> {example}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </SectionShell>
  )
}
