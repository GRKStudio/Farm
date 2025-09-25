"use client";
import { HTMLAttributes, useCallback } from "react";

type Props = HTMLAttributes<HTMLDivElement> & {
  glow?: boolean;
  radius?: number; // px, радиус «свечения» вокруг курсора
  borderWidth?: number; // px, толщина «подсвеченной рамки»
};

export default function BorderGlowCard({
  glow = true,
  radius = 140,
  borderWidth = 2,
  className,
  children,
  ...rest
}: Props) {
  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
  }, []);

  return (
    <div
      {...rest}
      onMouseMove={glow ? onMouseMove : undefined}
      className={[
        "relative rounded-xl overflow-hidden", // важно для клиппинга
        glow ? "borderGlowCard" : "",
        className ?? "",
      ].join(" ")}
      style={
        {
          // управляемые переменные
          ["--glow-size" as any]: `${radius}px`,
          ["--glow-bw" as any]: `${borderWidth}px`,
        } as React.CSSProperties
      }
      data-border-glow={glow ? "on" : "off"}
    >
      {children}
    </div>
  );
}
