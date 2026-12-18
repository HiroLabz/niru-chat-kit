import { describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { TURN_ACTION_COPY } from "../../core/stream/turn-copy";
import type { ChatMessage, ChatTurnActions } from "../../core/types";
import { ConversationTurn } from "./conversation-turn";
import { TurnActions } from "./turn-actions";

const reply: ChatMessage = { id: "a1", serverId: "s-a1", role: "assistant", text: "The answer" };
const question: ChatMessage = { id: "u1", serverId: "s-u1", role: "user", text: "Why?" };

const actions: ChatTurnActions = {
  disabled: false,
  onCopy: vi.fn().mockResolvedValue(undefined),
  onEdit: vi.fn(),
  onFeedback: vi.fn().mockResolvedValue(undefined),
};

/** Every CSS rule text Emotion has injected, media rules included. */
function injectedCss(): string {
  return Array.from(document.querySelectorAll("style"))
    .map((style) => style.textContent ?? "")
    .join("\n");
}

function row(container: HTMLElement): HTMLElement {
  const found = container.querySelector<HTMLElement>('[data-chat="actions"]');
  if (!found) throw new Error("no actions row");
  return found;
}

describe("turn actions reveal", () => {
  it.each([
    ["a reply", reply],
    ["the member's message", question],
  ])("hides the actions of %s until the turn is hovered or focused", (_name, message) => {
    const { container } = render(<ConversationTurn message={message} actions={actions} />);
    const actionsRow = row(container);
    expect(getComputedStyle(actionsRow).opacity).toBe("0");
    const copy = screen.getByRole("button", { name: TURN_ACTION_COPY.copy });
    act(() => copy.focus());
    expect(getComputedStyle(actionsRow).opacity).toBe("1");
  });

  it("reveals on hover of the turn and keeps the row always visible where there is no hover", () => {
    const { container } = render(<ConversationTurn message={reply} actions={actions} />);
    const actionsRow = row(container);
    const rowClass = Array.from(actionsRow.classList).find((name) => name.startsWith("css-"));
    expect(rowClass).toBeDefined();
    const css = injectedCss();
    expect(css).toContain(`[data-chat="turn-body"]:hover .${rowClass}`);
    expect(css).toMatch(new RegExp(`@media \\(hover: ?none\\)\\{\\.${rowClass}\\{opacity:1;`));
  });

  it("draws the buttons smaller than MUI's small icon button", () => {
    render(<ConversationTurn message={reply} actions={actions} />);
    const copy = screen.getByRole("button", { name: TURN_ACTION_COPY.copy });
    expect(getComputedStyle(copy).padding).toBe("4px");
    const icon = copy.querySelector("svg");
    expect(icon).not.toBeNull();
    expect(getComputedStyle(icon as SVGElement).fontSize).toBe("16px");
  });

  it("reveals a row a host draws inside its own turn-body box, as on a scripted line", () => {
    const { container } = render(
      <div data-chat="turn-body">
        <p>A scripted line</p>
        <div>
          <TurnActions message={reply} actions={actions} onStartEdit={vi.fn()} />
        </div>
      </div>
    );
    const actionsRow = row(container);
    expect(getComputedStyle(actionsRow).opacity).toBe("0");
    act(() => screen.getByRole("button", { name: TURN_ACTION_COPY.copy }).focus());
    expect(getComputedStyle(actionsRow).opacity).toBe("1");
  });
});
