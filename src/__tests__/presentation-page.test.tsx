import React from "react";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import PresentationPage from "@/app/presentation/page";

describe("PresentationPage", () => {
  const originalScreen = window.screen;

  const setScreenSize = (width: number, height: number) => {
    Object.defineProperty(window, "screen", {
      configurable: true,
      value: { width, height },
    });
  };

  afterEach(() => {
    Object.defineProperty(window, "screen", { configurable: true, value: originalScreen });
    cleanup();
  });

  it("renders 14-slide deck with navigation", () => {
    render(<PresentationPage />);

    expect(screen.getByRole("heading", { name: /a-farm/i, level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /swot анализ/i })).toBeInTheDocument();
    expect(screen.getByText(/спасибо за внимание/i)).toBeInTheDocument();
    expect(screen.getByText("1 / 14")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /запустить презентацию/i }));
    fireEvent.click(screen.getByRole("button", { name: /следующий/i }));
    expect(screen.getByText("2 / 14")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("1 / 14")).toBeInTheDocument();
  });

  it("uses larger slide 13 text sizes on 1920 displays", async () => {
    setScreenSize(1920, 1080);
    render(<PresentationPage />);

    const title = screen.getByText(/результатами проекта являются/i);
    const body = screen.getByText(/создание полностью функциональной фермы/i);

    await waitFor(() => {
      expect(title).toHaveStyle({ fontSize: "54px" });
      expect(body).toHaveStyle({ fontSize: "17px" });
    });

  });

  it("uses larger slide 13 text sizes on 2440 displays", async () => {
    setScreenSize(2440, 1440);
    render(<PresentationPage />);

    const title = screen.getByText(/результатами проекта являются/i);
    const body = screen.getByText(/создание полностью функциональной фермы/i);

    await waitFor(() => {
      expect(title).toHaveStyle({ fontSize: "66px" });
      expect(body).toHaveStyle({ fontSize: "20px" });
    });

  });

  it("renders dark veil background on the final slide", () => {
    render(<PresentationPage />);
    expect(screen.getByTestId("slide-14-dark-veil")).toBeInTheDocument();
  });
});
