import { cn } from "@/lib/utils";

const CARD_CONFIG: Record<string, { bg: string; emoji: string; label: string; desc: string }> = {
  "1": { bg: "bg-poker-1", emoji: "🍼", label: "1", desc: "Baby alpaca" },
  "2": { bg: "bg-poker-2", emoji: "🧒", label: "2", desc: "Toddler" },
  "3": { bg: "bg-poker-3", emoji: "🎒", label: "3", desc: "Young" },
  "5": { bg: "bg-poker-5", emoji: "🦙", label: "5", desc: "Adult" },
  "8": { bg: "bg-poker-8", emoji: "💼", label: "8", desc: "Business" },
  "13": { bg: "bg-poker-13", emoji: "👑", label: "13", desc: "Royal" },
  "21": { bg: "bg-poker-21", emoji: "🥃", label: "21", desc: "Elder" },
  "☕": { bg: "bg-poker-coffee", emoji: "☕", label: "☕", desc: "Break" },
  "?": { bg: "bg-poker-question", emoji: "🤷", label: "?", desc: "Unsure" },
};

interface PokerCardProps {
  value: string;
  selected?: boolean;
  faceDown?: boolean;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
}

export function PokerCard({ value, selected = false, faceDown = false, onClick, size = "md" }: PokerCardProps) {
  const config = CARD_CONFIG[value] || { bg: "bg-muted", emoji: "🦙", label: value, desc: "" };

  const sizeClasses = {
    sm: "w-12 h-16 text-xs",
    md: "w-20 h-28 text-sm",
    lg: "w-24 h-36 text-base",
  };

  if (faceDown) {
    return (
      <div className={cn(
        sizeClasses[size],
        "rounded-lg border-2 border-border flex items-center justify-center cursor-default",
        "bg-primary text-primary-foreground",
        "bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,hsl(var(--primary-foreground)/0.1)_4px,hsl(var(--primary-foreground)/0.1)_8px)]"
      )}>
        <span className="text-2xl">🦙</span>
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      className={cn(
        sizeClasses[size],
        "rounded-lg border-2 flex flex-col items-center justify-between p-1.5 transition-all duration-200 font-display relative overflow-hidden",
        config.bg, "text-primary-foreground",
        selected
          ? "border-foreground ring-2 ring-ring shadow-lg -translate-y-2 scale-105"
          : "border-border/50 hover:-translate-y-1 hover:shadow-md",
        onClick && "cursor-pointer"
      )}
    >
      {/* Top-left number */}
      <span className="self-start font-bold leading-none text-[0.65em]">{config.label}</span>
      {/* Center emoji */}
      <span className={cn(size === "sm" ? "text-lg" : size === "md" ? "text-2xl" : "text-3xl")}>
        {config.emoji}
      </span>
      {/* Bottom-right number (rotated) */}
      <span className="self-end font-bold leading-none text-[0.65em] rotate-180">{config.label}</span>

      {/* UNO-style center oval */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className={cn(
          "rounded-full bg-primary-foreground/20 flex items-center justify-center",
          size === "sm" ? "w-6 h-4" : size === "md" ? "w-10 h-7" : "w-14 h-9"
        )}>
          <span className={cn("font-bold", size === "sm" ? "text-xs" : size === "md" ? "text-lg" : "text-xl")}>
            {config.label}
          </span>
        </div>
      </div>
    </button>
  );
}
