import { useState } from "react"
import { Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAccessibility } from "@/hooks/useAccessibility"
import { cn } from "@/lib/utils"

/** Allie's face: a friendly robot drawn in SVG so it scales and recolours with the theme. */
export function AllieAvatar({ className, mood = "happy" }) {
  // Random offsets so several Allies on one page don't blink and glance in sync.
  const [timing] = useState(() => ({
    "--blink-delay": `${(-Math.random() * 5).toFixed(2)}s`,
    "--look-delay": `${(-Math.random() * 9).toFixed(2)}s`,
  }))

  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label="Allie the AI guide"
      className={cn("allie size-14 shrink-0", className)}
      style={timing}
    >
      <line x1="32" y1="4" x2="32" y2="12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-allie" />
      <circle cx="32" cy="5" r="4" className="fill-sun" />
      <rect x="8" y="12" width="48" height="42" rx="14" className="fill-allie" />
      <rect x="14" y="20" width="36" height="24" rx="9" className="fill-card" />
      {/* Eyes: the outer group glances left/right, the inner group blinks. */}
      <g className="allie-look">
        <g className="allie-blink">
          <circle cx="25" cy="31" r="4" className="fill-foreground" />
          <circle cx="39" cy="31" r="4" className="fill-foreground" />
          <circle cx="26.5" cy="29.5" r="1.3" className="fill-card" />
          <circle cx="40.5" cy="29.5" r="1.3" className="fill-card" />
        </g>
      </g>
      {mood === "thinking" ? (
        <line x1="28" y1="39" x2="36" y2="39" strokeWidth="2.5" strokeLinecap="round" className="stroke-foreground" />
      ) : (
        <path d="M26 37.5 Q32 43 38 37.5" fill="none" strokeWidth="2.5" strokeLinecap="round" className="stroke-foreground" />
      )}
      <circle cx="18" cy="38" r="2.5" className="fill-coral" opacity=".6" />
      <circle cx="46" cy="38" r="2.5" className="fill-coral" opacity=".6" />
    </svg>
  )
}

/** Allie speaking: avatar + speech bubble, with a read-aloud button. */
export function AllieSays({ children, speech, mood, className }) {
  const { speak, speechSupported } = useAccessibility()
  const text = speech ?? (typeof children === "string" ? children : "")

  return (
    <div className={cn("flex items-start gap-3", className)}>
      <AllieAvatar mood={mood} />
      <div className="relative flex-1 rounded-2xl rounded-tl-sm border-2 border-allie/30 bg-card px-4 py-3 shadow-sm">
        <p className="mb-1 font-heading text-sm font-semibold text-allie">Allie says</p>
        <div data-speak className="text-base leading-relaxed">{children}</div>
        {speechSupported && text && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 -ml-2 text-allie"
            onClick={() => speak(text, { force: true })}
          >
            <Volume2 /> Read aloud
          </Button>
        )}
      </div>
    </div>
  )
}
