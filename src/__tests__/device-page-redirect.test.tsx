import { describe, expect, it, vi } from "vitest";

const { redirectMock } = vi.hoisted(() => ({
  redirectMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

import DevicePage from "@/app/d/[deviceId]/page";

describe("Device management page redirect", () => {
  it("redirects to maintenance page", async () => {
    await DevicePage({ params: Promise.resolve({ deviceId: "test-device" }) });
    expect(redirectMock).toHaveBeenCalledWith("/maintenance");
  });
});
