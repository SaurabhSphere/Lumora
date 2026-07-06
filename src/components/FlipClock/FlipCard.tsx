import React, { useEffect, useState } from "react";
import "./FlipCard.css";

interface FlipCardProps {
  digit: string;
  small?: boolean;
}

export const FlipCard: React.FC<FlipCardProps> = ({ digit, small = false }) => {
  const [currentDigit, setCurrentDigit] = useState(digit);
  const [nextDigit, setNextDigit] = useState(digit);
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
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
  }, [digit, nextDigit, small]);

  return (
    <div className={`flip-card-wrapper ${small ? "small" : ""}`}>
      {/* Background static layers */}
      <div className="flip-card-half flip-card-top-half">
        <span className="flip-card-text">{nextDigit}</span>
      </div>
      <div className="flip-card-half flip-card-bottom-half">
        <span className="flip-card-text">{currentDigit}</span>
      </div>

      {/* Animating layers */}
      {isFlipping && (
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
    </div>
  );
};
