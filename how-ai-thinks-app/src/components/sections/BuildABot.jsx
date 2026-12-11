import { useEffect, useRef, useState } from "react"
import { Bot, Send, Trash2 } from "lucide-react"
import { BigIdea, SectionShell } from "@/components/SectionShell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { useAccessibility } from "@/hooks/useAccessibility"
import { cn } from "@/lib/utils"

const TOPICS = {
  space: {
    name: "Space", emoji: "🚀",
    facts: [
      { keys: ["sun", "star", "hot"], answer: "The Sun is a star. It is so big that about one million Earths could fit inside it." },
      { keys: ["moon"], answer: "The Moon goes around the Earth about once every 27 days." },
      { keys: ["planet", "planets", "biggest", "jupiter"], answer: "Jupiter is the biggest planet in our solar system." },
      { keys: ["mars", "red"], answer: "Mars looks red because its soil has lots of rusty iron in it." },
      { keys: ["astronaut", "astronauts", "rocket"], answer: "Astronauts travel to space in rockets and float because they are falling around the Earth." },
    ],
  },
  animals: {
    name: "Animals", emoji: "🦒",
    facts: [
      { keys: ["giraffe", "tallest", "tall"], answer: "Giraffes are the tallest animals. Their necks can be about 2 metres long!" },
      { keys: ["cheetah", "fastest", "fast", "run"], answer: "The cheetah is the fastest land animal. It can run about 110 km per hour." },
      { keys: ["elephant", "elephants", "biggest", "memory"], answer: "African elephants are the biggest land animals, and they have amazing memories." },
      { keys: ["fish", "breathe", "gills"], answer: "Fish breathe underwater using gills, which take oxygen from the water." },
      { keys: ["bee", "bees", "honey"], answer: "Bees make honey from flower nectar and help plants grow by spreading pollen." },
    ],
  },
  sports: {
    name: "Sports", emoji: "⚽",
    facts: [
      { keys: ["football", "soccer", "players", "team"], answer: "A football team has 11 players on the pitch, including the goalkeeper." },
      { keys: ["marathon", "running", "run", "kenya", "kenyan"], answer: "A marathon is about 42 kilometres. Kenyan runners have won many world marathons!" },
      { keys: ["olympics", "olympic"], answer: "The Summer Olympics happen every four years, with athletes from all over the world." },
      { keys: ["basketball", "hoop"], answer: "In basketball, a shot from far away (behind the arc) scores 3 points." },
    ],
  },
  food: {
    name: "Food", emoji: "🍲",
    facts: [
      { keys: ["ugali", "maize"], answer: "Ugali is made by cooking maize flour with water until it is thick and firm." },
      { keys: ["fruit", "fruits", "vitamin", "healthy", "mango"], answer: "Fruits like mangoes and oranges have vitamins that keep your body healthy." },
      { keys: ["water", "drink"], answer: "Your body needs water every day. It helps you think and keeps you cool." },
      { keys: ["bread", "bake", "yeast"], answer: "Bread rises because yeast makes tiny bubbles of gas in the dough." },
    ],
  },
}

const PERSONALITIES = {
  friendly: {
    name: "Friendly", emoji: "😊",
    wrap: (a) => `Great question! ${a} Hope that helps! 😊`,
    unknown: (topic) => topic ? `Sorry, friend! I wasn't trained on ${topic}, so I really don't know. Can you switch that topic on for me?` : "Hmm, I'm not sure about that one. I only know what I was trained on!",
  },
  silly: {
    name: "Silly", emoji: "🤪",
    wrap: (a) => `Beep boop, fun fact incoming! ${a} Wheee! 🎉`,
    unknown: (topic) => topic ? `Uh-oh, my brain has zero ${topic} in it! Just empty socks and bubbles. 🫧 Train me on ${topic}!` : "Bloop? That question made my circuits wiggle. I wasn't trained on that!",
  },
  serious: {
    name: "Serious", emoji: "🧐",
    wrap: (a) => `Answer: ${a}`,
    unknown: (topic) => topic ? `Error: no training data for topic “${topic}”. Unable to answer.` : "Insufficient training data. Unable to answer.",
  },
}

const SUGGESTIONS = ["What is the biggest planet?", "Which animal is the fastest?", "How is ugali made?", "How long is a marathon?"]

function findFact(question) {
  const qWords = question.toLowerCase().match(/[a-z]+/g) ?? []
  let best = null
  for (const [topicKey, topic] of Object.entries(TOPICS)) {
    for (const fact of topic.facts) {
      const score = fact.keys.filter((k) => qWords.includes(k)).length
      if (score > 0 && (!best || score > best.score)) best = { topicKey, fact, score }
    }
  }
  return best
}

export function BuildABot() {
  const { speak } = useAccessibility()
  const [name, setName] = useState("Sparky")
  const [personality, setPersonality] = useState("friendly")
  const [trained, setTrained] = useState({ space: true, animals: true, sports: false, food: false })
  const [question, setQuestion] = useState("")
  const [chat, setChat] = useState([])
  const logRef = useRef(null)

  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTo({ top: log.scrollHeight, behavior: "smooth" })
  }, [chat])

  function ask(q) {
    const text = q.trim()
    if (!text) return
    const p = PERSONALITIES[personality]
    const match = findFact(text)
    let reply
    if (match && trained[match.topicKey]) reply = p.wrap(match.fact.answer)
    else if (match) reply = p.unknown(TOPICS[match.topicKey].name.toLowerCase())
    else reply = p.unknown(null)
    setChat((c) => [...c, { from: "you", text }, { from: "bot", text: reply }])
    setQuestion("")
    speak(reply)
  }

  return (
    <SectionShell
      step="Activity 5"
      title="Build-a-Bot"
      icon={Bot}
      intro={
        <>
          Time to make your own chatbot! Give it a name and a personality, then choose what topics to{" "}
          <strong>train</strong> it on. Your bot can only answer questions about things it was trained on.
        </>
      }
      introSpeech="Time to make your own chatbot! Give it a name and a personality, then choose what topics to train it on. Your bot can only answer questions about things it was trained on."
    >
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Design your bot</CardTitle>
            <CardDescription>Changes apply to the next question.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="bot-name" className="font-semibold">Name</label>
              <Input id="bot-name" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} className="h-11 text-base" />
            </div>

            <fieldset className="space-y-2">
              <legend className="mb-2 font-semibold">Personality</legend>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(PERSONALITIES).map(([key, p]) => (
                  <Button
                    key={key}
                    variant={personality === key ? "default" : "outline"}
                    aria-pressed={personality === key}
                    onClick={() => setPersonality(key)}
                    className="h-16 flex-col gap-0.5 text-sm"
                  >
                    <span className="text-2xl" aria-hidden="true">{p.emoji}</span>
                    {p.name}
                  </Button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="mb-2 font-semibold">Training data</legend>
              {Object.entries(TOPICS).map(([key, t]) => (
                <label key={key} className="flex cursor-pointer items-center justify-between rounded-xl border-2 px-3 py-2.5">
                  <span className="text-base"><span aria-hidden="true">{t.emoji}</span> {t.name}</span>
                  <Switch checked={trained[key]} onCheckedChange={(v) => setTrained((s) => ({ ...s, [key]: v }))} />
                </label>
              ))}
            </fieldset>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-3 text-xl">
              <span className="tinted grid size-10 place-items-center rounded-full bg-allie text-2xl" aria-hidden="true">
                {PERSONALITIES[personality].emoji}
              </span>
              Chat with {name || "your bot"}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setChat([])} disabled={!chat.length}>
              <Trash2 /> Clear
            </Button>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-4">
            <div ref={logRef} role="log" aria-live="polite" className="h-80 flex-1 space-y-3 overflow-y-auto rounded-2xl bg-muted p-4">
              {chat.length === 0 && (
                <p className="pt-24 text-center text-muted-foreground">Ask {name || "your bot"} a question to start chatting.</p>
              )}
              {chat.map((m, i) => (
                <div key={i} className={cn("pop-in flex", m.from === "you" ? "justify-end" : "justify-start")}>
                  <p
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-2 text-base",
                      m.from === "you" ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm border-2 bg-card",
                    )}
                  >
                    <span className="sr-only">{m.from === "you" ? "You" : name}: </span>
                    {m.text}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <Button key={s} variant="outline" size="sm" onClick={() => ask(s)}>{s}</Button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); ask(question) }} className="flex gap-3">
              <Input
                aria-label={`Ask ${name || "your bot"} a question`}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Type a question…"
                className="h-11 text-base"
              />
              <Button type="submit" className="h-11 px-4 text-base" disabled={!question.trim()}>
                <Send /> Ask
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <BigIdea>
        Switch a topic off and ask about it again. Your bot is the same, but now it can't answer! The
        <strong> personality</strong> changes <em>how</em> a bot talks, but the <strong>training data</strong> decides
        <em> what</em> it knows.
      </BigIdea>
    </SectionShell>
  )
}
