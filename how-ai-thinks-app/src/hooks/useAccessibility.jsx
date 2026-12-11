import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"

const FONT_STEPS = [87.5, 100, 112.5, 125, 137.5, 150]
const STORAGE_KEY = "how-ai-thinks:a11y"

const AccessibilityContext = createContext(null)

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

/** Prefer a clear English voice; local voices first because they start faster and work offline. */
function pickVoice(voices) {
  const en = voices.filter((v) => v.lang?.toLowerCase().startsWith("en"))
  const pool = en.length ? en : voices
  return (
    pool.find((v) => v.localService && /en[-_](GB|KE|US)/i.test(v.lang)) ??
    pool.find((v) => v.localService) ??
    pool.find((v) => v.default) ??
    pool[0] ??
    null
  )
}

/**
 * Chrome stops speaking long utterances after ~15 seconds, so split text into
 * sentence-sized pieces and queue them one after another.
 */
function splitIntoChunks(text, max = 180) {
  const sentences = text.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]*["”’)]*\s*/g) ?? [text]
  const chunks = []
  let current = ""
  for (const s of sentences) {
    if ((current + s).length > max && current) {
      chunks.push(current.trim())
      current = ""
    }
    current += s
  }
  if (current.trim()) chunks.push(current.trim())
  return chunks
}

const NO_VOICES_HELP =
  "Your browser has no text-to-speech voices. On Linux, Google Chrome only finds the system voices when started with --enable-speech-dispatcher (Firefox works without it). On Windows, macOS, Android and ChromeOS voices are built in."

export function AccessibilityProvider({ children }) {
  const saved = loadSettings()
  const [fontStep, setFontStep] = useState(saved.fontStep ?? 2)
  const [highContrast, setHighContrast] = useState(saved.highContrast ?? false)
  const [speechOn, setSpeechOnState] = useState(saved.speechOn ?? false)
  const [speaking, setSpeaking] = useState(false)
  const [speechError, setSpeechError] = useState(null)
  const voiceRef = useRef(null)
  const voicesLoaded = useRef(false)
  const runId = useRef(0)

  const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window

  // Voices load asynchronously in Chrome; listen for them.
  useEffect(() => {
    if (!speechSupported) return
    const load = () => {
      const voices = window.speechSynthesis.getVoices()
      if (voices.length) {
        voiceRef.current = pickVoice(voices)
        voicesLoaded.current = true
        setSpeechError(null)
      }
    }
    load()
    window.speechSynthesis.addEventListener("voiceschanged", load)
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load)
  }, [speechSupported])

  // Tailwind sizes are in rem, so scaling the root font size scales the whole page.
  useEffect(() => {
    document.documentElement.style.fontSize = `${FONT_STEPS[fontStep]}%`
  }, [fontStep])

  useEffect(() => {
    document.documentElement.classList.toggle("high-contrast", highContrast)
  }, [highContrast])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ fontStep, highContrast, speechOn }))
  }, [fontStep, highContrast, speechOn])

  const stop = useCallback(() => {
    if (!speechSupported) return
    runId.current += 1
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [speechSupported])

  const speakNow = useCallback(
    (text) => {
      if (!speechSupported || !text) return
      const synth = window.speechSynthesis
      const id = ++runId.current
      const wasBusy = synth.speaking || synth.pending
      synth.cancel()

      const start = () => {
        if (id !== runId.current) return // a newer request replaced this one
        if (!voicesLoaded.current && synth.getVoices().length === 0) {
          setSpeechError(NO_VOICES_HELP)
          return
        }
        const chunks = splitIntoChunks(text)
        chunks.forEach((chunk, i) => {
          const u = new SpeechSynthesisUtterance(chunk)
          if (voiceRef.current) {
            u.voice = voiceRef.current
            u.lang = voiceRef.current.lang
          } else {
            u.lang = "en"
          }
          u.rate = 0.95
          u.pitch = 1.1
          if (i === 0) u.onstart = () => id === runId.current && (setSpeaking(true), setSpeechError(null))
          if (i === chunks.length - 1) u.onend = () => id === runId.current && setSpeaking(false)
          u.onerror = (e) => {
            if (id !== runId.current) return
            setSpeaking(false)
            // "interrupted"/"canceled" happen when we stop on purpose; not an error.
            if (e.error !== "interrupted" && e.error !== "canceled") {
              setSpeechError(e.error === "synthesis-failed" || e.error === "voice-unavailable" ? NO_VOICES_HELP : `Speech failed (${e.error}).`)
            }
          }
          synth.speak(u)
        })
        // Chrome sometimes leaves synthesis paused (e.g. after tab switches).
        if (synth.paused) synth.resume()
      }

      // Chrome drops a speak() issued straight after cancel(); give it a moment.
      if (wasBusy) setTimeout(start, 120)
      else start()
    },
    [speechSupported],
  )

  /** Speak automatically only when Read aloud is on, unless forced (explicit "Read aloud" buttons). */
  const speak = useCallback(
    (text, { force = false } = {}) => {
      if (!speechOn && !force) return
      speakNow(text)
    },
    [speechOn, speakNow],
  )

  const setSpeechOn = useCallback(
    (on) => {
      setSpeechOnState(on)
      if (on) {
        // Must be called inside the click handler: browsers only allow speech after a user gesture.
        speakNow(
          "Read aloud is on. I'll read each page and my answers to you." +
            (document.querySelector("[data-speak]") ? " " + document.querySelector("[data-speak]").textContent : ""),
        )
      } else {
        stop()
        setSpeechError(null)
      }
    },
    [speakNow, stop],
  )

  const value = useMemo(
    () => ({
      fontStep,
      canIncrease: fontStep < FONT_STEPS.length - 1,
      canDecrease: fontStep > 0,
      increaseFont: () => setFontStep((s) => Math.min(s + 1, FONT_STEPS.length - 1)),
      decreaseFont: () => setFontStep((s) => Math.max(s - 1, 0)),
      highContrast,
      setHighContrast,
      speechOn,
      setSpeechOn,
      speechSupported,
      speaking,
      speechError,
      clearSpeechError: () => setSpeechError(null),
      speak,
      stop,
    }),
    [fontStep, highContrast, speechOn, setSpeechOn, speechSupported, speaking, speechError, speak, stop],
  )

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext)
  if (!ctx) throw new Error("useAccessibility must be used inside <AccessibilityProvider>")
  return ctx
}
