import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { installRecorderWorld, removeRecorderWorld } from "../../core/voice/recorder-test-kit";
import { Composer } from "./composer";

const field = () => document.querySelector('[data-chat="composer-input"]') as HTMLTextAreaElement;

beforeEach(() => installRecorderWorld());
afterEach(() => {
  cleanup();
  removeRecorderWorld();
});

describe("Composer field roles", () => {
  it("a plain message box is a textbox with no aria-expanded", () => {
    render(<Composer value="" onChange={vi.fn()} onSubmit={vi.fn()} />);
    expect(field().getAttribute("role")).toBeNull();
    expect(field().hasAttribute("aria-expanded")).toBe(false);
  });

  it("a box with suggestions stays a textbox until its list opens, then is an expanded combobox", () => {
    const suggestions = ["Summarize this", "Translate this"];
    const { rerender } = render(<Composer value="" onChange={vi.fn()} onSubmit={vi.fn()} suggestions={suggestions} />);
    expect(field().getAttribute("role")).toBeNull();
    expect(field().hasAttribute("aria-expanded")).toBe(false);
    rerender(<Composer value="Summ" onChange={vi.fn()} onSubmit={vi.fn()} suggestions={suggestions} />);
    expect(field().getAttribute("role")).toBe("combobox");
    expect(field().getAttribute("aria-expanded")).toBe("true");
    expect(field().getAttribute("aria-controls")).toBe(document.querySelector('[role="listbox"]')?.id);
  });

  it("a box with slash commands is a combobox that is collapsed while its list is shut", () => {
    render(<Composer value="" onChange={vi.fn()} onSubmit={vi.fn()} commands={[{ id: "sum", name: "summarize", description: "Sum it up" }]} />);
    expect(field().getAttribute("role")).toBe("combobox");
    expect(field().getAttribute("aria-expanded")).toBe("false");
  });
});
