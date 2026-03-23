import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { VirtualList } from "./VirtualList";

const items = Array.from({ length: 100 }, (_unused, index) => ({
  id: `item-${index}`,
  label: `Row ${index}`,
}));

describe("VirtualList", () => {
  it("renders only visible rows plus buffer", () => {
    render(
      <VirtualList
        items={items}
        rowHeight={20}
        height={100}
        getKey={(item) => item.id}
        renderRow={(item) => <div>{item.label}</div>}
      />,
    );

    expect(screen.getByText("Row 0")).toBeInTheDocument();
    expect(screen.getByText("Row 9")).toBeInTheDocument();
    expect(screen.queryByText("Row 20")).not.toBeInTheDocument();
  });

  it("updates rendered window on scroll", () => {
    const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });

    const { container } = render(
      <VirtualList
        items={items}
        rowHeight={20}
        height={100}
        getKey={(item) => item.id}
        renderRow={(item) => <div>{item.label}</div>}
      />,
    );

    const scroller = container.firstElementChild as HTMLDivElement | null;
    expect(scroller).toBeTruthy();

    if (scroller) {
      Object.defineProperty(scroller, "scrollTop", { value: 600, writable: true });
      fireEvent.scroll(scroller);
    }

    expect(screen.queryByText("Row 0")).not.toBeInTheDocument();
    rafSpy.mockRestore();
  });
});
