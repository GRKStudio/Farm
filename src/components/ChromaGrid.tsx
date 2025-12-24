"use client";

import { type CSSProperties } from "react";

import "./ChromaGrid.css";

type ChromaItem = {
  title: string;
  description?: string;
  image: string;
  category?: string;
};

type ChromaGridProps = {
  items: ChromaItem[];
  columns?: number;
  gapPx?: number;
  radiusPx?: number;
  imageHeightPx?: number;
  cardMinHeightPx?: number;
  paddingX?: number;
  paddingY?: number;
  titleFontSizePx?: number;
  bodyFontSizePx?: number;
};

const setChromaVars = (target: HTMLElement, x: number, y: number, glow: number) => {
  target.style.setProperty("--chroma-x", `${x}%`);
  target.style.setProperty("--chroma-y", `${y}%`);
  target.style.setProperty("--chroma-glow", `${glow}`);
};

export default function ChromaGrid({
  items,
  columns = 3,
  gapPx = 24,
  radiusPx = 24,
  imageHeightPx = 160,
  cardMinHeightPx = 220,
  paddingX = 20,
  paddingY = 16,
  titleFontSizePx = 20,
  bodyFontSizePx = 14,
}: ChromaGridProps) {
  return (
    <div className="chroma-grid" style={{ gap: `${gapPx}px`, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {items.map((item, index) => {
        const style = {
          borderRadius: `${radiusPx}px`,
          minHeight: `${cardMinHeightPx}px`,
          "--chroma-image-height": `${imageHeightPx}px`,
          scrollSnapAlign: "start",
          animationDelay: `${index * 80}ms`,
        } as CSSProperties;

        return (
          <article
            key={item.title}
            className="chroma-card fade-up"
            style={style}
            onPointerMove={(event) => {
              const target = event.currentTarget;
              const rect = target.getBoundingClientRect();
              const x = ((event.clientX - rect.left) / rect.width) * 100;
              const y = ((event.clientY - rect.top) / rect.height) * 100;
              setChromaVars(target, x, y, 0.9);
            }}
            onPointerLeave={(event) => {
              setChromaVars(event.currentTarget, 50, 50, 0.25);
            }}
          >
            <div className="chroma-card__media">
              <img src={item.image} alt="" loading="lazy" />
            </div>
            <div className="chroma-card__body" style={{ padding: `${paddingY}px ${paddingX}px` }}>
              {item.category && <div className="chroma-card__eyebrow">{item.category}</div>}
              <h3 className="chroma-card__title" style={{ fontSize: `${titleFontSizePx}px` }}>
                {item.title}
              </h3>
              {item.description && (
                <p className="chroma-card__description" style={{ fontSize: `${bodyFontSizePx}px` }}>
                  {item.description}
                </p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
