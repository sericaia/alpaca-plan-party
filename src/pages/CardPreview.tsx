import { PokerCard } from "@/components/PokerCard";

const FIBONACCI_VALUES = ["1", "2", "3", "5", "8", "13", "21", "☕", "?"];

const CardPreview = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-8 p-8">
      <h1 className="text-3xl font-display font-bold text-foreground">🦙 Card Preview</h1>
      <div className="flex flex-wrap justify-center gap-4">
        {FIBONACCI_VALUES.map((val) => (
          <PokerCard key={val} value={val} size="lg" />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        {FIBONACCI_VALUES.map((val) => (
          <PokerCard key={val} value={val} size="md" />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        <PokerCard value="5" size="lg" selected />
        <PokerCard value="8" size="lg" faceDown />
      </div>
    </div>
  );
};

export default CardPreview;
