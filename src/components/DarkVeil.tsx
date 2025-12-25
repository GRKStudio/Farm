"use client";

import "./DarkVeil.css";

type DarkVeilProps = {
  className?: string;
};

const buildClassName = (className?: string) => {
  if (!className) return "dark-veil";
  return `dark-veil ${className}`;
};

export default function DarkVeil({ className }: DarkVeilProps) {
  return (
    <div aria-hidden="true" data-testid="slide-14-dark-veil" className={buildClassName(className)}>
      <div className="dark-veil__glow" />
      <div className="dark-veil__noise" />
    </div>
  );
}
