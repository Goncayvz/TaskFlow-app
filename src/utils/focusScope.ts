const FOCUSABLE_SELECTOR = [
  "a[href]", "button:not([disabled])", "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])", "textarea:not([disabled])", "[tabindex]:not([tabindex='-1'])",
].join(",");

export function activateFocusScope(
  container: HTMLElement,
  onEscape: () => void,
  preferredFocus?: HTMLElement | null
): () => void {
  const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const changedInert: Array<{ element: HTMLElement; wasInert: boolean }> = [];
  let branch: HTMLElement = container;
  while (branch.parentElement && branch.parentElement !== document.body) {
    const parent: HTMLElement = branch.parentElement;
    for (const sibling of Array.from(parent.children)) {
      if (sibling instanceof HTMLElement && sibling !== branch && !sibling.contains(container)) {
        changedInert.push({ element: sibling, wasInert: sibling.inert });
        sibling.inert = true;
      }
    }
    branch = parent;
  }

  const focusableElements = () => Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
    .filter((element) => element.getClientRects().length > 0 && !element.inert);
  const initial = preferredFocus?.isConnected ? preferredFocus : focusableElements()[0] ?? container;
  if (!container.hasAttribute("tabindex") && initial === container) container.tabIndex = -1;
  initial.focus();

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onEscape();
      return;
    }
    if (event.key !== "Tab") return;
    const focusables = focusableElements();
    if (!focusables.length) {
      event.preventDefault();
      container.focus();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  };
  const onFocusIn = (event: FocusEvent) => {
    if (event.target instanceof Node && !container.contains(event.target)) (focusableElements()[0] ?? container).focus();
  };
  container.addEventListener("keydown", onKeyDown);
  document.addEventListener("focusin", onFocusIn);

  return () => {
    container.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("focusin", onFocusIn);
    for (const { element, wasInert } of changedInert) element.inert = wasInert;
    if (container.tabIndex === -1) container.removeAttribute("tabindex");
    if (previouslyFocused?.isConnected) window.requestAnimationFrame(() => previouslyFocused.focus());
  };
}
