import { createRoot } from "react-dom/client";
import { App } from "./src/components/App";

export { App };

/** Mounts the game into a container; split out so a test can call it. */
export function mount(el: HTMLElement | null): void {
  if (!el) return;
  createRoot(el).render(<App />);
}

mount(document.getElementById("root"));
