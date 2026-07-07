import React, { useEffect, useState } from "react";
import "./FlipCard.css";

interface FlipCardProps {
  digit: string;
  small?: boolean;
  animate?: boolean;
  indicator?: string;
}

export const FlipCard: React.FC<FlipCardProps> = ({ 
  digit, 
  small = false,
  animate = true,
  indicator = ""
}) => {
  const [currentDigit, setCurrentDigit] = useState(digit);
  const [nextDigit, setNextDigit] = useState(digit);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    if (!animate) {
      setCurrentDigit(digit);
      setNextDigit(digit);
      setIsFlipping(false);
      return;
    }

    if (digit !== nextDigit) {
      setNextDigit(digit);
      setIsFlipping(true);
      
      const duration = small ? 400 : 600;
      const timer = setTimeout(() => {
        setCurrentDigit(digit);
        setIsFlipping(false);
      }, duration);

      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digit, small, animate]);

  return (
    <div className={`flip-card-wrapper ${small ? "small" : ""}`}>
      {/* Background static layers */}
      <div className="flip-card-half flip-card-top-half">
        <span className="flip-card-text">{animate ? nextDigit : digit}</span>
      </div>
      <div className="flip-card-half flip-card-bottom-half">
        <span className="flip-card-text">{animate ? currentDigit : digit}</span>
      </div>

      {/* Animating layers */}
      {animate && isFlipping && (
        <>
          {/* Top flap falling down */}
          <div className="flip-panel-animating flip-panel-top-animating animate-flip-top">
            <span className="flip-card-text">{currentDigit}</span>
          </div>

          {/* Bottom flap unfolding */}
          <div className="flip-panel-animating flip-panel-bottom-animating animate-flip-bottom">
            <span className="flip-card-text">{nextDigit}</span>
          </div>
        </>
      )}

      {/* Optional indicator label (e.g. AM/PM) */}
      {indicator && (
        <div className={`absolute bottom-3 left-3 text-[11px] font-bold tracking-wider text-[var(--text-secondary)] uppercase z-10 select-none ${small ? "bottom-1 left-2 text-[8px]" : ""}`}>
          {indicator}
        </div>
      )}
    </div>
  );
};
