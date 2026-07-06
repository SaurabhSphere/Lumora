import React, { useEffect, useState } from "react";

const QUOTES = [
  { text: "Simplify, then add lightness.", author: "Colin Chapman" },
  { text: "Make it simple, but significant.", author: "Don Draper" },
  { text: "Design is not just what it looks like and feels like. Design is how it works.", author: "Steve Jobs" },
  { text: "The details are not the details. They make the design.", author: "Charles Eames" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "Aesthetic is the harmony of elements in space.", author: "Unknown" }
];

export const QuoteWidget: React.FC = () => {
  const [quote, setQuote] = useState(QUOTES[0]);

  useEffect(() => {
    // Pick a quote based on the day of the year
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 1).getTime()) / 86400000);
    const index = dayOfYear % QUOTES.length;
    setQuote(QUOTES[index]);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center text-center max-w-sm mt-2 px-4 py-2 border-t border-[rgba(255,255,255,0.04)]">
      <p className="text-xs italic text-[var(--text-secondary)] font-light leading-relaxed">
        "{quote.text}"
      </p>
      <span className="text-[9px] uppercase tracking-wider text-[var(--text-secondary)] mt-1 opacity-70">
        — {quote.author}
      </span>
    </div>
  );
};
