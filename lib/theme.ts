/**
 * Runs in <head> before first paint (see app/layout.tsx): applies a stored
 * theme choice. With nothing stored, CSS follows prefers-color-scheme.
 */
export const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
