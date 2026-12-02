/** ⌘K on Apple devices, Ctrl K elsewhere; <html data-os> is set before paint (lib/theme.ts). */
export function ModK() {
  return (
    <kbd aria-hidden="true">
      <span className="k-mac">⌘K</span>
      <span className="k-other">Ctrl K</span>
    </kbd>
  );
}
