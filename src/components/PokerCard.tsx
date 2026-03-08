import { cn } from "@/lib/utils";
import alpaca1 from "@/assets/alpaca-1.png";
import alpaca2 from "@/assets/alpaca-2.png";
import alpaca3 from "@/assets/alpaca-3.png";
import alpaca5 from "@/assets/alpaca-5.png";
import alpaca8 from "@/assets/alpaca-8.png";
import alpaca13 from "@/assets/alpaca-13.png";
import alpaca21 from "@/assets/alpaca-21.png";
import alpacaCoffee from "@/assets/alpaca-coffee.png";
import alpacaQuestion from "@/assets/alpaca-question.png";

const CARD_CONFIG: Record<string, { bg: string; image: string; label: string; suit: string }> = {
  "1":  { bg: "bg-poker-1",        image: alpaca1,        label: "1",  suit: "♠" },
  "2":  { bg: "bg-poker-2",        image: alpaca2,        label: "2",  suit: "♥" },
  "3":  { bg: "bg-poker-3",        image: alpaca3,        label: "3",  suit: "♦" },
  "5":  { bg: "bg-poker-5",        image: alpaca5,        label: "5",  suit: "♣" },
  "8":  { bg: "bg-poker-8",        image: alpaca8,        label: "8",  suit: "♠" },
  "13": { bg: "bg-poker-13",       image: alpaca13,       label: "13", suit: "♥" },
  "21": { bg: "bg-poker-21",       image: alpaca21,       label: "21", suit: "♦" },
  "☕": { bg: "bg-poker-coffee",   image: alpacaCoffee,   label: "☕", suit: "☕" },
  "?":  { bg: "bg-poker-question", image: alpacaQuestion, label: "?",  suit: "?" },
};

interface PokerCardProps {
  value: string;
  selected?: boolean;
  faceDown?: boolean;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
}

export function PokerCard({ value, selected = false, faceDown = false, onClick, size = "md" }: PokerCardProps) {
  const config = CARD_CONFIG[value] || { bg: "bg-muted", image: alpaca5, label: value, suit: "♠" };

  const sizeClasses = {
    sm: "w-14 h-20",
    md: "w-28 h-40",
    lg: "w-36 h-52",
  };

  const fontSizes = {
    sm: "text-[10px]",
    md: "text-base",
    lg: "text-xl",
  };

  const suitSizes = {
    sm: "text-[8px]",
    md: "text-xs",
    lg: "text-sm",
  };

  if (faceDown) {
    return (
      <div className={cn(
        sizeClasses[size],
        "rounded-xl border-2 border-border flex items-center justify-center cursor-default shadow-md",
        "bg-primary text-primary-foreground",
        "bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,hsl(var(--primary-foreground)/0.1)_4px,hsl(var(--primary-foreground)/0.1)_8px)]"
      )}>
        <span className="text-3xl">🦙</span>
      </div>
    );
  }

  const isRed = config.suit === "♥" || config.suit === "♦";

  return (
    <button
      onClick={onClick}
      className={cn(
        sizeClasses[size],
        "rounded-xl border-2 flex flex-col items-center justify-between transition-all duration-200 relative overflow-hidden bg-card shadow-md",
        selected
          ? "border-foreground ring-2 ring-ring shadow-xl -translate-y-3 scale-105"
          : "border-border/60 hover:-translate-y-1 hover:shadow-lg",
        onClick && "cursor-pointer"
      )}
    >
      {/* Top-left corner: number + suit */}
      <div className={cn("self-start flex flex-col items-center leading-none p-1", isRed ? "text-destructive" : "text-foreground")}>
        <span className={cn("font-bold font-display", fontSizes[size])}>{config.label}</span>
        <span className={suitSizes[size]}>{config.suit}</span>
      </div>

      {/* Center alpaca illustration */}
      <div className="absolute inset-0 flex items-center justify-center">
        <img
          src={config.image}
          alt={`Alpaca ${config.label}`}
          className={cn(
            "object-contain",
            size === "sm" ? "w-10 h-10" : size === "md" ? "w-20 h-20" : "w-28 h-28"
          )}
        />
      </div>

      {/* Bottom-right corner: number + suit (rotated) */}
      <div className={cn("self-end flex flex-col items-center leading-none p-1 rotate-180", isRed ? "text-destructive" : "text-foreground")}>
        <span className={cn("font-bold font-display", fontSizes[size])}>{config.label}</span>
        <span className={suitSizes[size]}>{config.suit}</span>
      </div>
    </button>
  );
}
