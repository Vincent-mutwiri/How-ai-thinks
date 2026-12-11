import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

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

export function AccessibilityProvider({ children }) {
  const saved = loadSettings()
  const [fontStep, setFontStep] = useState(saved.fontStep ?? 2)
  const [highContrast, setHighContrast] = useState(saved.highContrast ?? false)
  const [speechOn, setSpeechOn] = useState(saved.speechOn ?? false)
  const [speaking, setSpeaking] = useState(false)

  const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window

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
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [speechSupported])

  const speak = useCallback(
    (text, { force = false } = {}) => {
      if (!speechSupported || (!speechOn && !force) || !text) return
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.95
      utterance.pitch = 1.1
      utterance.onstart = () => setSpeaking(true)
      utterance.onend = () => setSpeaking(false)
      utterance.onerror = () => setSpeaking(false)
      window.speechSynthesis.speak(utterance)
    },
    [speechOn, speechSupported],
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
      setSpeechOn: (on) => {
        setSpeechOn(on)
        if (!on) stop()
      },
      speechSupported,
      speaking,
      speak,
      stop,
    }),
    [fontStep, highContrast, speechOn, speechSupported, speaking, speak, stop],
  )

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext)
  if (!ctx) throw new Error("useAccessibility must be used inside <AccessibilityProvider>")
  return ctx
}
