import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TimeRangePicker } from "@/app/components/dashboard/TimeRangePicker";
import type { ParsedTimeRange } from "@/lib/time-range";

vi.mock("@/lib/use-dashboard-navigation", () => ({
  useDashboardNavigation: () => ({ push: vi.fn(), isPending: false }),
}));

afterEach(cleanup);

function makeRange(
  key: string,
  label: string,
  shortLabel = key,
): Pick<ParsedTimeRange, "key" | "label" | "shortLabel"> & {
  gte: string;
  lte: string;
} {
  return {
    key,
    label,
    shortLabel,
    gte: "2026-12-28T00:00:00.000Z",
    lte: "2026-12-29T00:00:00.000Z",
  };
}

describe("TimeRangePicker accessibility", () => {
  it("labels the custom relative input and exposes aria-pressed on preset and filter buttons", () => {
    render(
      <TimeRangePicker
        path="/dashboard/errors"
        currentParams={{ range: "7d" }}
        range={makeRange("7d", "Last 7 days", "7d")}
        includeAll
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter time range" }));

    expect(
      screen.getByRole("textbox", { name: "Custom relative time range" }),
    ).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "7 days" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen
        .getByRole("button", { name: "24 hours" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
    expect(
      screen
        .getByRole("button", { name: "No date filter (all rows)" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
    expect(
      screen
        .getByRole("button", { name: "Absolute date" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("marks unselected, custom relative, and absolute states accurately", () => {
    const { rerender } = render(
      <TimeRangePicker
        path="/dashboard/errors"
        currentParams={{ range: "none" }}
        range={makeRange("none", "No date filter", "All")}
        includeAll
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter time range" }));
    expect(
      screen
        .getByRole("button", { name: "No date filter (all rows)" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen
        .getByRole("button", { name: "24 hours" })
        .getAttribute("aria-pressed"),
    ).toBe("false");

    rerender(
      <TimeRangePicker
        path="/dashboard/errors"
        currentParams={{ range: "6h" }}
        range={makeRange("6h", "6 hours", "6h")}
        includeAll
      />,
    );
    const customHint = screen.getByText("(selected)");
    expect(customHint.classList.contains("sr-only")).toBe(true);
    expect(customHint.parentElement?.textContent).toContain("6 hours");
    expect(
      screen
        .getByRole("button", { name: "24 hours" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
    expect(
      screen
        .getByRole("button", { name: "No date filter (all rows)" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
    expect(
      screen
        .getByRole("button", { name: "Absolute date" })
        .getAttribute("aria-pressed"),
    ).toBe("false");

    rerender(
      <TimeRangePicker
        path="/dashboard/errors"
        currentParams={{ from: "2026-12-01", to: "2026-12-10" }}
        range={makeRange("absolute", "2026-12-01 to 2026-12-10", "Dec 1–10")}
        includeAll
      />,
    );
    expect(
      screen
        .getByRole("button", { name: "Absolute date" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen
        .getByRole("button", { name: "No date filter (all rows)" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
    expect(
      screen
        .getByRole("button", { name: "7 days" })
        .getAttribute("aria-pressed"),
    ).toBe("false");
    expect(screen.queryByText("(selected)")).toBeNull();
  });
});
