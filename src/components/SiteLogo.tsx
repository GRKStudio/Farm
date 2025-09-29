"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type LogoPosition = "center" | "corner";

const centerClass = "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-100";
const cornerClass = "top-5 left-5 translate-x-0 translate-y-0 scale-90 sm:top-8 sm:left-8 sm:scale-100";

export default function SiteLogo() {
  const pathname = usePathname();
  const [position, setPosition] = useState<LogoPosition>(
    pathname === "/" ? "center" : "corner"
  );
  const [showBackdrop, setShowBackdrop] = useState(pathname === "/");

  useEffect(() => {
    let toCornerTimer: ReturnType<typeof setTimeout> | undefined;
    let hideBackdropTimer: ReturnType<typeof setTimeout> | undefined;

    if (pathname === "/") {
      setPosition("center");
      setShowBackdrop(true);

      toCornerTimer = setTimeout(() => {
        setPosition("corner");
      }, 1200);

      hideBackdropTimer = setTimeout(() => {
        setShowBackdrop(false);
      }, 2000);
    } else {
      setPosition("corner");
      setShowBackdrop(false);
    }

    return () => {
      if (toCornerTimer) {
        clearTimeout(toCornerTimer);
      }
      if (hideBackdropTimer) {
        clearTimeout(hideBackdropTimer);
      }
    };
  }, [pathname]);

  const containerClass = position === "center" ? centerClass : cornerClass;
  const pointerClass = position === "center" ? "pointer-events-none" : "pointer-events-auto";

  const linkClass =
    position === "center"
      ? "bg-white text-slate-900 shadow-[0_0_80px_rgba(56,189,248,0.45)]"
      : "bg-white/10 text-white shadow-[0_20px_45px_rgba(56,189,248,0.25)] backdrop-blur";

  const shouldRenderBackdrop = pathname === "/" && (showBackdrop || position === "center");

  return (
    <>
      {shouldRenderBackdrop && (
        <div className={`pointer-events-none fixed inset-0 z-40 transition-opacity duration-700 ${showBackdrop ? "opacity-100" : "opacity-0"}`}>
          <div className="absolute inset-0 bg-[#05070f]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(56,189,248,0.25),_transparent_65%)]" />
        </div>
      )}

      <div
        className={`fixed z-50 flex items-center justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${containerClass} ${pointerClass}`}
      >
        <Link
          href="/"
          className={`flex items-center gap-3 rounded-full px-6 py-3 font-semibold uppercase tracking-wider transition-colors duration-500 ${linkClass}`}
          aria-label="A-Farm home"
        >
          <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white">
            <Image
              src="/logo.jpg"
              alt="A-Farm logo"
              width={64}
              height={64}
              className="h-full w-full object-contain"
              priority={pathname === "/"}
            />
          </div>
          <span className="text-lg">A-Farm</span>
        </Link>
      </div>
    </>
  );
}