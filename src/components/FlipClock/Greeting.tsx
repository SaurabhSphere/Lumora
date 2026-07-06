import React from "react";

interface GreetingProps {
  greeting: string;
  name: string;
}

export const Greeting: React.FC<GreetingProps> = ({ greeting, name }) => {
  return (
    <h2 className="text-2xl sm:text-3xl md:text-4xl font-light tracking-wide text-[var(--text-secondary)] transition-all duration-300">
      {greeting}, <span className="font-medium text-[var(--text-primary)] shadow-[var(--glow-effect)]">{name}</span>
    </h2>
  );
};
