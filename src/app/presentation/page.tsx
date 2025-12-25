/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Canvas } from "@react-three/fiber";
import { Bounds, Clone, OrbitControls, useGLTF } from "@react-three/drei";
import ChromaGrid from "@/components/ChromaGrid";
import FuzzyText from "@/components/FuzzyText";
import { MagicBentoCard, MagicBentoSpotlight } from "@/components/MagicBento";
import { Bot, Globe, Infinity, Layers, LineChart, MessageCircle, ShieldCheck, SlidersHorizontal, Sparkles } from "lucide-react";
import QRCode from "react-qr-code";
import codcLogoPng from "./photo_2025-12-12_17-04-36.png";
import quantLogoPng from "./quantLogo.png";
import test1Png from "./test1.png";
import test2Png from "./test2.png";
import "./animations.css";

const INTRO_LINE_FONT_SIZE = "clamp(20px, 4vmin, 64px)";
const MONITOR_WARNING_STORAGE_KEY = "presentation_monitor_warning_dismissed_v1";
const TARGET_ASPECT_RATIO = 16 / 9;
const INTRO_GAP_PX = 4;

type TeamSlideSizing = {
  centerShiftYPx: number;
  quantLogoWidthPx: number;
  line1FontSizePx: number;
  line2FontSizePx: number;
  lineProjectFontSizePx: number;
  line3FontSizePx: number;
  line1MarginTopPx: number;
  line2MarginTopPx: number;
  lineProjectMarginTopPx: number;
  line3MarginTopPx: number;
  photosBottomOffsetPx: number;
  photosSidePaddingPx: number;
  photosGapPx: number;
  memberPhotoSizePx: number;
  memberNameFontSizePx: number;
  memberNameMarginTopPx: number;
  memberPhotoRadiusPx: number;
};

type Slide3Sizing = {
  titleFontSizePx: number;
  sectionGapPx: number;
  gridGapPx: number;
  cardPaddingX: number;
  cardPaddingY: number;
  cardRadiusPx: number;
  columnTitleFontSizePx: number;
  listFontSizePx: number;
  listLineHeight: number;
  listItemGapPx: number;
  listMarginTopPx: number;
  footerFontSizePx: number;
  footerOffsetPx: number;
  footerReservePx: number;
};

type Slide4Sizing = {
  titleFontSizePx: number;
  gridGapPx: number;
  cardPaddingX: number;
  cardPaddingY: number;
  cardRadiusPx: number;
  cardTitleFontSizePx: number;
  cardTextLineHeight: number;
};

type Slide5Sizing = {
  titleFontSizePx: number;
  gridGapPx: number;
  cardPaddingX: number;
  cardPaddingY: number;
  cardRadiusPx: number;
  cardTitleFontSizePx: number;
  cardTextFontSizePx: number;
  cardTextLineHeight: number;
};

type Slide8Sizing = {
  titleFontSizePx: number;
  gridGapPx: number;
  cardPaddingX: number;
  cardPaddingY: number;
  cardRadiusPx: number;
  cardTitleFontSizePx: number;
  cardTextFontSizePx: number;
  imageHeightPx: number;
  cardMinHeightPx: number;
  scrollHintPx: number;
};

type Slide6Sizing = {
  titleFontSizePx: number;
  columnGapPx: number;
  cardGapPx: number;
  cardPaddingX: number;
  cardPaddingY: number;
  cardRadiusPx: number;
  sectionTitleFontSizePx: number;
  bodyFontSizePx: number;
  bodyLineHeight: number;
  listMarginTopPx: number;
  listGapPx: number;
  modelCardHeightPx: number;
  modelLabelFontSizePx: number;
  modelScale: number;
};

type SlideInfoSizing = {
  titleFontSizePx: number;
  sectionGapPx: number;
  gridGapPx: number;
  cardPaddingX: number;
  cardPaddingY: number;
  cardRadiusPx: number;
  sectionTitleFontSizePx: number;
  bodyFontSizePx: number;
  bodyLineHeight: number;
  itemGapPx: number;
};

type Slide9Sizing = {
  titleFontSizePx: number;
  subtitleFontSizePx: number;
  gapPx: number;
  blockRadiusPx: number;
  blockPaddingPx: number;
  blockTitleFontSizePx: number;
  bodyFontSizePx: number;
  bodyLineHeight: number;
};

type Slide10Sizing = {
  titleFontSizePx: number;
  introFontSizePx: number;
  itemGapPx: number;
  iconSizePx: number;
  headingFontSizePx: number;
  bodyFontSizePx: number;
  bodyLineHeight: number;
};

type Slide11Sizing = {
  titleFontSizePx: number;
  introFontSizePx: number;
  blockGapPx: number;
  tableFontSizePx: number;
  tableHeaderFontSizePx: number;
  tableRowGapPx: number;
  summaryFontSizePx: number;
  panelWidthPercent: number;
  panelPaddingPx: number;
  panelTitleFontSizePx: number;
  panelPriceFontSizePx: number;
  panelItemFontSizePx: number;
  panelIconSizePx: number;
};

type Slide12Sizing = {
  titleFontSizePx: number;
  cardGapPx: number;
  cardRadiusPx: number;
  cardPaddingX: number;
  cardPaddingY: number;
  cardTitleFontSizePx: number;
  bodyFontSizePx: number;
  bodyLineHeight: number;
};

type Slide13Sizing = {
  titleFontSizePx: number;
  bodyFontSizePx: number;
  gridGapPx: number;
  tileRadiusPx: number;
  tilePaddingPx: number;
  placeholderFontSizePx: number;
  bottomPaddingPx: number;
  bottomTitleFontSizePx: number;
  bottomBodyFontSizePx: number;
};

type Slide14Sizing = {
  titleFontSizePx: number;
  subtitleFontSizePx: number;
  gridGapPx: number;
  cardRadiusPx: number;
  cardPaddingPx: number;
  qrSizePx: number;
};

const computeTeamSlideSizing = (screenWidth: number): TeamSlideSizing => {
  if (screenWidth >= 2560) {
    return {
      centerShiftYPx: 160,
      quantLogoWidthPx: 380,
      line1FontSizePx: 56,
      line2FontSizePx: 44,
      lineProjectFontSizePx: 36,
      line3FontSizePx: 32,
      line1MarginTopPx: 22,
      line2MarginTopPx: 14,
      lineProjectMarginTopPx: 12,
      line3MarginTopPx: 18,
      photosBottomOffsetPx: 80,
      photosSidePaddingPx: 160,
      photosGapPx: 72,
      memberPhotoSizePx: 320,
      memberNameFontSizePx: 30,
      memberNameMarginTopPx: 18,
      memberPhotoRadiusPx: 30,
    };
  }

  if (screenWidth >= 1920) {
    return {
      centerShiftYPx: 130,
      quantLogoWidthPx: 300,
      line1FontSizePx: 46,
      line2FontSizePx: 36,
      lineProjectFontSizePx: 28,
      line3FontSizePx: 26,
      line1MarginTopPx: 18,
      line2MarginTopPx: 12,
      lineProjectMarginTopPx: 10,
      line3MarginTopPx: 14,
      photosBottomOffsetPx: 48,
      photosSidePaddingPx: 92,
      photosGapPx: 58,
      memberPhotoSizePx: 215,
      memberNameFontSizePx: 24,
      memberNameMarginTopPx: 14,
      memberPhotoRadiusPx: 28,
    };
  }

  return {
    centerShiftYPx: 90,
    quantLogoWidthPx: 150,
    line1FontSizePx: 28,
    line2FontSizePx: 21,
    lineProjectFontSizePx: 18,
    line3FontSizePx: 16,
    line1MarginTopPx: 14,
    line2MarginTopPx: 8,
    lineProjectMarginTopPx: 8,
    line3MarginTopPx: 10,
    photosBottomOffsetPx: 30,
    photosSidePaddingPx: 54,
    photosGapPx: 28,
    memberPhotoSizePx: 110,
    memberNameFontSizePx: 16,
    memberNameMarginTopPx: 10,
    memberPhotoRadiusPx: 22,
  };
};

const computeSlide3Sizing = (screenWidth: number): Slide3Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      sectionGapPx: 44,
      gridGapPx: 64,
      cardPaddingX: 54,
      cardPaddingY: 44,
      cardRadiusPx: 30,
      columnTitleFontSizePx: 36,
      listFontSizePx: 24,
      listLineHeight: 1.45,
      listItemGapPx: 18,
      listMarginTopPx: 24,
      footerFontSizePx: 22,
      footerOffsetPx: 40,
      footerReservePx: 110,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      sectionGapPx: 32,
      gridGapPx: 44,
      cardPaddingX: 36,
      cardPaddingY: 30,
      cardRadiusPx: 26,
      columnTitleFontSizePx: 30,
      listFontSizePx: 20,
      listLineHeight: 1.45,
      listItemGapPx: 14,
      listMarginTopPx: 18,
      footerFontSizePx: 18,
      footerOffsetPx: 30,
      footerReservePx: 90,
    };
  }

  return {
    titleFontSizePx: 34,
    sectionGapPx: 20,
    gridGapPx: 28,
    cardPaddingX: 22,
    cardPaddingY: 20,
    cardRadiusPx: 22,
    columnTitleFontSizePx: 22,
    listFontSizePx: 16,
    listLineHeight: 1.4,
    listItemGapPx: 10,
    listMarginTopPx: 12,
    footerFontSizePx: 14,
    footerOffsetPx: 20,
    footerReservePx: 70,
  };
};

const computeSlide4Sizing = (screenWidth: number): Slide4Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      gridGapPx: 44,
      cardPaddingX: 42,
      cardPaddingY: 34,
      cardRadiusPx: 30,
      cardTitleFontSizePx: 34,
      cardTextLineHeight: 1.35,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      gridGapPx: 32,
      cardPaddingX: 30,
      cardPaddingY: 24,
      cardRadiusPx: 26,
      cardTitleFontSizePx: 28,
      cardTextLineHeight: 1.35,
    };
  }

  return {
    titleFontSizePx: 34,
    gridGapPx: 20,
    cardPaddingX: 20,
    cardPaddingY: 18,
    cardRadiusPx: 22,
    cardTitleFontSizePx: 20,
    cardTextLineHeight: 1.3,
  };
};

const computeSlide5Sizing = (screenWidth: number): Slide5Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      gridGapPx: 36,
      cardPaddingX: 36,
      cardPaddingY: 28,
      cardRadiusPx: 28,
      cardTitleFontSizePx: 30,
      cardTextFontSizePx: 22,
      cardTextLineHeight: 1.35,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      gridGapPx: 26,
      cardPaddingX: 26,
      cardPaddingY: 22,
      cardRadiusPx: 24,
      cardTitleFontSizePx: 26,
      cardTextFontSizePx: 18,
      cardTextLineHeight: 1.35,
    };
  }

  return {
    titleFontSizePx: 34,
    gridGapPx: 18,
    cardPaddingX: 18,
    cardPaddingY: 16,
    cardRadiusPx: 20,
    cardTitleFontSizePx: 20,
    cardTextFontSizePx: 15,
    cardTextLineHeight: 1.3,
  };
};

const computeSlide8Sizing = (screenWidth: number): Slide8Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      gridGapPx: 28,
      cardPaddingX: 26,
      cardPaddingY: 26,
      cardRadiusPx: 24,
      cardTitleFontSizePx: 22,
      cardTextFontSizePx: 16,
      imageHeightPx: 400,
      cardMinHeightPx: 320,
      scrollHintPx: 90,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      gridGapPx: 22,
      cardPaddingX: 20,
      cardPaddingY: 22,
      cardRadiusPx: 22,
      cardTitleFontSizePx: 18,
      cardTextFontSizePx: 14,
      imageHeightPx: 300,
      cardMinHeightPx: 280,
      scrollHintPx: 70,
    };
  }

  return {
    titleFontSizePx: 34,
    gridGapPx: 16,
    cardPaddingX: 16,
    cardPaddingY: 18,
    cardRadiusPx: 18,
    cardTitleFontSizePx: 16,
    cardTextFontSizePx: 12,
    imageHeightPx: 200,
    cardMinHeightPx: 240,
    scrollHintPx: 55,
  };
};

const computeSlide6Sizing = (screenWidth: number): Slide6Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      columnGapPx: 48,
      cardGapPx: 26,
      cardPaddingX: 36,
      cardPaddingY: 30,
      cardRadiusPx: 28,
      sectionTitleFontSizePx: 30,
      bodyFontSizePx: 22,
      bodyLineHeight: 1.4,
      listMarginTopPx: 18,
      listGapPx: 12,
      modelCardHeightPx: 360,
      modelLabelFontSizePx: 22,
      modelScale: 1.1,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      columnGapPx: 36,
      cardGapPx: 20,
      cardPaddingX: 28,
      cardPaddingY: 22,
      cardRadiusPx: 24,
      sectionTitleFontSizePx: 24,
      bodyFontSizePx: 18,
      bodyLineHeight: 1.4,
      listMarginTopPx: 12,
      listGapPx: 10,
      modelCardHeightPx: 280,
      modelLabelFontSizePx: 18,
      modelScale: 0.95,
    };
  }

  return {
    titleFontSizePx: 34,
    columnGapPx: 22,
    cardGapPx: 16,
    cardPaddingX: 20,
    cardPaddingY: 18,
    cardRadiusPx: 20,
    sectionTitleFontSizePx: 20,
    bodyFontSizePx: 15,
    bodyLineHeight: 1.35,
    listMarginTopPx: 10,
    listGapPx: 8,
    modelCardHeightPx: 210,
    modelLabelFontSizePx: 14,
    modelScale: 0.75,
  };
};

const computeSlideInfoSizing = (screenWidth: number): SlideInfoSizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      sectionGapPx: 38,
      gridGapPx: 32,
      cardPaddingX: 36,
      cardPaddingY: 30,
      cardRadiusPx: 28,
      sectionTitleFontSizePx: 30,
      bodyFontSizePx: 22,
      bodyLineHeight: 1.4,
      itemGapPx: 16,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      sectionGapPx: 28,
      gridGapPx: 24,
      cardPaddingX: 28,
      cardPaddingY: 22,
      cardRadiusPx: 24,
      sectionTitleFontSizePx: 24,
      bodyFontSizePx: 18,
      bodyLineHeight: 1.4,
      itemGapPx: 12,
    };
  }

  return {
    titleFontSizePx: 34,
    sectionGapPx: 18,
    gridGapPx: 18,
    cardPaddingX: 20,
    cardPaddingY: 16,
    cardRadiusPx: 20,
    sectionTitleFontSizePx: 20,
    bodyFontSizePx: 15,
    bodyLineHeight: 1.35,
    itemGapPx: 10,
  };
};

const computeSlide9Sizing = (screenWidth: number): Slide9Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      subtitleFontSizePx: 26,
      gapPx: 40,
      blockRadiusPx: 36,
      blockPaddingPx: 32,
      blockTitleFontSizePx: 28,
      bodyFontSizePx: 20,
      bodyLineHeight: 1.4,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      subtitleFontSizePx: 20,
      gapPx: 28,
      blockRadiusPx: 28,
      blockPaddingPx: 24,
      blockTitleFontSizePx: 22,
      bodyFontSizePx: 16,
      bodyLineHeight: 1.4,
    };
  }

  return {
    titleFontSizePx: 34,
    subtitleFontSizePx: 14,
    gapPx: 18,
    blockRadiusPx: 22,
    blockPaddingPx: 18,
    blockTitleFontSizePx: 18,
    bodyFontSizePx: 13,
    bodyLineHeight: 1.35,
  };
};

const computeSlide10Sizing = (screenWidth: number): Slide10Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      introFontSizePx: 24,
      itemGapPx: 28,
      iconSizePx: 36,
      headingFontSizePx: 28,
      bodyFontSizePx: 20,
      bodyLineHeight: 1.45,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      introFontSizePx: 18,
      itemGapPx: 22,
      iconSizePx: 28,
      headingFontSizePx: 22,
      bodyFontSizePx: 16,
      bodyLineHeight: 1.4,
    };
  }

  return {
    titleFontSizePx: 34,
    introFontSizePx: 14,
    itemGapPx: 18,
    iconSizePx: 22,
    headingFontSizePx: 18,
    bodyFontSizePx: 13,
    bodyLineHeight: 1.35,
  };
};

const computeSlide11Sizing = (screenWidth: number): Slide11Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      introFontSizePx: 22,
      blockGapPx: 28,
      tableFontSizePx: 24,
      tableHeaderFontSizePx: 26,
      tableRowGapPx: 12,
      summaryFontSizePx: 24,
      panelWidthPercent: 42,
      panelPaddingPx: 32,
      panelTitleFontSizePx: 26,
      panelPriceFontSizePx: 30,
      panelItemFontSizePx: 18,
      panelIconSizePx: 24,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      introFontSizePx: 18,
      blockGapPx: 22,
      tableFontSizePx: 19,
      tableHeaderFontSizePx: 22,
      tableRowGapPx: 10,
      summaryFontSizePx: 20,
      panelWidthPercent: 40,
      panelPaddingPx: 24,
      panelTitleFontSizePx: 22,
      panelPriceFontSizePx: 24,
      panelItemFontSizePx: 14,
      panelIconSizePx: 20,
    };
  }

  return {
    titleFontSizePx: 34,
    introFontSizePx: 14,
    blockGapPx: 18,
    tableFontSizePx: 14,
    tableHeaderFontSizePx: 17,
    tableRowGapPx: 8,
    summaryFontSizePx: 16,
    panelWidthPercent: 44,
    panelPaddingPx: 18,
    panelTitleFontSizePx: 18,
    panelPriceFontSizePx: 20,
    panelItemFontSizePx: 12,
    panelIconSizePx: 16,
  };
};

const computeSlide12Sizing = (screenWidth: number): Slide12Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      cardGapPx: 26,
      cardRadiusPx: 32,
      cardPaddingX: 34,
      cardPaddingY: 28,
      cardTitleFontSizePx: 30,
      bodyFontSizePx: 18,
      bodyLineHeight: 1.5,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      cardGapPx: 22,
      cardRadiusPx: 28,
      cardPaddingX: 28,
      cardPaddingY: 24,
      cardTitleFontSizePx: 24,
      bodyFontSizePx: 15,
      bodyLineHeight: 1.45,
    };
  }

  return {
    titleFontSizePx: 34,
    cardGapPx: 16,
    cardRadiusPx: 22,
    cardPaddingX: 20,
    cardPaddingY: 18,
    cardTitleFontSizePx: 18,
    bodyFontSizePx: 12,
    bodyLineHeight: 1.4,
  };
};

const computeSlide13Sizing = (screenWidth: number): Slide13Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 58,
      bodyFontSizePx: 18,
      gridGapPx: 26,
      tileRadiusPx: 26,
      tilePaddingPx: 22,
      placeholderFontSizePx: 20,
      bottomPaddingPx: 28,
      bottomTitleFontSizePx: 26,
      bottomBodyFontSizePx: 18,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 48,
      bodyFontSizePx: 15,
      gridGapPx: 20,
      tileRadiusPx: 22,
      tilePaddingPx: 18,
      placeholderFontSizePx: 16,
      bottomPaddingPx: 22,
      bottomTitleFontSizePx: 22,
      bottomBodyFontSizePx: 15,
    };
  }

  return {
    titleFontSizePx: 32,
    bodyFontSizePx: 12,
    gridGapPx: 14,
    tileRadiusPx: 18,
    tilePaddingPx: 14,
    placeholderFontSizePx: 13,
    bottomPaddingPx: 16,
    bottomTitleFontSizePx: 18,
    bottomBodyFontSizePx: 12,
  };
};

const computeSlide14Sizing = (screenWidth: number): Slide14Sizing => {
  if (screenWidth >= 2440) {
    return {
      titleFontSizePx: 64,
      subtitleFontSizePx: 24,
      gridGapPx: 30,
      cardRadiusPx: 30,
      cardPaddingPx: 26,
      qrSizePx: 220,
    };
  }

  if (screenWidth >= 1920) {
    return {
      titleFontSizePx: 52,
      subtitleFontSizePx: 20,
      gridGapPx: 24,
      cardRadiusPx: 24,
      cardPaddingPx: 20,
      qrSizePx: 180,
    };
  }

  return {
    titleFontSizePx: 36,
    subtitleFontSizePx: 14,
    gridGapPx: 16,
    cardRadiusPx: 20,
    cardPaddingPx: 16,
    qrSizePx: 140,
  };
};

const FARM_MODEL_URL = "/presentation/farm.glb";

const FarmModel = ({
  scale,
  rotation,
}: {
  scale: number;
  rotation?: [number, number, number];
}) => {
  const { scene } = useGLTF(FARM_MODEL_URL);
  return <Clone object={scene} scale={scale} rotation={rotation} />;
};

const ModelCard = ({
  label,
  heightPx,
  labelFontSizePx,
  radiusPx,
  scale,
  rotation,
  autoRotate = false,
  autoRotateSpeed = 0.8,
  className,
}: {
  label: string;
  heightPx: number | string;
  labelFontSizePx: number;
  radiusPx: number;
  scale: number;
  rotation?: [number, number, number];
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  className?: string;
}) => (
  <div
    className={`flex flex-col border border-white/10 bg-white/5 ${className ?? ""}`}
    style={{
      borderRadius: `${radiusPx}px`,
      height: typeof heightPx === "number" ? `${heightPx}px` : heightPx,
      overflow: "hidden",
    }}
  >
    <div
      className="px-5 py-3 text-slate-100/90"
      style={{ fontSize: `${labelFontSizePx}px`, fontWeight: 600 }}
    >
      {label}
    </div>
    <div className="relative flex-1">
      <Canvas
        dpr={[1, 2]}
        frameloop="always"
        camera={{ position: [0, 0, 3.2], fov: 45 }}
        style={{ width: "100%", height: "100%", touchAction: "none" }}
        className="cursor-grab active:cursor-grabbing"
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 4, 5]} intensity={0.9} />
        <Suspense fallback={null}>
          <Bounds fit clip margin={1.1}>
            <FarmModel scale={scale} rotation={rotation} />
          </Bounds>
        </Suspense>
        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom={false}
          enableRotate={true}
          enableDamping
          dampingFactor={0.08}
          autoRotate={autoRotate}
          autoRotateSpeed={autoRotateSpeed}
        />
      </Canvas>
    </div>
  </div>
);

useGLTF.preload(FARM_MODEL_URL);

export default function PresentationPage() {
  const [isStarted, setIsStarted] = useState(false);
  const [taglineText, setTaglineText] = useState("");
  const [logoVisible, setLogoVisible] = useState(false);
  const [introLogoWidthPx, setIntroLogoWidthPx] = useState(0);
  const [introCurrentWidthPx, setIntroCurrentWidthPx] = useState(0);
  const [introShifted, setIntroShifted] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);
  const [brandPinned, setBrandPinned] = useState(false);
  const [logoSizePx, setLogoSizePx] = useState(300);
  const [monitorWarningDismissed, setMonitorWarningDismissed] = useState(false);
  const [monitorUnsupported, setMonitorUnsupported] = useState(false);
  const [monitorInfo, setMonitorInfo] = useState<{ width: number; height: number; ratio: number } | null>(null);
  const [teamSlideSizing, setTeamSlideSizing] = useState<TeamSlideSizing>(() => computeTeamSlideSizing(1280));
  const [slide3Sizing, setSlide3Sizing] = useState<Slide3Sizing>(() => computeSlide3Sizing(1280));
  const [slide4Sizing, setSlide4Sizing] = useState<Slide4Sizing>(() => computeSlide4Sizing(1280));
  const [slide5Sizing, setSlide5Sizing] = useState<Slide5Sizing>(() => computeSlide5Sizing(1280));
  const [slide8Sizing, setSlide8Sizing] = useState<Slide8Sizing>(() => computeSlide8Sizing(1280));
  const [slide6Sizing, setSlide6Sizing] = useState<Slide6Sizing>(() => computeSlide6Sizing(1280));
  const [slideInfoSizing, setSlideInfoSizing] = useState<SlideInfoSizing>(() => computeSlideInfoSizing(1280));
  const [slide9Sizing, setSlide9Sizing] = useState<Slide9Sizing>(() => computeSlide9Sizing(1280));
  const [slide10Sizing, setSlide10Sizing] = useState<Slide10Sizing>(() => computeSlide10Sizing(1280));
  const [slide11Sizing, setSlide11Sizing] = useState<Slide11Sizing>(() => computeSlide11Sizing(1280));
  const [slide12Sizing, setSlide12Sizing] = useState<Slide12Sizing>(() => computeSlide12Sizing(1280));
  const [slide13Sizing, setSlide13Sizing] = useState<Slide13Sizing>(() => computeSlide13Sizing(1280));
  const [slide14Sizing, setSlide14Sizing] = useState<Slide14Sizing>(() => computeSlide14Sizing(1280));
  const [slide6AutoRotate, setSlide6AutoRotate] = useState(false);
  const [slide8HintVisible, setSlide8HintVisible] = useState(true);

  const slideFrameRef = useRef<HTMLDivElement | null>(null);
  const logoMeasureRef = useRef<HTMLSpanElement | null>(null);
  const taglineMeasureRef = useRef<HTMLSpanElement | null>(null);
  const introMetricsRef = useRef<{
    logoWidth: number;
    fullWidth: number;
    taglineScale: number;
    taglineBoxWidth: number;
  } | null>(null);
  const slide3BentoRef = useRef<HTMLDivElement | null>(null);
  const slide4BentoRef = useRef<HTMLDivElement | null>(null);
  const slide5BentoRef = useRef<HTMLDivElement | null>(null);
  const slide14BentoRef = useRef<HTMLDivElement | null>(null);
  const slide8ScrollRef = useRef<HTMLDivElement | null>(null);
  const slide8AutoScrolledRef = useRef(false);
  const slide6RotateTimerRef = useRef<number | null>(null);

  const introTaglineFinal = "- код изменяющий будущее";

  const computeIntroMetrics = useCallback(() => {
    const slideWidth = slideFrameRef.current?.getBoundingClientRect().width ?? 0;
    const logoWidth = logoMeasureRef.current?.getBoundingClientRect().width ?? 0;
    const taglineWidth = taglineMeasureRef.current?.getBoundingClientRect().width ?? 0;

    if (!slideWidth || !taglineWidth || !logoWidth) return null;

    const maxWidth = Math.max(0, slideWidth - 32);
    const safeLogoWidth = Math.min(logoWidth, maxWidth);
    const availableTaglineWidth = Math.max(0, maxWidth - safeLogoWidth - INTRO_GAP_PX);
    const taglineScale = Math.min(1, availableTaglineWidth / taglineWidth);
    const taglineBoxWidth = taglineWidth * taglineScale;
    const safeFullWidth = Math.min(safeLogoWidth + INTRO_GAP_PX + taglineBoxWidth, maxWidth);
    return { logoWidth: safeLogoWidth, fullWidth: safeFullWidth, taglineScale, taglineBoxWidth };
  }, []);

  const slides = useMemo(
    () => [
      {
        title: "Презентация",
        subtitle: "A-Farm — платформа для умной фермы",
        bullets: [
          "Мониторинг устройств и зон в реальном времени",
          "Управление поливом и сценариями автоматизации",
          "Аналитика показателей и история телеметрии",
        ],
      },
      {
        title: "Проблема",
        subtitle: "Ферме нужна прозрачность и контроль",
        bullets: [
          "Данные разрознены: датчики, контроллеры, журналы",
          "Сложно быстро понять, где и что происходит",
          "Реакция на инциденты занимает слишком много времени",
        ],
      },
      {
        title: "Решение",
        subtitle: "Единое окно управления",
        bullets: [
          "Дашборд состояния зон и устройств",
          "Управление действиями: запуск, пауза, расписание",
          "События и уведомления о отклонениях",
        ],
      },
      {
        title: "Мониторинг",
        subtitle: "Данные здесь и сейчас",
        bullets: [
          "Температура, влажность, давление, расход",
          "Статус клапанов и контроллеров",
          "Визуальные индикаторы и быстрые фильтры",
        ],
      },
      {
        title: "Аналитика",
        subtitle: "История и тренды",
        bullets: [
          "Графики по периодам и сравнение зон",
          "Поиск аномалий и причин отклонений",
          "Экспорт данных для отчётности",
        ],
      },
      {
        title: "Автоматизация",
        subtitle: "Сценарии и правила",
        bullets: [
          "Расписания и условия запуска",
          "Лимиты, защита от ошибок, безопасные стопы",
          "Шаблоны сценариев для типовых культур",
        ],
      },
      {
        title: "Интеграции",
        subtitle: "Подключение и расширение",
        bullets: [
          "Поддержка разных контроллеров и протоколов",
          "API для внешних систем и мобильных клиентов",
          "Роли и доступы для команды",
        ],
      },
      {
        title: "Дальше",
        subtitle: "Что будет добавлено",
        bullets: [
          "Страница статуса работ и инцидентов",
          "Настраиваемые отчёты и алерты",
          "Больше визуализаций и виджетов",
        ],
      },
      {
        title: "Конкуренты",
        subtitle: "Сравнение с косвенными решениями",
        bullets: [
          "Aero Farms — автономные сенсорные фермы",
          "iFarm — ПО для управления гидропоникой",
          "Отсутствие полного цикла автономного управления",
        ],
      },
      {
        title: "Ключевые преимущества",
        subtitle: "Полный цикл автономного управления",
        bullets: [
          "ИИ управляет микроклиматом и режимами",
          "Учёт региона, сезона и конкретных растений",
          "Чат-бот с рекомендациями по выращиванию",
        ],
      },
      {
        title: "Себестоимость и прибыль",
        subtitle: "Экономика проекта",
        bullets: [
          "Стоимость комплекта — 1890р",
          "Рекомендованная цена — 7000р",
          "Маржа — около 5000р",
        ],
      },
      {
        title: "SWOT анализ",
        subtitle: "Сильные и слабые стороны",
        bullets: ["Сильные стороны", "Слабые стороны", "Возможности", "Угрозы"],
      },
      {
        title: "Результаты и особенность",
        subtitle: "Итоги проекта и ключевое отличие",
        bullets: [],
      },
      {
        title: "Спасибо за внимание",
        subtitle: "GitLab проекта и кода",
        bullets: [],
      },
    ],
    [],
  );

  const [slideIndex, setSlideIndex] = useState(0);
  const [slide11PanelOpen, setSlide11PanelOpen] = useState(false);

  const goPrev = useCallback(() => {
    if (!isStarted) return;
    setSlideIndex((current) => Math.max(0, current - 1));
  }, [isStarted]);

  const goNext = useCallback(() => {
    if (!isStarted) return;
    if (slideIndex === 10 && !slide11PanelOpen) {
      setSlide11PanelOpen(true);
      return;
    }
    setSlideIndex((current) => Math.min(slides.length - 1, current + 1));
  }, [isStarted, slide11PanelOpen, slideIndex, slides.length]);

  const startPresentation = useCallback(() => {
    setLogoVisible(true);
    setIsStarted(true);
  }, []);

  useEffect(() => {
    try {
      setMonitorWarningDismissed(window.localStorage.getItem(MONITOR_WARNING_STORAGE_KEY) === "1");
    } catch {
      setMonitorWarningDismissed(false);
    }
  }, []);

  useEffect(() => {
    const computeLogoSize = (screenWidth: number) => {
      if (screenWidth >= 2560) return 350;
      if (screenWidth >= 1920) return 300;
      if (screenWidth >= 1280) return 150;
      return 150;
    };

    const isSupported = (screenWidth: number, screenHeight: number) => {
      if (screenWidth < 1280) return false;
      const ratio = screenWidth / Math.max(1, screenHeight);
      return Math.abs(ratio - TARGET_ASPECT_RATIO) <= 0.02;
    };

    const check = () => {
      const screenWidth = window.screen?.width ?? window.innerWidth;
      const screenHeight = window.screen?.height ?? window.innerHeight;
      const ratio = screenWidth / Math.max(1, screenHeight);

      setMonitorInfo({ width: screenWidth, height: screenHeight, ratio });
      setLogoSizePx(computeLogoSize(screenWidth));
      setTeamSlideSizing(computeTeamSlideSizing(screenWidth));
      setSlide3Sizing(computeSlide3Sizing(screenWidth));
      setSlide4Sizing(computeSlide4Sizing(screenWidth));
      setSlide5Sizing(computeSlide5Sizing(screenWidth));
      setSlide8Sizing(computeSlide8Sizing(screenWidth));
      setSlide6Sizing(computeSlide6Sizing(screenWidth));
      setSlideInfoSizing(computeSlideInfoSizing(screenWidth));
      setSlide9Sizing(computeSlide9Sizing(screenWidth));
      setSlide10Sizing(computeSlide10Sizing(screenWidth));
      setSlide11Sizing(computeSlide11Sizing(screenWidth));
      setSlide12Sizing(computeSlide12Sizing(screenWidth));
      setSlide13Sizing(computeSlide13Sizing(screenWidth));
      setSlide14Sizing(computeSlide14Sizing(screenWidth));
      setMonitorUnsupported(!isSupported(screenWidth, screenHeight));
    };

    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const closeMonitorWarning = useCallback(() => {
    setMonitorWarningDismissed(true);
    try {
      window.localStorage.setItem(MONITOR_WARNING_STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const {
    centerShiftYPx,
    quantLogoWidthPx,
    line1FontSizePx,
    line2FontSizePx,
    lineProjectFontSizePx,
    line3FontSizePx,
    line1MarginTopPx,
    line2MarginTopPx,
    lineProjectMarginTopPx,
    line3MarginTopPx,
    photosBottomOffsetPx,
    photosSidePaddingPx,
    photosGapPx,
    memberPhotoSizePx,
    memberNameFontSizePx,
    memberNameMarginTopPx,
    memberPhotoRadiusPx,
  } = teamSlideSizing;

  const {
    titleFontSizePx,
    sectionGapPx,
    gridGapPx,
    cardPaddingX,
    cardPaddingY,
    cardRadiusPx,
    columnTitleFontSizePx,
    listFontSizePx,
    listLineHeight,
    listItemGapPx,
    listMarginTopPx,
    footerFontSizePx,
    footerOffsetPx,
    footerReservePx,
  } = slide3Sizing;

  const {
    titleFontSizePx: slide4TitleFontSizePx,
    gridGapPx: slide4GridGapPx,
    cardPaddingX: slide4CardPaddingX,
    cardPaddingY: slide4CardPaddingY,
    cardRadiusPx: slide4CardRadiusPx,
    cardTitleFontSizePx: slide4CardTitleFontSizePx,
    cardTextLineHeight: slide4CardTextLineHeight,
  } = slide4Sizing;

  const {
    titleFontSizePx: slide5TitleFontSizePx,
    gridGapPx: slide5GridGapPx,
    cardPaddingX: slide5CardPaddingX,
    cardPaddingY: slide5CardPaddingY,
    cardRadiusPx: slide5CardRadiusPx,
    cardTitleFontSizePx: slide5CardTitleFontSizePx,
    cardTextFontSizePx: slide5CardTextFontSizePx,
    cardTextLineHeight: slide5CardTextLineHeight,
  } = slide5Sizing;

  const {
    titleFontSizePx: slide8TitleFontSizePx,
    gridGapPx: slide8GridGapPx,
    cardPaddingX: slide8CardPaddingX,
    cardPaddingY: slide8CardPaddingY,
    cardRadiusPx: slide8CardRadiusPx,
    cardTitleFontSizePx: slide8CardTitleFontSizePx,
    cardTextFontSizePx: slide8CardTextFontSizePx,
    imageHeightPx: slide8ImageHeightPx,
    cardMinHeightPx: slide8CardMinHeightPx,
    scrollHintPx: slide8ScrollHintPx,
  } = slide8Sizing;

  const {
    titleFontSizePx: slide6TitleFontSizePx,
    columnGapPx: slide6ColumnGapPx,
    cardGapPx: slide6CardGapPx,
    cardPaddingX: slide6CardPaddingX,
    cardPaddingY: slide6CardPaddingY,
    cardRadiusPx: slide6CardRadiusPx,
    sectionTitleFontSizePx: slide6SectionTitleFontSizePx,
    bodyFontSizePx: slide6BodyFontSizePx,
    bodyLineHeight: slide6BodyLineHeight,
    listMarginTopPx: slide6ListMarginTopPx,
    listGapPx: slide6ListGapPx,
    modelCardHeightPx,
    modelLabelFontSizePx,
    modelScale,
  } = slide6Sizing;

  const {
    titleFontSizePx: slideInfoTitleFontSizePx,
    sectionGapPx: slideInfoSectionGapPx,
    gridGapPx: slideInfoGridGapPx,
    cardPaddingX: slideInfoCardPaddingX,
    cardPaddingY: slideInfoCardPaddingY,
    cardRadiusPx: slideInfoCardRadiusPx,
    sectionTitleFontSizePx: slideInfoSectionTitleFontSizePx,
    bodyFontSizePx: slideInfoBodyFontSizePx,
    bodyLineHeight: slideInfoBodyLineHeight,
    itemGapPx: slideInfoItemGapPx,
  } = slideInfoSizing;

  const {
    titleFontSizePx: slide9TitleFontSizePx,
    subtitleFontSizePx: slide9SubtitleFontSizePx,
    gapPx: slide9GapPx,
    blockRadiusPx: slide9BlockRadiusPx,
    blockPaddingPx: slide9BlockPaddingPx,
    blockTitleFontSizePx: slide9BlockTitleFontSizePx,
    bodyFontSizePx: slide9BodyFontSizePx,
    bodyLineHeight: slide9BodyLineHeight,
  } = slide9Sizing;

  const {
    titleFontSizePx: slide10TitleFontSizePx,
    introFontSizePx: slide10IntroFontSizePx,
    itemGapPx: slide10ItemGapPx,
    iconSizePx: slide10IconSizePx,
    headingFontSizePx: slide10HeadingFontSizePx,
    bodyFontSizePx: slide10BodyFontSizePx,
    bodyLineHeight: slide10BodyLineHeight,
  } = slide10Sizing;

  const {
    titleFontSizePx: slide11TitleFontSizePx,
    introFontSizePx: slide11IntroFontSizePx,
    blockGapPx: slide11BlockGapPx,
    tableFontSizePx: slide11TableFontSizePx,
    tableHeaderFontSizePx: slide11TableHeaderFontSizePx,
    tableRowGapPx: slide11TableRowGapPx,
    summaryFontSizePx: slide11SummaryFontSizePx,
    panelWidthPercent: slide11PanelWidthPercent,
    panelPaddingPx: slide11PanelPaddingPx,
    panelTitleFontSizePx: slide11PanelTitleFontSizePx,
    panelPriceFontSizePx: slide11PanelPriceFontSizePx,
    panelItemFontSizePx: slide11PanelItemFontSizePx,
    panelIconSizePx: slide11PanelIconSizePx,
  } = slide11Sizing;

  const {
    titleFontSizePx: slide12TitleFontSizePx,
    cardGapPx: slide12CardGapPx,
    cardRadiusPx: slide12CardRadiusPx,
    cardPaddingX: slide12CardPaddingX,
    cardPaddingY: slide12CardPaddingY,
    cardTitleFontSizePx: slide12CardTitleFontSizePx,
    bodyFontSizePx: slide12BodyFontSizePx,
    bodyLineHeight: slide12BodyLineHeight,
  } = slide12Sizing;

  const {
    titleFontSizePx: slide13TitleFontSizePx,
    bodyFontSizePx: slide13BodyFontSizePx,
    gridGapPx: slide13GridGapPx,
    tileRadiusPx: slide13TileRadiusPx,
    tilePaddingPx: slide13TilePaddingPx,
    placeholderFontSizePx: slide13PlaceholderFontSizePx,
    bottomPaddingPx: slide13BottomPaddingPx,
    bottomTitleFontSizePx: slide13BottomTitleFontSizePx,
    bottomBodyFontSizePx: slide13BottomBodyFontSizePx,
  } = slide13Sizing;

  const {
    titleFontSizePx: slide14TitleFontSizePx,
    subtitleFontSizePx: slide14SubtitleFontSizePx,
    gridGapPx: slide14GridGapPx,
    cardRadiusPx: slide14CardRadiusPx,
    cardPaddingPx: slide14CardPaddingPx,
    qrSizePx: slide14QrSizePx,
  } = slide14Sizing;

  useEffect(() => {
    setBrandPinned(slideIndex > 1);
  }, [slideIndex]);

  useEffect(() => {
    if (slideIndex !== 5) {
      setSlide6AutoRotate(false);
      if (slide6RotateTimerRef.current) {
        window.clearTimeout(slide6RotateTimerRef.current);
        slide6RotateTimerRef.current = null;
      }
      return;
    }

    setSlide6AutoRotate(true);
    if (slide6RotateTimerRef.current) {
      window.clearTimeout(slide6RotateTimerRef.current);
    }
    slide6RotateTimerRef.current = window.setTimeout(() => {
      setSlide6AutoRotate(false);
      slide6RotateTimerRef.current = null;
    }, 2800);

    return () => {
      if (slide6RotateTimerRef.current) {
        window.clearTimeout(slide6RotateTimerRef.current);
        slide6RotateTimerRef.current = null;
      }
    };
  }, [slideIndex]);

  useEffect(() => {
    if (slideIndex !== 10) setSlide11PanelOpen(false);
  }, [slideIndex]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (!isStarted) return;

      if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " " || event.key === "Enter") {
        event.preventDefault();
        goNext();
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "PageUp" || event.key === "Backspace") {
        event.preventDefault();
        goPrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, isStarted]);

  useEffect(() => {
    if (!isStarted) return;

    setSlideIndex(0);
    setSlide11PanelOpen(false);
    setLogoVisible(true);
    setTaglineText("");
    setIntroShifted(false);
    setBrandPinned(false);

    window.requestAnimationFrame(() => {
      const metrics = computeIntroMetrics();
      if (!metrics) return;
      introMetricsRef.current = metrics;
      setIntroLogoWidthPx(metrics.logoWidth);
      setIntroCurrentWidthPx(metrics.logoWidth);
    });

    let delayTimer: number | undefined;
    let fastTimer: number | undefined;

    const shiftTimer = window.setTimeout(() => {
      setIntroShifted(true);
      const metrics = introMetricsRef.current ?? computeIntroMetrics();
      if (metrics) {
        introMetricsRef.current = metrics;
        setIntroCurrentWidthPx(metrics.fullWidth);
      }

      delayTimer = window.setTimeout(() => {
        let j = 0;
        fastTimer = window.setInterval(() => {
          j += 1;
          setTaglineText(introTaglineFinal.slice(0, j));
          if (j >= introTaglineFinal.length) {
            window.clearInterval(fastTimer);
            setTaglineText(introTaglineFinal);
          }
        }, 22);
      }, 160);
    }, 560);

    return () => {
      if (shiftTimer) window.clearTimeout(shiftTimer);
      if (delayTimer) window.clearTimeout(delayTimer);
      if (fastTimer) window.clearInterval(fastTimer);
    };
  }, [computeIntroMetrics, introTaglineFinal, isStarted]);

  useEffect(() => {
    if (!isStarted) return;

    const timer = window.setInterval(() => {
      setCursorVisible((current) => !current);
    }, 520);

    return () => window.clearInterval(timer);
  }, [isStarted]);

  useEffect(() => {
    if (slideIndex !== 7) {
      slide8AutoScrolledRef.current = false;
      return;
    }
    if (slide8AutoScrolledRef.current) return;
    const target = slide8ScrollRef.current;
    if (!target) return;
    target.scrollTop = 0;
    let attempts = 0;
    const maxAttempts = 10;
    let downTimer: number | undefined;
    let upTimer: number | undefined;
    let finalizeTimer: number | undefined;
    const tryScroll = () => {
      const current = slide8ScrollRef.current;
      if (!current) return;
      const offset = Math.min(slide8ScrollHintPx, current.scrollHeight - current.clientHeight);
      if (offset > 0) {
        slide8AutoScrolledRef.current = true;
        downTimer = window.setTimeout(() => {
          current.scrollTo({ top: offset, behavior: "smooth" });
          upTimer = window.setTimeout(() => {
            current.scrollTo({ top: 0, behavior: "smooth" });
            finalizeTimer = window.setTimeout(() => {
              current.scrollTop = 0;
            }, 350);
          }, 600);
        }, 80);
        return;
      }
      attempts += 1;
      if (attempts < maxAttempts) {
        window.setTimeout(tryScroll, 120);
      }
    };

    window.setTimeout(tryScroll, 120);
    return () => {
      if (downTimer) window.clearTimeout(downTimer);
      if (upTimer) window.clearTimeout(upTimer);
      if (finalizeTimer) window.clearTimeout(finalizeTimer);
    };
  }, [slide8ScrollHintPx, slideIndex]);

  useEffect(() => {
    if (slideIndex !== 7) {
      setSlide8HintVisible(true);
      return;
    }

    setSlide8HintVisible(true);
    const target = slide8ScrollRef.current;
    if (!target) return;
    const handleScroll = () => {
      if (target.scrollTop > 8) {
        setSlide8HintVisible(false);
      }
    };

    target.addEventListener("scroll", handleScroll, { passive: true });
    const timer = window.setTimeout(() => setSlide8HintVisible(false), 2400);

    return () => {
      target.removeEventListener("scroll", handleScroll);
      window.clearTimeout(timer);
    };
  }, [slideIndex]);

	  useEffect(() => {
	    if (!isStarted) return;
	    const onResize = () => {
	      const metrics = computeIntroMetrics();
	      if (!metrics) return;
	      introMetricsRef.current = metrics;
	      setIntroLogoWidthPx(metrics.logoWidth);
	      setIntroCurrentWidthPx(brandPinned ? metrics.logoWidth : (introShifted ? metrics.fullWidth : metrics.logoWidth));
	    };

	    onResize();
	    window.addEventListener("resize", onResize);
	    return () => window.removeEventListener("resize", onResize);
	  }, [brandPinned, computeIntroMetrics, introShifted, isStarted, logoSizePx]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05070f] text-white">
      {monitorUnsupported && !monitorWarningDismissed && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-6 py-10 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-[#05070f]/95 p-7 shadow-[0_30px_90px_rgba(0,0,0,0.55)]">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Монитор не поддерживается</h2>
            <p className="mt-3 text-sm text-slate-200/80 sm:text-base">
              Презентация рассчитана на экран <span className="font-semibold text-slate-100/90">16:9</span> и ширину{" "}
              <span className="font-semibold text-slate-100/90">1280px+</span>.
            </p>
            {monitorInfo && (
              <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-200/80 sm:text-sm">
                Обнаружено: {monitorInfo.width}×{monitorInfo.height} (соотношение {monitorInfo.ratio.toFixed(3)})
              </p>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={closeMonitorWarning}
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-sky-500 via-sky-400 to-sky-600 px-6 py-2.5 text-sm font-semibold text-slate-900 shadow-[0_12px_30px_rgba(56,189,248,0.25)] transition hover:shadow-[0_16px_45px_rgba(56,189,248,0.35)]"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(77,163,255,0.22),_transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.18),_transparent_65%)] blur-3xl" />

      <div className="relative z-10 flex min-h-screen w-full flex-col gap-6 px-6 py-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">A-Farm</h1>
            <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200/80 backdrop-blur">
              {slideIndex + 1} / {slides.length}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-slate-100/90 backdrop-blur transition hover:bg-white/10"
            >
              На главную
            </Link>
            <button
              type="button"
              onClick={goPrev}
              disabled={!isStarted || slideIndex === 0}
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-slate-100/90 backdrop-blur transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Предыдущий
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={!isStarted || slideIndex === slides.length - 1}
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-sky-500 via-sky-400 to-sky-600 px-5 py-2 text-sm font-semibold text-slate-900 shadow-[0_12px_30px_rgba(56,189,248,0.25)] transition hover:shadow-[0_16px_45px_rgba(56,189,248,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Следующий
            </button>
          </div>
        </header>

        <section className="flex flex-1 items-center justify-center">
          <div
            className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/5 backdrop-blur"
            style={{
              width: "min(calc(100vw - 48px), calc((100vh - 240px) * 16 / 9))",
              aspectRatio: "16 / 9",
              cursor: isStarted ? "default" : "pointer",
            }}
            role="button"
            tabIndex={0}
            aria-label={isStarted ? "Слайд презентации" : "Нажмите, чтобы запустить презентацию"}
            onClick={() => {
              if (!isStarted) startPresentation();
            }}
            onKeyDown={(event) => {
              if (isStarted) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                startPresentation();
              }
            }}
            ref={slideFrameRef}
          >
            <div
              className="pointer-events-none absolute z-20"
              style={{
                top: brandPinned ? "clamp(14px, 1.6vw, 28px)" : "50%",
                right: brandPinned ? "clamp(14px, 1.6vw, 28px)" : "auto",
                left: brandPinned ? "auto" : "50%",
                transform: brandPinned ? "translate(0, 0) scale(0.55)" : "translate(-50%, -50%) scale(1)",
                transformOrigin: "top right",
                transition: "top 520ms ease, right 520ms ease, left 520ms ease, transform 520ms ease, opacity 320ms ease",
                opacity: isStarted && slideIndex !== 1 ? 1 : 0,
                filter: "drop-shadow(0 18px 60px rgba(0, 0, 0, 0.35))",
              }}
              aria-hidden
	              >
	              <div
	                style={{
		                  width: brandPinned
		                    ? introLogoWidthPx
		                      ? `${introLogoWidthPx}px`
		                      : "auto"
		                    : introCurrentWidthPx
		                      ? `${introCurrentWidthPx}px`
		                      : "auto",
			                  height: `${logoSizePx}px`,
			                  transition: "width 420ms ease-out",
			                }}
			              >
		                <div
		                  style={{
		                    display: "flex",
		                    alignItems: "center",
		                    justifyContent: brandPinned ? "flex-start" : (introShifted ? "flex-start" : "center"),
			                    gap: `${INTRO_GAP_PX}px`,
		                    fontFamily:
		                      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
		                    fontWeight: 700,
		                    fontSize: INTRO_LINE_FONT_SIZE,
	                    lineHeight: 1.05,
	                    letterSpacing: "0.02em",
	                    color: "rgba(45, 212, 191, 0.95)",
	                    whiteSpace: "pre",
	                    userSelect: "none",
	                  }}
	                >
		                  <img
		                    src={codcLogoPng.src}
		                    alt=""
		                    style={{
		                      width: `${logoSizePx}px`,
		                      height: `${logoSizePx}px`,
		                      objectFit: "contain",
		                      display: "block",
		                      opacity: logoVisible || brandPinned ? 1 : 0,
		                      transition: "opacity 220ms ease",
		                    }}
		                  />
		                  <span
		                    style={{
		                      opacity: brandPinned ? 0 : 1,
		                      transition: "opacity 220ms ease",
		                      display: "inline-block",
		                      overflow: "hidden",
		                      width: introShifted
		                        ? introMetricsRef.current?.taglineBoxWidth
		                          ? `${introMetricsRef.current.taglineBoxWidth}px`
		                          : "auto"
		                        : "auto",
		                    }}
		                  >
		                    <span
		                      style={{
		                        display: "inline-block",
		                        transform: introShifted
		                          ? `scale(${introMetricsRef.current?.taglineScale ?? 1})`
		                          : "scale(1)",
		                        transformOrigin: "left center",
		                      }}
		                    >
		                      {taglineText}
		                      <span style={{ opacity: cursorVisible && isStarted && !brandPinned ? 1 : 0 }} aria-hidden>
		                        _
		                      </span>
		                    </span>
		                  </span>
		                </div>
		              </div>
		            </div>

            <div
              className="flex h-full w-full transition-transform duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `translateX(-${slideIndex * 100}%)` }}
            >
              {slides.map((slide, index) => {
                const isActiveSlide = slideIndex === index && (isStarted || index === 0);
                const slideActiveClass = isActiveSlide ? " slide-animate" : "";
                if (index === 0) {
                  return (
                    <article
                      key={`${slide.title}-${index}`}
                      className={`relative flex h-full w-full shrink-0 flex-col items-center justify-center px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div
                        className="absolute inset-0 float-slow"
                        style={{
                          background:
                            "radial-gradient(circle at 30% 35%, rgba(45, 212, 191, 0.25), transparent 55%), radial-gradient(circle at 70% 55%, rgba(56, 189, 248, 0.20), transparent 60%)",
                        }}
                      />

                      {!isStarted && (
                        <div className="fade-up absolute left-1/2 top-6 z-20 w-[min(92%,980px)] -translate-x-1/2">
                          <div className="flex items-center justify-between gap-4 rounded-full border border-white/10 bg-black/35 px-5 py-3 text-sm text-slate-100/90 backdrop-blur">
                            <span className="font-semibold">
                              Нажмите на презентацию, чтобы запустить
                            </span>
                            <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-100/80">
                              Нажать
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="relative z-10 flex w-full flex-col items-center justify-center gap-6">
                        <span
                          ref={logoMeasureRef}
                          style={{
                            position: "absolute",
                            visibility: "hidden",
                            pointerEvents: "none",
                          }}
                        >
	                          <img src={codcLogoPng.src} alt="" width={logoSizePx} height={logoSizePx} />
	                        </span>
                        <span
                          ref={taglineMeasureRef}
                          style={{
                            position: "absolute",
                            visibility: "hidden",
                            whiteSpace: "pre",
                            fontFamily:
                              "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
                            fontWeight: 700,
                            fontSize: INTRO_LINE_FONT_SIZE,
                            lineHeight: 1.05,
                            letterSpacing: "0.02em",
                            pointerEvents: "none",
                          }}
                        >
                          {introTaglineFinal}_
	                        </span>

                        {!isStarted && (
                          <div className="flex flex-col items-center gap-3 text-center text-slate-100/90">
                            <span className="sr-only">{slide.title}</span>
                            <FuzzyText fontSize="clamp(2.4rem, 7vw, 5.6rem)" fontWeight={800} enableHover={false} baseIntensity={0.16}>
                              {slide.title}
                            </FuzzyText>
                            <div
                              className="fade-up text-slate-200/85"
                              style={{ fontSize: "clamp(1rem, 1.4vw, 1.5rem)", animationDelay: "120ms" }}
                            >
                              {slide.subtitle}
                            </div>
                          </div>
                        )}

                        <div
                          className="fade-up max-w-[min(1200px,92%)] text-center text-slate-200/70"
                          style={{ fontSize: "clamp(0.95rem, 1.25vw, 1.25rem)", animationDelay: "240ms" }}
                        >
                          {isStarted ? "" : "Готово к запуску"}
                        </div>
                      </div>
                    </article>
                  );
                }

                if (index === 1) {
                  return (
                    <article
                      key="team-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div
                        className="absolute left-1/2 top-1/2 flex w-[min(92%,1100px)] -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center"
                        style={{ transform: `translate(-50%, -50%) translateY(-${centerShiftYPx}px)` }}
                      >
                        <img
                          src={quantLogoPng.src}
                          alt=""
                          className="fade-up"
                          style={{
                            width: `${quantLogoWidthPx}px`,
                            height: "auto",
                            objectFit: "contain",
                            display: "block",
                            filter: "drop-shadow(0 20px 70px rgba(0,0,0,0.4))",
                            animationDelay: "80ms",
                          }}
                        />

                        <div
                          className="fade-up font-semibold tracking-tight text-slate-100"
                          style={{ marginTop: `${line1MarginTopPx}px`, fontSize: `${line1FontSizePx}px`, lineHeight: 1.1 }}
                        >
                          Команда &quot;КодСи&quot;
                        </div>
                        <div
                          className="fade-up font-medium text-slate-200/90"
                          style={{
                            marginTop: `${line2MarginTopPx}px`,
                            fontSize: `${line2FontSizePx}px`,
                            lineHeight: 1.2,
                            animationDelay: "140ms",
                          }}
                        >
                          Направление &quot;Изобретение&quot;
                        </div>
                        <div
                          className="fade-up text-slate-200/75"
                          style={{
                            marginTop: `${lineProjectMarginTopPx}px`,
                            fontSize: `${lineProjectFontSizePx}px`,
                            lineHeight: 1.3,
                            animationDelay: "200ms",
                          }}
                        >
                          Проект: &quot;СИТИ ферма с автоматическим контролем ИИ&quot;
                        </div>
                      </div>

                      <div
                        className="fade-up absolute inset-x-0 text-center text-slate-200/75"
                        style={{
                          bottom: `${memberNameMarginTopPx}px`,
                          fontSize: `${line3FontSizePx}px`,
                          lineHeight: 1.3,
                          animationDelay: "260ms",
                        }}
                      >
                        Разработано и создано в &quot;ОЦТТУ РО Кванториум&quot;
                      </div>

                      <div
                        className="absolute flex w-full items-end"
                        style={{
                          left: 0,
                          right: 0,
                          bottom: `${photosBottomOffsetPx}px`,
                          paddingLeft: `${photosSidePaddingPx}px`,
                          paddingRight: `${photosSidePaddingPx}px`,
                        }}
                      >
                        <div className="flex w-full items-start justify-between" style={{ gap: `${photosGapPx}px` }}>
                          <div className="flex flex-col items-center">
                            <MagicBentoCard
                              as="div"
                              className="magic-bento-card card--border-glow fade-up"
                              enableTilt={true}
                              enableMagnetism={true}
                              clickEffect={false}
                              style={{
                                width: `${memberPhotoSizePx}px`,
                                height: `${memberPhotoSizePx}px`,
                                borderRadius: `${memberPhotoRadiusPx}px`,
                                boxShadow: "0 18px 65px rgba(0,0,0,0.45)",
                                border: "1px solid rgba(255,255,255,0.10)",
                                background: "rgba(255,255,255,0.02)",
                                padding: 0,
                                animationDelay: "240ms",
                              }}
                            >
                              <img
                                src={test1Png.src}
                                alt=""
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                  borderRadius: `${memberPhotoRadiusPx}px`,
                                  display: "block",
                                }}
                              />
                            </MagicBentoCard>
                            <div
                              className="fade-up font-semibold text-slate-100/90"
                              style={{
                                marginTop: `${memberNameMarginTopPx}px`,
                                fontSize: `${memberNameFontSizePx}px`,
                                lineHeight: 1.15,
                                animationDelay: "320ms",
                              }}
                            >
                              Ващенко София
                            </div>
                          </div>

                          <div className="flex flex-col items-center">
                            <MagicBentoCard
                              as="div"
                              className="magic-bento-card card--border-glow fade-up"
                              enableTilt={true}
                              enableMagnetism={true}
                              clickEffect={false}
                              style={{
                                width: `${memberPhotoSizePx}px`,
                                height: `${memberPhotoSizePx}px`,
                                borderRadius: `${memberPhotoRadiusPx}px`,
                                boxShadow: "0 18px 65px rgba(0,0,0,0.45)",
                                border: "1px solid rgba(255,255,255,0.10)",
                                background: "rgba(255,255,255,0.02)",
                                padding: 0,
                                animationDelay: "260ms",
                              }}
                            >
                              <img
                                src={test2Png.src}
                                alt=""
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                  borderRadius: `${memberPhotoRadiusPx}px`,
                                  display: "block",
                                }}
                              />
                            </MagicBentoCard>
                            <div
                              className="fade-up font-semibold text-slate-100/90"
                              style={{
                                marginTop: `${memberNameMarginTopPx}px`,
                                fontSize: `${memberNameFontSizePx}px`,
                                lineHeight: 1.15,
                                animationDelay: "340ms",
                              }}
                            >
                              Мельников Николай
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (index === 2) {
                  return (
                    <article
                      key="goals-problems-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="flex w-full flex-1 flex-col" style={{ paddingBottom: `${footerReservePx}px` }}>
                        <h2
                          className="font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${titleFontSizePx}px`, lineHeight: 1.05 }}
                        >
                          Цель и проблемы проекта
                        </h2>

                        <div className="relative flex-1" style={{ marginTop: `${sectionGapPx}px` }}>
                          <MagicBentoSpotlight gridRef={slide3BentoRef} cardSelector=".magic-bento-card" />
                          <div
                            ref={slide3BentoRef}
                            className="bento-section grid grid-cols-2"
                            style={{ gap: `${gridGapPx}px`, width: "100%" }}
                          >
                            <MagicBentoCard
                              as="article"
                              className="magic-bento-card card--border-glow fade-up"
                              enableTilt={false}
                              enableMagnetism={false}
                              clickEffect={true}
                            style={{
                              borderRadius: `${cardRadiusPx}px`,
                              padding: `${cardPaddingY}px ${cardPaddingX}px`,
                              border: "1px solid rgba(255,255,255,0.12)",
                              background: "rgba(255,255,255,0.05)",
                              animationDelay: "60ms",
                            }}
                          >
                            <h3
                              className="font-semibold text-slate-100"
                              style={{ fontSize: `${columnTitleFontSizePx}px`, lineHeight: 1.1 }}
                            >
                              Проблемы
                            </h3>
                            <ul
                              className="list-disc pl-5 text-slate-200/90"
                              style={{
                                marginTop: `${listMarginTopPx}px`,
                                fontSize: `${listFontSizePx}px`,
                                lineHeight: listLineHeight,
                                display: "grid",
                                rowGap: `${listItemGapPx}px`,
                              }}
                            >
                              <li className="reveal-stagger" style={{ animationDelay: "120ms" }}>
                                Ограниченность пространства в черте города
                              </li>
                              <li className="reveal-stagger" style={{ animationDelay: "180ms" }}>
                                Требование постоянного контроля за экзотическими растениями
                              </li>
                              <li className="reveal-stagger" style={{ animationDelay: "240ms" }}>
                                Невозможность регулирования освещения/температуры
                              </li>
                            </ul>
                          </MagicBentoCard>

                            <MagicBentoCard
                              as="article"
                              className="magic-bento-card card--border-glow fade-up"
                              enableTilt={false}
                              enableMagnetism={false}
                              clickEffect={true}
                              style={{
                                borderRadius: `${cardRadiusPx}px`,
                                padding: `${cardPaddingY}px ${cardPaddingX}px`,
                                border: "1px solid rgba(255,255,255,0.12)",
                                background: "rgba(255,255,255,0.05)",
                                animationDelay: "140ms",
                              }}
                            >
                            <h3
                              className="font-semibold text-slate-100"
                              style={{ fontSize: `${columnTitleFontSizePx}px`, lineHeight: 1.1 }}
                            >
                              Цели
                            </h3>
                            <ul
                              className="list-disc pl-5 text-slate-200/90"
                              style={{
                                marginTop: `${listMarginTopPx}px`,
                                fontSize: `${listFontSizePx}px`,
                                lineHeight: listLineHeight,
                                display: "grid",
                                rowGap: `${listItemGapPx}px`,
                              }}
                            >
                              <li className="reveal-stagger" style={{ animationDelay: "160ms" }}>
                                Сделать ферму компактной
                              </li>
                              <li className="reveal-stagger" style={{ animationDelay: "220ms" }}>
                                Максимально переложить на ИИ контроль за растениями
                              </li>
                              <li className="reveal-stagger" style={{ animationDelay: "280ms" }}>
                                Изолировать растения от внешних условий
                              </li>
                            </ul>
                            </MagicBentoCard>
                          </div>
                        </div>
                      </div>

                      <div
                        className="absolute inset-x-0 text-center text-slate-200/75"
                        style={{ bottom: `${footerOffsetPx}px`, fontSize: `${footerFontSizePx}px`, lineHeight: 1.35 }}
                      >
                        Целевой аудиторией являются: Люди с ограничеными возможностями, недостатком времени,
                        проживающие в суровых климатных условиях.
                      </div>
                    </article>
                  );
                }

                if (index === 3) {
                  return (
                    <article
                      key="tasks-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="mx-auto flex w-full max-w-[min(1500px,92%)] flex-1 flex-col">
                        <h2
                          className="font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${slide4TitleFontSizePx}px`, lineHeight: 1.05 }}
                        >
                          Задачи проекта
                        </h2>

                        <div className="relative mt-[clamp(1.5rem,3vw,3.5rem)] flex-1">
                          <MagicBentoSpotlight gridRef={slide4BentoRef} cardSelector=".magic-bento-card" />
                          <div
                            ref={slide4BentoRef}
                            className="bento-section grid grid-cols-2"
                            style={{ gap: `${slide4GridGapPx}px` }}
                          >
                            {[
                              {
                                id: "01",
                                text: "Создать автоматическую систему для выращивания экзотических растений на 3 ячейки.",
                              },
                              {
                                id: "02",
                                text: "Разработать сайт для управления фермой.",
                              },
                              {
                                id: "03",
                                text: "Автоматизировать управление при помощи искусственного интеллекта.",
                              },
                              {
                                id: "04",
                                text: "Адаптировать искусственный интеллект под задачи фермы.",
                              },
                            ].map((task, index) => (
                              <MagicBentoCard
                                key={task.id}
                                as="article"
                                className="magic-bento-card card--border-glow fade-up"
                                enableTilt={false}
                                enableMagnetism={false}
                                clickEffect={true}
                                style={{
                                  borderRadius: `${slide4CardRadiusPx}px`,
                                  padding: `${slide4CardPaddingY}px ${slide4CardPaddingX}px`,
                                  border: "1px solid rgba(255,255,255,0.12)",
                                  background: "rgba(255,255,255,0.05)",
                                  minHeight: "unset",
                                  animationDelay: `${80 + index * 90}ms`,
                                }}
                              >
                                <div
                                  className="text-slate-200/80"
                                  style={{
                                    fontSize: `${Math.max(12, slide4CardTitleFontSizePx - 12)}px`,
                                    letterSpacing: "0.08em",
                                    textTransform: "uppercase",
                                    fontWeight: 600,
                                  }}
                                >
                                  {task.id}
                                </div>
                                <p
                                  className="mt-[clamp(0.5rem,1vw,1.25rem)] text-slate-200/95"
                                  style={{
                                    fontSize: `${slide4CardTitleFontSizePx}px`,
                                    lineHeight: slide4CardTextLineHeight,
                                    fontWeight: 600,
                                  }}
                                >
                                  {task.text}
                                </p>
                              </MagicBentoCard>
                            ))}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (index === 4) {
                  return (
                    <article
                      key="advantages-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="mx-auto flex w-full max-w-[min(1500px,92%)] flex-1 flex-col">
                        <h2
                          className="font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${slide5TitleFontSizePx}px`, lineHeight: 1.05 }}
                        >
                          Преимущества проекта
                        </h2>

                        <div className="relative mt-[clamp(1.5rem,3vw,3.5rem)] flex-1">
                          <MagicBentoSpotlight gridRef={slide5BentoRef} cardSelector=".magic-bento-card" />
                          <div
                            ref={slide5BentoRef}
                            className="bento-section grid grid-cols-3"
                            style={{ gap: `${slide5GridGapPx}px` }}
                          >
                            {[
                              {
                                title: "Масштабируемость",
                                text: "Легко расширяется от небольших теплиц до промышленных комплексов.",
                              },
                              {
                                title: "Автономность",
                                text: "Система работает без участия человека, освобождая время для других задач.",
                              },
                              {
                                title: "Экономность",
                                text: "Умная ферма поливает и освещает только нужное количество времени, никаких лишних расходов.",
                              },
                              {
                                title: "Удобство",
                                text: "Возможность управлять фермой даже из другого города или страны при доступе в интернет.",
                              },
                              {
                                title: "Технологичность",
                                text: "Полное управление через искусственный интеллект.",
                              },
                              {
                                title: "Ремонтопригодность",
                                text: "Используются только легкозаменяемые микросхемы для легкой починки и улучшения.",
                              },
                            ].map((item, index) => (
                              <MagicBentoCard
                                key={item.title}
                                as="article"
                                className="magic-bento-card card--border-glow pulse-border"
                                enableTilt={false}
                                enableMagnetism={false}
                                clickEffect={true}
                                style={{
                                  borderRadius: `${slide5CardRadiusPx}px`,
                                  padding: `${slide5CardPaddingY}px ${slide5CardPaddingX}px`,
                                  border: "1px solid rgba(255,255,255,0.12)",
                                  background: "rgba(255,255,255,0.05)",
                                  minHeight: "unset",
                                  animationDelay: `${index * 0.7}s`,
                                }}
                              >
                                <h3
                                  className="text-slate-100"
                                  style={{
                                    fontSize: `${slide5CardTitleFontSizePx}px`,
                                    lineHeight: 1.15,
                                    fontWeight: 600,
                                  }}
                                >
                                  {item.title}
                                </h3>
                                <p
                                  className="mt-[clamp(0.5rem,1vw,1.25rem)] text-slate-200/90"
                                  style={{
                                    fontSize: `${slide5CardTextFontSizePx}px`,
                                    lineHeight: slide5CardTextLineHeight,
                                  }}
                                >
                                  {item.text}
                                </p>
                              </MagicBentoCard>
                            ))}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (index === 5) {
                  return (
                    <article
                      key="system-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="mx-auto flex w-full max-w-[min(1600px,96%)] flex-1 flex-col min-h-0">
                        <h2
                          className="font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${slide6TitleFontSizePx}px`, lineHeight: 1.05 }}
                        >
                          Состав системы
                        </h2>

                        <div
                          className="mt-[clamp(1.5rem,3vw,3.5rem)] grid flex-1 grid-cols-2"
                          style={{ gap: `${slide6ColumnGapPx}px` }}
                        >
                          <div className="flex flex-col" style={{ gap: `${slide6CardGapPx}px` }}>
                            <div
                              className="border border-white/10 bg-white/5"
                              style={{
                                borderRadius: `${slide6CardRadiusPx}px`,
                                padding: `${slide6CardPaddingY}px ${slide6CardPaddingX}px`,
                              }}
                            >
                              <h3
                                className="font-semibold text-slate-100"
                                style={{ fontSize: `${slide6SectionTitleFontSizePx}px`, lineHeight: 1.15 }}
                              >
                                БСР — блок содержания растений
                              </h3>
                              <p
                                className="mt-[clamp(0.6rem,1.1vw,1.2rem)] text-slate-200/90"
                                style={{ fontSize: `${slide6BodyFontSizePx}px`, lineHeight: slide6BodyLineHeight }}
                              >
                                Верхний блок, содержит 3 ячейки для экзотических растений.
                              </p>
                              <ul
                                className="list-disc pl-5 text-slate-200/85"
                                style={{
                                  marginTop: `${slide6ListMarginTopPx}px`,
                                  fontSize: `${slide6BodyFontSizePx}px`,
                                  lineHeight: slide6BodyLineHeight,
                                  display: "grid",
                                  rowGap: `${slide6ListGapPx}px`,
                                }}
                              >
                                <li>Датчики: влажности воздуха, влажности почвы, температуры воздуха, освещенности.</li>
                                <li>Камера для передачи изображения ИИ.</li>
                              </ul>
                            </div>

                            <div
                              className="border border-white/10 bg-white/5"
                              style={{
                                borderRadius: `${slide6CardRadiusPx}px`,
                                padding: `${slide6CardPaddingY}px ${slide6CardPaddingX}px`,
                              }}
                            >
                              <h3
                                className="font-semibold text-slate-100"
                                style={{ fontSize: `${slide6SectionTitleFontSizePx}px`, lineHeight: 1.15 }}
                              >
                                БУИ — блок управления искусственного интеллекта
                              </h3>
                              <p
                                className="mt-[clamp(0.6rem,1.1vw,1.2rem)] text-slate-200/90"
                                style={{ fontSize: `${slide6BodyFontSizePx}px`, lineHeight: slide6BodyLineHeight }}
                              >
                                Нижний блок, расположен под БСР. Собирает данные с датчиков, группирует их и передает по
                                Wi-Fi на сайт.
                              </p>
                              <ul
                                className="list-disc pl-5 text-slate-200/85"
                                style={{
                                  marginTop: `${slide6ListMarginTopPx}px`,
                                  fontSize: `${slide6BodyFontSizePx}px`,
                                  lineHeight: slide6BodyLineHeight,
                                  display: "grid",
                                  rowGap: `${slide6ListGapPx}px`,
                                }}
                              >
                                <li>Управляет поливом, освещением и климатом БСР.</li>
                              </ul>
                            </div>
                          </div>

                          <div className="flex min-h-0">
                            <ModelCard
                              label="Визуализация БУИ и БСР"
                              heightPx="100%"
                              labelFontSizePx={modelLabelFontSizePx}
                              radiusPx={slide6CardRadiusPx}
                              scale={modelScale}
                              rotation={[0, 0.35, 0]}
                              autoRotate={slide6AutoRotate}
                              autoRotateSpeed={0.9}
                              className="h-full w-full"
                            />
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (index === 6) {
                  return (
                    <article
                      key="technologies-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="mx-auto flex w-full max-w-[min(1600px,96%)] flex-1 flex-col">
                        <h2
                          className="font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${slideInfoTitleFontSizePx}px`, lineHeight: 1.05 }}
                        >
                          Используемые технологии
                        </h2>

                        <div
                          className="mt-[clamp(1.5rem,3vw,3.5rem)] grid flex-1 grid-cols-2"
                          style={{ gap: `${slideInfoGridGapPx}px` }}
                        >
                          <div
                            className="fade-up border border-white/10 bg-white/5"
                            style={{
                              borderRadius: `${slideInfoCardRadiusPx}px`,
                              padding: `${slideInfoCardPaddingY}px ${slideInfoCardPaddingX}px`,
                              animationDelay: "80ms",
                            }}
                          >
                            <h3
                              className="font-semibold text-slate-100"
                              style={{ fontSize: `${slideInfoSectionTitleFontSizePx}px`, lineHeight: 1.15 }}
                            >
                              Платформа и передача данных
                            </h3>
                            <p
                              className="fade-up mt-[clamp(0.6rem,1.1vw,1.2rem)] text-slate-200/90"
                              style={{
                                fontSize: `${slideInfoBodyFontSizePx}px`,
                                lineHeight: slideInfoBodyLineHeight,
                                animationDelay: "160ms",
                              }}
                            >
                              БУИ агрегирует информацию с датчиков и камеры и отправляет её по Wi-Fi на сайт. Веб-часть
                              размещена на Vercel и построена на Next.js. Система хранит историю измерений и позволяет
                              видеть состояние ячеек в реальном времени.
                            </p>
                            <ul
                              className="list-disc pl-5 text-slate-200/85"
                              style={{
                                marginTop: `${slideInfoSectionGapPx}px`,
                                fontSize: `${slideInfoBodyFontSizePx}px`,
                                lineHeight: slideInfoBodyLineHeight,
                                display: "grid",
                                rowGap: `${slideInfoItemGapPx}px`,
                              }}
                            >
                              <li className="reveal-stagger" style={{ animationDelay: "220ms" }}>
                                Панель мониторинга с графиками и журналом событий.
                              </li>
                              <li className="reveal-stagger" style={{ animationDelay: "280ms" }}>
                                REST-интерфейс для обмена данными и командами.
                              </li>
                              <li className="reveal-stagger" style={{ animationDelay: "340ms" }}>
                                Уведомления о выходе параметров за пределы.
                              </li>
                            </ul>
                          </div>

                          <div
                            className="fade-up border border-white/10 bg-white/5"
                            style={{
                              borderRadius: `${slideInfoCardRadiusPx}px`,
                              padding: `${slideInfoCardPaddingY}px ${slideInfoCardPaddingX}px`,
                              animationDelay: "140ms",
                            }}
                          >
                            <h3
                              className="font-semibold text-slate-100"
                              style={{ fontSize: `${slideInfoSectionTitleFontSizePx}px`, lineHeight: 1.15 }}
                            >
                              Искусственный интеллект
                            </h3>
                            <p
                              className="fade-up mt-[clamp(0.6rem,1.1vw,1.2rem)] text-slate-200/90"
                              style={{
                                fontSize: `${slideInfoBodyFontSizePx}px`,
                                lineHeight: slideInfoBodyLineHeight,
                                animationDelay: "200ms",
                              }}
                            >
                              ИИ анализирует показания датчиков, фото и местоположение, рассчитывает оптимальные значения
                              влажности, температуры и освещения и отправляет команды обратно в БСР. Алгоритмы учитывают
                              динамику роста растений и адаптируют режимы под сезон и фазу развития.
                            </p>
                            <ul
                              className="list-disc pl-5 text-slate-200/85"
                              style={{
                                marginTop: `${slideInfoSectionGapPx}px`,
                                fontSize: `${slideInfoBodyFontSizePx}px`,
                                lineHeight: slideInfoBodyLineHeight,
                                display: "grid",
                                rowGap: `${slideInfoItemGapPx}px`,
                              }}
                            >
                              <li className="reveal-stagger" style={{ animationDelay: "260ms" }}>
                                Режимы корректируются по фото и фактическим показателям.
                              </li>
                              <li className="reveal-stagger" style={{ animationDelay: "320ms" }}>
                                Сценарии управления можно обновлять дистанционно.
                              </li>
                              <li className="reveal-stagger" style={{ animationDelay: "380ms" }}>
                                ИИ подбирает оптимальные параметры без участия человека.
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (index === 7) {
                  return (
                    <article
                      key="equipment-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col min-h-0 px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="mx-auto flex w-full max-w-[min(1600px,96%)] flex-1 flex-col min-h-0">
                        <h2
                          className="font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${slide8TitleFontSizePx}px`, lineHeight: 1.05 }}
                        >
                          Используемое оборудование
                        </h2>

                        <div
                          className="mt-[clamp(1.5rem,3vw,3.5rem)] flex-1 min-h-0"
                          data-slide-scroll="equipment"
                          ref={slide8ScrollRef}
                          style={{
                            overflowY: "auto",
                            overscrollBehavior: "contain",
                            paddingRight: "6px",
                            scrollbarGutter: "stable",
                            scrollSnapType: "y mandatory",
                            scrollBehavior: "smooth",
                          }}
                        >
                          <ChromaGrid
                            items={[
                              {
                                title: "Фанера",
                                description: "Основа каркаса и несущих панелей.",
                                category: "Материалы",
                                image: "/presentation/plywood.jpg",
                              },
                              {
                                title: "Оргстекло",
                                description: "Прозрачные панели и защита ячеек.",
                                category: "Материалы",
                                image: "/presentation/acrylic.jpg",
                              },
                              {
                                title: "PLA-пластик",
                                description: "Детали, держатели и узлы крепления.",
                                category: "Материалы",
                                image: "/presentation/pla.jpg",
                              },
                              {
                                title: "Крепежи",
                                description: "Металлические винты и соединители.",
                                category: "Материалы",
                                image: "/presentation/fasteners.jpg",
                              },
                              {
                                title: "Датчики",
                                description: "DHT11, датчик влажности почвы и фоторезистор.",
                                category: "Электроника",
                                image: "/presentation/sensors.png",
                              },
                              {
                                title: "ESP32",
                                description: "Контроллер для связи и управления системой.",
                                category: "Электроника",
                                image: "/presentation/esp32.jpg",
                              },
                              {
                                title: "3D-принтер",
                                description: "Печать пластиковых элементов и корпусов.",
                                category: "Оборудование",
                                image: "/presentation/3d-printer.jpg",
                              },
                              {
                                title: "ЧПУ-станок",
                                description: "Точная обработка фанеры и оргстекла.",
                                category: "Оборудование",
                                image: "/presentation/cnc.jpg",
                              },
                              {
                                title: "Инструменты",
                                description: "Сборка, обслуживание и мелкий ремонт.",
                                category: "Оборудование",
                                image: "/presentation/tools.jpg",
                              },
                            ]}
                            columns={3}
                            gapPx={slide8GridGapPx}
                            radiusPx={slide8CardRadiusPx}
                            imageHeightPx={slide8ImageHeightPx}
                            cardMinHeightPx={slide8CardMinHeightPx}
                            paddingX={slide8CardPaddingX}
                            paddingY={slide8CardPaddingY}
                            titleFontSizePx={slide8CardTitleFontSizePx}
                            bodyFontSizePx={slide8CardTextFontSizePx}
                          />
                        </div>
                        {slide8HintVisible && (
                          <div className="scroll-hint pointer-events-none absolute bottom-[clamp(1rem,2.2vw,2rem)] right-[clamp(1rem,2.2vw,2.5rem)]">
                            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/35 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-100/80 backdrop-blur">
                              Листайте вниз <span className="text-slate-100">↓</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                }

                if (index === 8) {
                  return (
                    <article
                      key="competitors-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col min-h-0 px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="mx-auto flex h-full w-full max-w-[min(1700px,96%)] flex-1 flex-col min-h-0">
                        <h2
                          className="fade-up font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${slide9TitleFontSizePx}px`, lineHeight: 1.05 }}
                        >
                          Конкуренты
                        </h2>
                        <p
                          className="fade-up mt-[clamp(0.8rem,1.4vw,1.6rem)] text-slate-200/80"
                          style={{ fontSize: `${slide9SubtitleFontSizePx}px`, lineHeight: 1.35, animationDelay: "120ms" }}
                        >
                          Главного конкурента нет — но есть два косвенных.
                        </p>

                        <div
                          className="mt-[clamp(1.2rem,2.4vw,2.8rem)] flex flex-1 min-h-0"
                          style={{ gap: `${slide9GapPx}px` }}
                        >
                          <div
                            className="fade-up grid flex-1 overflow-hidden border border-white/10 bg-white/5"
                            style={{
                              borderRadius: `${slide9BlockRadiusPx}px`,
                              gridTemplateRows: "1fr 1fr",
                              animationDelay: "140ms",
                            }}
                          >
                            <div
                              className="flex flex-col min-h-0"
                              style={{ padding: `${slide9BlockPaddingPx}px`, gap: "0.5rem" }}
                            >
                              <div
                                className="font-semibold text-slate-100"
                                style={{ fontSize: `${slide9BlockTitleFontSizePx}px`, lineHeight: 1.15 }}
                              >
                                Aero Farms
                              </div>
                              <p
                                className="text-slate-200/90"
                                style={{ fontSize: `${slide9BodyFontSizePx}px`, lineHeight: slide9BodyLineHeight }}
                              >
                                Лидер в области автономного выращивания небольших агрокультур с использованием
                                многочисленных сенсоров и датчиков. Они используют ИИ для оптимизации входящих данных,
                                но не для автономного управления.
                              </p>
                            </div>
                            <div className="min-h-0">
                              <img
                                src="/presentation/left.jpg"
                                alt=""
                                className="parallax-image h-full w-full object-cover"
                              />
                            </div>
                          </div>

                          <div
                            className="fade-up flex flex-1 overflow-hidden border border-white/10 bg-white/5"
                            style={{ borderRadius: `${slide9BlockRadiusPx}px`, animationDelay: "220ms" }}
                          >
                            <div className="flex flex-1 flex-col">
                              <div className="h-1/2 w-full">
                                <img
                                  src="/presentation/right.jpg"
                                  alt=""
                                  className="parallax-image h-full w-full object-cover"
                                />
                              </div>
                              <div
                                className="flex flex-1 flex-col justify-end"
                                style={{ padding: `${slide9BlockPaddingPx}px` }}
                              >
                                <div
                                  className="font-semibold text-slate-100"
                                  style={{ fontSize: `${slide9BlockTitleFontSizePx}px`, lineHeight: 1.15 }}
                                >
                                  iFarm
                                </div>
                                <p
                                  className="mt-3 text-slate-200/90"
                                  style={{ fontSize: `${slide9BodyFontSizePx}px`, lineHeight: slide9BodyLineHeight }}
                                >
                                  Компания разрабатывает софт для автоматизации гидропонных ферм, но не занимается их
                                  производством. Их приложение анализирует данные и дает команды человеку, что не
                                  является полной автоматизацией.
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (index === 9) {
                  return (
                    <article
                      key="advantages-key-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col min-h-0 px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="mx-auto flex w-full max-w-[min(1600px,92%)] flex-1 flex-col min-h-0">
                        <h2
                          className="fade-up font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${slide10TitleFontSizePx}px`, lineHeight: 1.05 }}
                        >
                          Ключевые преимущества
                        </h2>
                        <p
                          className="fade-up mt-[clamp(0.8rem,1.4vw,1.6rem)] text-slate-200/80"
                          style={{ fontSize: `${slide10IntroFontSizePx}px`, lineHeight: 1.4, animationDelay: "120ms" }}
                        >
                          Полный доступ ИИ к ферме и использование изображений для определения состояния растений.
                        </p>

                        <div
                          className="mt-[clamp(1.4rem,2.6vw,3rem)] flex flex-col"
                          style={{ gap: `${slide10ItemGapPx}px` }}
                        >
                          {[
                            {
                              title: "Доступ ИИ к микроклимату",
                              text: "ИИ управляет влажностью и температурой, обеспечивая оптимальные условия для каждой ячейки.",
                              icon: SlidersHorizontal,
                            },
                            {
                              title: "Контекст по региону и сезону",
                              text: "Пользователь задает регион и растение, ИИ учитывает сезон, климат и требования культуры.",
                              icon: Globe,
                            },
                            {
                              title: "Чат-бот и рекомендации",
                              text: "ИИ отвечает на вопросы о растениях и предлагает подходящие культуры для выращивания.",
                              icon: Bot,
                            },
                          ].map((item, index) => (
                            <div
                              key={item.title}
                              className="fade-up flex items-start gap-4"
                              style={{ animationDelay: `${160 + index * 120}ms` }}
                            >
                              <div
                                className="pulse-ring flex items-center justify-center rounded-full border border-white/10 bg-white/5"
                                style={{
                                  width: `${slide10IconSizePx * 2}px`,
                                  height: `${slide10IconSizePx * 2}px`,
                                }}
                              >
                                <item.icon
                                  size={slide10IconSizePx}
                                  className="text-slate-100/90"
                                  strokeWidth={1.6}
                                />
                              </div>
                              <div>
                                <div
                                  className="font-semibold text-slate-100"
                                  style={{ fontSize: `${slide10HeadingFontSizePx}px`, lineHeight: 1.2 }}
                                >
                                  {item.title}
                                </div>
                                <p
                                  className="mt-2 text-slate-200/85"
                                  style={{ fontSize: `${slide10BodyFontSizePx}px`, lineHeight: slide10BodyLineHeight }}
                                >
                                  {item.text}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </article>
                  );
                }

                if (index === 10) {
                  return (
                    <article
                      key="costs-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col min-h-0 px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="mx-auto flex h-full w-full max-w-[min(1700px,96%)] flex-1 flex-col min-h-0">
                        <h2
                          className="font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${slide11TitleFontSizePx}px`, lineHeight: 1.05 }}
                        >
                          Себестоимость и прибыль
                        </h2>
                        <p
                          className="mt-[clamp(0.8rem,1.4vw,1.6rem)] text-slate-200/80"
                          style={{ fontSize: `${slide11IntroFontSizePx}px`, lineHeight: 1.4 }}
                        >
                          Ключевое преимущество — полный доступ ИИ к управлению фермой и анализ изображений для оценки
                          состояния растений.
                        </p>

                        <div className="mt-[clamp(1.2rem,2.4vw,2.8rem)] flex flex-1 min-h-0">
                          <div className="flex max-w-[min(920px,60%)] flex-1 flex-col" style={{ gap: `${slide11BlockGapPx}px` }}>
                            <div className="text-slate-100/90" style={{ fontSize: `${slide11IntroFontSizePx}px` }}>
                              Ферма состоит из следующих компонентов:
                            </div>
                            <div className="rounded-[clamp(18px,1.8vw,28px)] border border-white/10 bg-white/5 p-4">
                              <div
                                className="grid grid-cols-[1.2fr_0.8fr_0.6fr] text-slate-100"
                                style={{ fontSize: `${slide11TableHeaderFontSizePx}px`, fontWeight: 600 }}
                              >
                                <div>Компонент</div>
                                <div>Кол-во</div>
                                <div>Цена</div>
                              </div>
                              <div
                                className="mt-3 grid gap-2 text-slate-200/90"
                                style={{ fontSize: `${slide11TableFontSizePx}px`, rowGap: `${slide11TableRowGapPx}px` }}
                              >
                                <div
                                  className="row-sweep grid grid-cols-[1.2fr_0.8fr_0.6fr]"
                                  style={{ "--row-delay": "120ms" } as React.CSSProperties}
                                >
                                  <div>Фанера</div>
                                  <div>1 шт (1500x1500)</div>
                                  <div>25р</div>
                                </div>
                                <div
                                  className="row-sweep grid grid-cols-[1.2fr_0.8fr_0.6fr]"
                                  style={{ "--row-delay": "180ms" } as React.CSSProperties}
                                >
                                  <div>Проводка</div>
                                  <div>2 метра (3мм)</div>
                                  <div>20x2р</div>
                                </div>
                                <div
                                  className="row-sweep grid grid-cols-[1.2fr_0.8fr_0.6fr]"
                                  style={{ "--row-delay": "240ms" } as React.CSSProperties}
                                >
                                  <div>Орг-стекло</div>
                                  <div>1 шт (1500x1500)</div>
                                  <div>75р</div>
                                </div>
                                <div
                                  className="row-sweep grid grid-cols-[1.2fr_0.8fr_0.6fr]"
                                  style={{ "--row-delay": "300ms" } as React.CSSProperties}
                                >
                                  <div>Контроллер</div>
                                  <div>1 шт (esp32-plus)</div>
                                  <div>250р</div>
                                </div>
                                <div
                                  className="row-sweep grid grid-cols-[1.2fr_0.8fr_0.6fr]"
                                  style={{ "--row-delay": "360ms" } as React.CSSProperties}
                                >
                                  <div>Датчики и реле</div>
                                  <div>≈15 шт</div>
                                  <div>30x15р</div>
                                </div>
                                <div
                                  className="row-sweep grid grid-cols-[1.2fr_0.8fr_0.6fr]"
                                  style={{ "--row-delay": "420ms" } as React.CSSProperties}
                                >
                                  <div>PLA-пластик</div>
                                  <div>500г</div>
                                  <div>0.3x500р</div>
                                </div>
                                <div
                                  className="row-sweep grid grid-cols-[1.2fr_0.8fr_0.6fr]"
                                  style={{ "--row-delay": "480ms" } as React.CSSProperties}
                                >
                                  <div>Крепеж</div>
                                  <div>25 шт</div>
                                  <div>6x25р</div>
                                </div>
                                <div
                                  className="row-sweep grid grid-cols-[1.2fr_0.8fr_0.6fr]"
                                  style={{ "--row-delay": "540ms" } as React.CSSProperties}
                                >
                                  <div>Рабочая сила</div>
                                  <div>3 часа</div>
                                  <div>250x3р</div>
                                </div>
                                <div
                                  className="row-sweep mt-2 grid grid-cols-[1.2fr_0.8fr_0.6fr] font-semibold text-slate-100"
                                  style={{ "--row-delay": "600ms" } as React.CSSProperties}
                                >
                                  <div>Итого</div>
                                  <div />
                                  <div>1890р</div>
                                </div>
                              </div>
                            </div>

                            <div
                              className="text-slate-100"
                              style={{ fontSize: `${slide11SummaryFontSizePx}px`, lineHeight: 1.35 }}
                            >
                              Рекомендованная цена продажи — <span className="font-semibold">7000р</span>
                              <br />
                              Маржа — <span className="font-semibold">≈ +5000р</span> с продажи.
                            </div>
                          </div>
                        </div>
                      </div>

                      <aside
                        className="absolute bottom-0 top-0 border-l border-white/10 bg-[#0b1220]/95"
                        style={{
                          right: 0,
                          width: `${slide11PanelWidthPercent}%`,
                          transform: slide11PanelOpen && slideIndex === 10 ? "translateX(0)" : "translateX(100%)",
                          transition: "transform 420ms ease, opacity 240ms ease",
                          padding: `${slide11PanelPaddingPx}px`,
                          boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
                          opacity: slide11PanelOpen && slideIndex === 10 ? 1 : 0,
                          visibility: slide11PanelOpen && slideIndex === 10 ? "visible" : "hidden",
                          pointerEvents: slide11PanelOpen && slideIndex === 10 ? "auto" : "none",
                        }}
                        aria-hidden={!(slide11PanelOpen && slideIndex === 10)}
                      >
                        <div className="flex h-full flex-col items-center justify-center text-center">
                          <div className="flex w-full max-w-[min(460px,90%)] flex-col items-center">
                            <div className="text-slate-100/90" style={{ fontSize: `${slide11PanelTitleFontSizePx}px` }}>
                              Дополнительная схема заработка
                            </div>
                            <div
                              className="mt-2 text-slate-100"
                              style={{ fontSize: `${slide11PanelPriceFontSizePx}px`, fontWeight: 600 }}
                            >
                              Подписка: &quot;EcoPlus&quot; — 199р/м
                            </div>
                            <div className="mt-5 flex w-full flex-col gap-4 text-left text-slate-200/90">
                              {[
                                {
                                  icon: Infinity,
                                  text: "Неограниченный* доступ к Planta-Chat",
                                },
                                {
                                  icon: Sparkles,
                                  text: "Продвинутое размышление Planta-Chat",
                                },
                                {
                                  icon: MessageCircle,
                                  text: "Персональные рекомендации каждый день",
                                },
                                {
                                  icon: LineChart,
                                  text: "Прогноз роста для ваших растений",
                                },
                                {
                                  icon: ShieldCheck,
                                  text: "Анализ растений и рисков заболеваний",
                                },
                                {
                                  icon: Layers,
                                  text: "Подключение до 5 ферм на аккаунт",
                                },
                              ].map((item, index) => (
                                <div
                                  key={item.text}
                                  className="fade-up flex items-start gap-3"
                                  style={{ animationDelay: `${120 + index * 90}ms` }}
                                >
                                  <div
                                    className="flex items-center justify-center rounded-full border border-white/10 bg-white/5"
                                    style={{
                                      width: `${slide11PanelIconSizePx * 2}px`,
                                      height: `${slide11PanelIconSizePx * 2}px`,
                                    }}
                                  >
                                    <item.icon size={slide11PanelIconSizePx} className="text-slate-100/90" strokeWidth={1.6} />
                                  </div>
                                  <div style={{ fontSize: `${slide11PanelItemFontSizePx}px`, lineHeight: 1.35 }}>
                                    {item.text}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </aside>
                    </article>
                  );
                }

                if (index === 11) {
                  const swotCards = [
                    {
                      title: "Сильные стороны",
                      gradient: "linear-gradient(135deg, #0b2b57, #1bbfa4)",
                      items: [
                        "Автоматизация на уровне ИИ — управление по персонализированным данным, а не таймерам.",
                        "Дешевизна — недорогие компоненты повышают доход и снижают затраты.",
                        "Удобство — управление через сайт облегчает использование даже для пользователей с ограниченными возможностями.",
                      ],
                    },
                    {
                      title: "Слабые стороны",
                      gradient: "linear-gradient(135deg, #0b2b57, #f08a35)",
                      items: [
                        "Зависимость от Wi-Fi — интернет нужен для стабильной связи и регулировки данных.",
                        "Зависимость от ИИ — при остановке сервиса потребуется переоборудование.",
                        "Ограничения ячеек — текущий размер не подходит для крупных растений.",
                      ],
                    },
                    {
                      title: "Возможности",
                      gradient: "linear-gradient(135deg, #0b2b57, #0b0f1a)",
                      items: [
                        "Увеличение размеров — расширение ячеек снижает себестоимость на растение.",
                        "Переход на ИИ — собственная модель будет специализироваться под задачи фермы.",
                        "Создание экосистемы — свои устройства и сервисы повышают прибыль.",
                      ],
                    },
                    {
                      title: "Угрозы",
                      gradient: "linear-gradient(135deg, #0b2b57, #7a3cff)",
                      items: [
                        "Аналоги — выход решения от крупной компании может переманить клиентов.",
                        "Ошибки ИИ — неверные решения могут повредить растения и вызвать убытки.",
                        "Повышение цен — рост стоимости компонентов увеличит себестоимость.",
                      ],
                    },
                  ];

                  return (
                    <article
                      key="swot-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col min-h-0 px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="mx-auto flex h-full w-full max-w-[min(1700px,96%)] flex-1 flex-col min-h-0">
                        <h2
                          className="font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${slide12TitleFontSizePx}px`, lineHeight: 1.05 }}
                        >
                          SWOT анализ
                        </h2>

                        <div className="mt-[clamp(1.2rem,2.4vw,2.8rem)] flex flex-1 min-h-0">
                          <div
                            className="grid h-full w-full grid-cols-2 grid-rows-2"
                            style={{ gap: `${slide12CardGapPx}px` }}
                          >
                            {swotCards.map((card, index) => (
                              <div
                                key={card.title}
                                className="gradient-shift fade-up flex flex-col border border-white/10 text-slate-100 shadow-[0_18px_40px_rgba(0,0,0,0.35)]"
                                style={{
                                  borderRadius: `${slide12CardRadiusPx}px`,
                                  padding: `${slide12CardPaddingY}px ${slide12CardPaddingX}px`,
                                  background: card.gradient,
                                  animationDelay: `${index * 120}ms`,
                                }}
                              >
                                <div
                                  className="font-semibold"
                                  style={{ fontSize: `${slide12CardTitleFontSizePx}px`, lineHeight: 1.2 }}
                                >
                                  {card.title}
                                </div>
                                <ul
                                  className="mt-3 list-disc text-slate-100/90"
                                  style={{ paddingLeft: "1.15em", fontSize: `${slide12BodyFontSizePx}px`, lineHeight: slide12BodyLineHeight }}
                                >
                                  {card.items.map((item) => (
                                    <li key={item} className="mt-2">
                                      {item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (index === 12) {
                  const slide13Tiles = [
                    { type: "image", key: "image-1" },
                    {
                      type: "text",
                      key: "text-1",
                      title: "Результат 1",
                      text: "Создание полностью функциональной фермы с регулируемым климатом.",
                    },
                    { type: "image", key: "image-2" },
                    {
                      type: "text",
                      key: "text-2",
                      title: "Результат 2",
                      text: "Разработка расширяемой платформы для управления фермой и просмотра этой презентации.",
                    },
                    { type: "image", key: "image-3" },
                    {
                      type: "text",
                      key: "text-3",
                      title: "Результат 3",
                      text: "Дообучение ИИ под наши нужды для управления фермой.",
                    },
                  ] as const;

                  const slide13TileTitleFontSizePx = Math.round(slide13BodyFontSizePx * 1.12);

                  return (
                    <article
                      key="results-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col min-h-0 px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div
                        className="mx-auto flex h-full w-full max-w-[min(1700px,96%)] flex-1 flex-col min-h-0"
                        style={{ gap: `${slide13GridGapPx}px` }}
                      >
                        <h2
                          className="fade-up font-semibold tracking-tight text-slate-100"
                          style={{ fontSize: `${slide13TitleFontSizePx}px`, lineHeight: 1.1 }}
                        >
                          Результатами проекта являются:
                        </h2>

                        <div
                          className="grid flex-1 min-h-0"
                          style={{
                            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                            gridTemplateRows: "repeat(2, minmax(0, 1fr))",
                            gap: `${slide13GridGapPx}px`,
                          }}
                        >
                          {slide13Tiles.map((tile, tileIndex) => {
                            if (tile.type === "image") {
                              return (
                                <div
                                  key={tile.key}
                                  className="placeholder-shimmer reveal-stagger flex items-center justify-center border border-dashed border-white/15 bg-white/5 text-center text-slate-200/70"
                                  style={{
                                    borderRadius: `${slide13TileRadiusPx}px`,
                                    padding: `${slide13TilePaddingPx}px`,
                                    fontSize: `${slide13PlaceholderFontSizePx}px`,
                                    animationDelay: `${120 + tileIndex * 80}ms`,
                                  }}
                                >
                                  В процессе создания
                                </div>
                              );
                            }

                            return (
                              <div
                                key={tile.key}
                                className="reveal-stagger flex flex-col border border-white/10 bg-white/5 text-slate-100/90"
                                style={{
                                  borderRadius: `${slide13TileRadiusPx}px`,
                                  padding: `${slide13TilePaddingPx}px`,
                                  animationDelay: `${120 + tileIndex * 80}ms`,
                                }}
                              >
                                <div className="font-semibold text-slate-100" style={{ fontSize: `${slide13TileTitleFontSizePx}px` }}>
                                  {tile.title}
                                </div>
                                <p className="mt-2" style={{ fontSize: `${slide13BodyFontSizePx}px`, lineHeight: 1.45 }}>
                                  {tile.text}
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        <div
                          className="fade-up border border-white/10 text-slate-100"
                          style={{
                            borderRadius: `${slide13TileRadiusPx}px`,
                            padding: `${slide13BottomPaddingPx}px`,
                            background: "linear-gradient(135deg, #0b2b57, #1cc7ff)",
                            animationDelay: "200ms",
                          }}
                        >
                          <div className="font-semibold" style={{ fontSize: `${slide13BottomTitleFontSizePx}px`, lineHeight: 1.2 }}>
                            Особенности
                          </div>
                          <p className="mt-3 text-slate-100/90" style={{ fontSize: `${slide13BottomBodyFontSizePx}px`, lineHeight: 1.45 }}>
                            Особенностью нашего проекта является полный доступ ИИ к управлению климатом фермы. К сожалению, ИИ
                            сейчас внедряется только в электронные сервисы — это легче и быстрее, из-за этого создание и
                            проектирование таких проектов особенно востребовано сейчас.
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (index === 13) {
                  const slide14BackgroundItems = [
                    {
                      title: "A-Farm",
                      image: "/presentation/plywood.jpg",
                    },
                    {
                      title: "AI",
                      image: "/presentation/pla.jpg",
                    },
                    {
                      title: "Sensors",
                      image: "/presentation/sensors.png",
                    },
                    {
                      title: "Dashboard",
                      image: "/presentation/esp32.jpg",
                    },
                    {
                      title: "Automation",
                      image: "/presentation/cnc.jpg",
                    },
                    {
                      title: "Control",
                      image: "/presentation/tools.jpg",
                    },
                  ];

                  const slide14QrLabelFontSizePx = Math.max(12, slide14SubtitleFontSizePx - 2);

                  return (
                    <article
                      key="final-slide"
                      className={`relative flex h-full w-full shrink-0 flex-col min-h-0 px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                    >
                      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-25 blur-[1px]">
                        <div className="w-[min(1400px,90%)]">
                          <ChromaGrid
                            items={slide14BackgroundItems}
                            columns={3}
                            gapPx={16}
                            radiusPx={20}
                            imageHeightPx={120}
                            cardMinHeightPx={160}
                            paddingX={14}
                            paddingY={10}
                            titleFontSizePx={12}
                            bodyFontSizePx={10}
                          />
                        </div>
                      </div>

                      <div className="relative z-10 mx-auto flex h-full w-full max-w-[min(1200px,92%)] flex-1 flex-col items-center justify-center text-center">
                        <MagicBentoSpotlight gridRef={slide14BentoRef} cardSelector=".magic-bento-card" />
                        <div
                          ref={slide14BentoRef}
                          className="flex w-full flex-col items-center"
                          style={{ gap: `${slide14GridGapPx}px` }}
                        >
                          <MagicBentoCard
                            as="div"
                            className="magic-bento-card card--border-glow fade-up"
                            enableTilt={true}
                            enableMagnetism={true}
                            clickEffect={false}
                            style={{
                              width: "100%",
                              borderRadius: `${slide14CardRadiusPx}px`,
                              padding: `${slide14CardPaddingPx}px`,
                              border: "1px solid rgba(255,255,255,0.12)",
                              background: "rgba(8,12,22,0.85)",
                              boxShadow: "0 18px 55px rgba(0,0,0,0.4)",
                              animationDelay: "120ms",
                            }}
                          >
                            <div
                              className="font-semibold text-slate-100"
                              style={{ fontSize: `${slide14TitleFontSizePx}px`, lineHeight: 1.05 }}
                            >
                              Спасибо за внимание
                            </div>
                            <div
                              className="mt-3 text-slate-200/80"
                              style={{ fontSize: `${slide14SubtitleFontSizePx}px`, lineHeight: 1.4 }}
                            >
                              Сканируйте QR для GitLab проекта и кода фермы
                            </div>
                          </MagicBentoCard>

                          <div
                            className="grid w-full"
                            style={{ gap: `${slide14GridGapPx}px`, gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}
                          >
                            {[
                              {
                                title: "GitLab сайта",
                                url: "https://gitlab.com/a-farm/website",
                              },
                              {
                                title: "GitLab фермы",
                                url: "https://gitlab.com/a-farm/farm-code",
                              },
                            ].map((qr, qrIndex) => (
                              <MagicBentoCard
                                key={qr.title}
                                as="div"
                                className="magic-bento-card card--border-glow reveal-stagger"
                                enableTilt={false}
                                enableMagnetism={false}
                                clickEffect={false}
                                style={{
                                  borderRadius: `${slide14CardRadiusPx}px`,
                                  padding: `${slide14CardPaddingPx}px`,
                                  border: "1px solid rgba(255,255,255,0.12)",
                                  background: "rgba(8,12,22,0.9)",
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  gap: "12px",
                                  animationDelay: `${200 + qrIndex * 120}ms`,
                                }}
                              >
                                <div
                                  className="flex items-center justify-center bg-white"
                                  style={{
                                    padding: "12px",
                                    borderRadius: `${Math.round(slide14CardRadiusPx * 0.6)}px`,
                                  }}
                                >
                                  <QRCode value={qr.url} size={slide14QrSizePx} fgColor="#0f172a" bgColor="#ffffff" />
                                </div>
                                <div className="text-slate-100/90" style={{ fontSize: `${slide14QrLabelFontSizePx}px` }}>
                                  {qr.title}
                                </div>
                                <div className="text-slate-200/60" style={{ fontSize: `${Math.max(11, slide14QrLabelFontSizePx - 3)}px` }}>
                                  {qr.url.replace("https://", "")}
                                </div>
                              </MagicBentoCard>
                            ))}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={`${slide.title}-${index}`}
                    className={`flex h-full w-full shrink-0 flex-col justify-center px-[clamp(1.25rem,3.2vw,4.5rem)] py-[clamp(1.25rem,2.6vw,3.5rem)]${slideActiveClass}`}
                  >
                    <div className="w-full" style={{ maxWidth: "min(1500px, 92%)" }}>
                      <h2
                        className="font-semibold tracking-tight"
                        style={{ fontSize: "clamp(2.25rem, 3.2vw, 4rem)", lineHeight: 1.05 }}
                      >
                        {slide.title}
                      </h2>
                      <p
                        className="mt-4 text-slate-200/80"
                        style={{ fontSize: "clamp(1.1rem, 1.35vw, 1.75rem)", lineHeight: 1.35 }}
                      >
                        {slide.subtitle}
                      </p>
                      <ul
                        className="mt-8 list-disc space-y-[clamp(0.5rem,0.8vw,1rem)] pl-5 text-slate-100/85"
                        style={{ fontSize: "clamp(1rem, 1.05vw, 1.35rem)", lineHeight: 1.45 }}
                      >
                        {slide.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#05070f]/60 via-[#05070f]/25 to-transparent" />
          </div>
        </section>

        <footer className="text-center text-xs text-slate-400/90">
          Управление: ←/→, PageUp/PageDown, Space/Enter
        </footer>
      </div>
    </main>
  );
}
