import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  FilterSegment,
  FilterSegmentItem,
} from "@/app/components/dashboard/list-filters-ui";

afterEach(cleanup);

describe("FilterSegmentItem keyboard focus ring", () => {
  it("renders an inset focus-visible ring so parent overflow-hidden does not clip it", () => {
    render(
      <FilterSegment legend="Status" ariaLabel="Filter by status">
        <FilterSegmentItem name="status" value="all" defaultChecked>
          All
        </FilterSegmentItem>
        <FilterSegmentItem name="status" value="open">
          Open
        </FilterSegmentItem>
      </FilterSegment>,
    );

    const allRadio = screen.getByRole("radio", { name: "All" });
    const openRadio = screen.getByRole("radio", { name: "Open" });
    expect(allRadio.classList.contains("peer")).toBe(true);
    expect(allRadio.classList.contains("sr-only")).toBe(true);
    expect((allRadio as HTMLInputElement).checked).toBe(true);
    expect((openRadio as HTMLInputElement).checked).toBe(false);

    for (const [radio, labelText] of [
      [allRadio, "All"],
      [openRadio, "Open"],
    ] as const) {
      const styled = screen.getByText(labelText);
      expect(radio.nextElementSibling).toBe(styled);
      expect(styled.classList.contains("peer-focus-visible:outline-none")).toBe(true);
      expect(styled.classList.contains("peer-focus-visible:-outline-offset-2")).toBe(true);
      expect(styled.classList.contains("peer-focus-visible:ring-2")).toBe(true);
      expect(styled.classList.contains("peer-focus-visible:ring-inset")).toBe(true);
      expect(styled.classList.contains("peer-focus-visible:ring-ring")).toBe(true);
    }
  });
});
