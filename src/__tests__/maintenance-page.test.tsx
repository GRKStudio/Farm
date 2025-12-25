/* eslint-disable @next/next/no-img-element */
import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/image", () => ({
  default: ({
    alt,
    priority,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & { alt: string; priority?: boolean }) => {
    void priority;
    return <img alt={alt} {...props} />;
  },
}));

import MaintenancePage from "@/app/maintenance/page";

describe("MaintenancePage", () => {
  it("shows maintenance notice and actions", () => {
    render(<MaintenancePage />);

    expect(
      screen.getByRole("heading", { name: /техническ/i }),
    ).toBeInTheDocument();

    expect(screen.getByRole("link", { name: /вернуться на главную/i })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /презентация/i })).toHaveAttribute("href", "/presentation");
  });
});
