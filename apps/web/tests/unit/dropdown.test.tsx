// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Dropdown, type DropdownOption } from "@/components/common/ui/dropdown";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
Element.prototype.scrollIntoView = () => {};

const CITIES: DropdownOption[] = [
  { value: "", label: "All cities" },
  { value: "chennai", label: "Chennai" },
  { value: "coimbatore", label: "Coimbatore" },
  { value: "madurai", label: "Madurai" },
];

let host: HTMLDivElement;
let root: Root;
let picked: string[];

function Harness({ options = CITIES }: { options?: DropdownOption[] }) {
  const [v, setV] = useState("");
  return <Dropdown label="City" value={v} options={options} onChange={(x) => { picked.push(x); setV(x); }} />;
}

const trigger = () => host.querySelector("button")!;
const listbox = () => document.querySelector<HTMLElement>('[role="listbox"]');
const key = (el: Element, k: string) => act(() => { el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })); });

beforeEach(() => {
  picked = [];
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("Dropdown", () => {
  it("opens on click, marks the current option, and picks with the mouse", () => {
    act(() => root.render(<Harness />));
    expect(trigger().textContent).toContain("All cities");
    act(() => trigger().click());
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    const opts = document.querySelectorAll('[role="option"]');
    expect(opts).toHaveLength(4);
    expect(opts[0].getAttribute("aria-selected")).toBe("true");
    act(() => (opts[2] as HTMLElement).click());
    expect(picked).toEqual(["coimbatore"]);
    expect(listbox()).toBeNull();
    expect(trigger().textContent).toContain("Coimbatore");
  });

  it("names itself with the label and the chosen value, so screen readers read both", () => {
    act(() => root.render(<Harness />));
    expect(trigger().getAttribute("aria-label")).toBe("City: All cities");
    act(() => trigger().click());
    act(() => document.querySelectorAll<HTMLElement>('[role="option"]')[1].click());
    expect(trigger().getAttribute("aria-label")).toBe("City: Chennai");
  });

  it("works from the keyboard: arrows, type-to-jump, Enter, Escape", () => {
    act(() => root.render(<Harness />));
    key(trigger(), "ArrowDown");
    expect(listbox()).not.toBeNull();
    key(listbox()!, "ArrowDown");
    key(listbox()!, "Enter");
    expect(picked).toEqual(["chennai"]);

    key(trigger(), "ArrowDown");
    key(listbox()!, "m");
    key(listbox()!, "Enter");
    expect(picked).toEqual(["chennai", "madurai"]);

    key(trigger(), "ArrowDown");
    key(listbox()!, "Escape");
    expect(listbox()).toBeNull();
    expect(picked).toHaveLength(2);
  });

  it("adds a search field to long lists and filters them", () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ value: `v${i}`, label: i === 7 ? "Tata Nexon" : `Brand ${i}` }));
    act(() => root.render(<Harness options={many} />));
    act(() => trigger().click());
    const input = document.querySelector<HTMLInputElement>('input[aria-label="Filter City"]')!;
    expect(input).not.toBeNull();
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "nex");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(document.querySelectorAll('[role="option"]')).toHaveLength(1);
    key(input, "Enter");
    expect(picked).toEqual(["v7"]);
  });

  it("closes when you press outside it", () => {
    act(() => root.render(<Harness />));
    act(() => trigger().click());
    act(() => { document.body.dispatchEvent(new Event("pointerdown", { bubbles: true })); });
    expect(listbox()).toBeNull();
    expect(picked).toEqual([]);
  });
});
