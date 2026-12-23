// @vitest-environment jsdom
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useDialog } from "@/components/common/ui/use-dialog";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

function Sheet() {
  const [open, setOpen] = useState(false);
  const ref = useDialog<HTMLDivElement>(open, () => setOpen(false));
  return (
    <>
      <button id="opener" onClick={() => setOpen(true)}>Open</button>
      {open && (
        <div ref={ref} role="dialog" tabIndex={-1}>
          <button id="first">First</button>
          <button id="last">Last</button>
        </div>
      )}
    </>
  );
}

const el = (id: string) => document.getElementById(id)!;
const dialog = () => document.querySelector('[role="dialog"]');
function press(key: string, init: KeyboardEventInit = {}) {
  const e = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  act(() => { document.activeElement!.dispatchEvent(e); });
  return e;
}

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(<Sheet />));
  el("opener").focus();
  act(() => el("opener").click());
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("useDialog", () => {
  it("moves focus in, keeps Tab inside, and wraps both ways", () => {
    expect(document.activeElement).toBe(dialog());
    press("Tab");
    expect(document.activeElement).toBe(el("first"));
    press("Tab", { shiftKey: true });
    expect(document.activeElement).toBe(el("last"));
    press("Tab");
    expect(document.activeElement).toBe(el("first"));
  });

  it("closes on Escape and gives focus back to the opener", () => {
    press("Escape");
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(el("opener"));
  });

  it("leaves Escape alone when a control inside has already used it", () => {
    el("first").addEventListener("keydown", (e) => e.preventDefault());
    el("first").focus();
    press("Escape");
    expect(dialog()).not.toBeNull();
  });
});
