import { PokerCard } from "@/components/PokerCard";

const FIBONACCI_VALUES = ["1", "2", "3", "5", "8", "13", "21", "☕", "?"];

const CardPreview = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-10 p-8">
      <h1 className="text-3xl font-display font-bold text-foreground">🦙 Card Preview</h1>

      <div>
        <p className="text-muted-foreground text-sm mb-3 text-center">Large</p>
        <div className="flex flex-wrap justify-center gap-4">
          {FIBONACCI_VALUES.map((val) => (
            <PokerCard key={val} value={val} size="lg" />
          ))}
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-sm mb-3 text-center">Medium</p>
        <div className="flex flex-wrap justify-center gap-3">
          {FIBONACCI_VALUES.map((val) => (
            <PokerCard key={val} value={val} size="md" />
          ))}
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-sm mb-3 text-center">Small</p>
        <div className="flex flex-wrap justify-center gap-2">
          {FIBONACCI_VALUES.map((val) => (
            <PokerCard key={val} value={val} size="sm" />
          ))}
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-sm mb-3 text-center">States</p>
        <div className="flex flex-wrap justify-center gap-4">
          <PokerCard value="5" size="lg" selected />
          <PokerCard value="8" size="lg" faceDown />
        </div>
      </div>
    </div>
  );
};

export default CardPreview;
