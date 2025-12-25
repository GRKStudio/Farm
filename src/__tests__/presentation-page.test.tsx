import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import PresentationPage from "@/app/presentation/page";

describe("PresentationPage", () => {
  it("renders 13-slide deck with navigation", () => {
    render(<PresentationPage />);

    expect(screen.getByRole("heading", { name: /a-farm/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /swot анализ/i })).toBeInTheDocument();
    expect(screen.getByText(/результатами проекта являются/i)).toBeInTheDocument();
    expect(screen.getByText("1 / 13")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /запустить презентацию/i }));
    fireEvent.click(screen.getByRole("button", { name: /следующий/i }));
    expect(screen.getByText("2 / 13")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("1 / 13")).toBeInTheDocument();
  });
});
