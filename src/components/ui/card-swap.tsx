"use client";

import clsx from "clsx";
import gsap from "gsap";
import {
  Children,
  HTMLAttributes,
  ReactElement,
  ReactNode,
  cloneElement,
  createRef,
  forwardRef,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  RefObject,
} from "react";
import type { CSSProperties, RefAttributes } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  customClass?: string;
}

export interface CardSwapProps {
  width?: number | string;
  height?: number | string;
  cardDistance?: number;
  verticalDistance?: number;
  delay?: number;
  pauseOnHover?: boolean;
  onCardClick?: (index: number) => void;
  skewAmount?: number;
  easing?: "linear" | "elastic";
  className?: string;
  children: ReactNode;
  style?: CSSProperties;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ customClass, className, ...rest }, ref) => (
    <div
      ref={ref}
      {...rest}
      className={clsx(
        "absolute top-1/2 left-1/2 rounded-2xl border border-white/20 bg-[#0a0f1f] shadow-[0_18px_50px_rgba(0,0,0,0.55)] [transform-style:preserve-3d] [will-change:transform] [backface-visibility:hidden]",
        customClass,
        className,
      )}
    />
  ),
);
Card.displayName = "Card";

type CardRef = RefObject<HTMLDivElement | null>;
type CardElement = ReactElement<CardProps & RefAttributes<HTMLDivElement>>;

type Slot = {
  x: number;
  y: number;
  z: number;
  zIndex: number;
};

const makeSlot = (index: number, distX: number, distY: number, total: number): Slot => ({
  x: index * distX,
  y: -index * distY,
  z: -index * distX * 1.5,
  zIndex: total - index,
});

const placeNow = (element: HTMLDivElement, slot: Slot, skew: number) => {
  gsap.set(element, {
    x: slot.x,
    y: slot.y,
    z: slot.z,
    xPercent: -50,
    yPercent: -50,
    skewY: skew,
    transformOrigin: "center center",
    zIndex: slot.zIndex,
    force3D: true,
  });
};

export function CardSwap({
  width = 500,
  height = 400,
  cardDistance = 60,
  verticalDistance = 70,
  delay = 5000,
  pauseOnHover = false,
  onCardClick,
  skewAmount = 6,
  easing = "elastic",
  className,
  children,
  style,
}: CardSwapProps) {
  const config = useMemo(
    () =>
      easing === "elastic"
        ? {
            ease: "elastic.out(0.6,0.9)",
            durDrop: 2,
            durMove: 2,
            durReturn: 2,
            promoteOverlap: 0.9,
            returnDelay: 0.05,
          }
        : {
            ease: "power1.inOut",
            durDrop: 0.8,
            durMove: 0.8,
            durReturn: 0.8,
            promoteOverlap: 0.45,
            returnDelay: 0.2,
          },
    [easing],
  );

  const childArray = useMemo(
    () => Children.toArray(children) as ReactElement<CardProps>[],
    [children],
  );

  const refs = useMemo<CardRef[]>(
    () => childArray.map(() => createRef<HTMLDivElement>()),
    [childArray],
  );

  const order = useRef<number[]>(
    Array.from({ length: childArray.length }, (_, index) => index),
  );

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const intervalRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    order.current = Array.from({ length: childArray.length }, (_, index) => index);
  }, [childArray.length]);

  useEffect(() => {
    if (refs.length === 0) {
      return;
    }

    const total = refs.length;
    refs.forEach((ref, index) => {
      const node = ref.current;
      if (!node) return;
      placeNow(node, makeSlot(index, cardDistance, verticalDistance, total), skewAmount);
    });

    const swap = () => {
      if (order.current.length < 2) return;

      const [front, ...rest] = order.current;
      const frontRef = refs[front]?.current;
      if (!frontRef) return;

      const timeline = gsap.timeline();
      timelineRef.current = timeline;

      timeline.to(frontRef, {
        y: "+=500",
        duration: config.durDrop,
        ease: config.ease,
      });

      timeline.addLabel("promote", `-=${config.durDrop * config.promoteOverlap}`);

      rest.forEach((childIndex, position) => {
        const childNode = refs[childIndex]?.current;
        if (!childNode) return;
        const slot = makeSlot(position, cardDistance, verticalDistance, refs.length);
        timeline.set(childNode, { zIndex: slot.zIndex }, "promote");
        timeline.to(
          childNode,
          {
            x: slot.x,
            y: slot.y,
            z: slot.z,
            duration: config.durMove,
            ease: config.ease,
          },
          `promote+=${position * 0.15}`,
        );
      });

      const backSlot = makeSlot(refs.length - 1, cardDistance, verticalDistance, refs.length);

      timeline.addLabel("return", `promote+=${config.durMove * config.returnDelay}`);

      timeline.call(
        () => {
          gsap.set(frontRef, { zIndex: backSlot.zIndex });
        },
        undefined,
        "return",
      );

      timeline.to(
        frontRef,
        {
          x: backSlot.x,
          y: backSlot.y,
          z: backSlot.z,
          duration: config.durReturn,
          ease: config.ease,
        },
        "return",
      );

      timeline.call(() => {
        order.current = [...rest, front];
      });
    };

    swap();
    intervalRef.current = window.setInterval(swap, delay);

    const node = containerRef.current;

    if (pauseOnHover && node) {
      const handleEnter = () => {
        timelineRef.current?.pause();
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };

      const handleLeave = () => {
        timelineRef.current?.play();
        intervalRef.current = window.setInterval(swap, delay);
      };

      node.addEventListener("mouseenter", handleEnter);
      node.addEventListener("mouseleave", handleLeave);

      return () => {
        node.removeEventListener("mouseenter", handleEnter);
        node.removeEventListener("mouseleave", handleLeave);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        timelineRef.current?.kill();
      };
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      timelineRef.current?.kill();
    };
  }, [
    refs,
    childArray,
    cardDistance,
    verticalDistance,
    delay,
    pauseOnHover,
    skewAmount,
    config.durDrop,
    config.durMove,
    config.durReturn,
    config.promoteOverlap,
    config.returnDelay,
    config.ease,
  ]);

  const renderedChildren = childArray.map((child, index) => {
    if (!isValidElement<CardProps>(child)) {
      return child;
    }

    const typedChild = child as CardElement;

    return cloneElement<CardProps & RefAttributes<HTMLDivElement>>(typedChild, {
      ref: refs[index],
      style: { width, height, ...(typedChild.props.style ?? {}) },
      onClick: (event) => {
        typedChild.props.onClick?.(event);
        onCardClick?.(index);
      },
    });
  });

  return (
    <div
      ref={containerRef}
      className={clsx(
        "relative mx-auto flex h-full w-full max-w-[520px] items-center justify-center overflow-visible [perspective:1200px]",
        className,
      )}
      style={{ width, height, ...style }}
    >
      {renderedChildren}
    </div>
  );
}

export default CardSwap;






