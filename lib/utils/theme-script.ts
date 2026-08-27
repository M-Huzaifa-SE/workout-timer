export const THEME_STORAGE_KEY = "workout-timer:theme";

// Runs synchronously before first paint (see app/layout.tsx) so the correct
// theme is applied before React hydrates, avoiding a flash of the wrong theme.
export const themeInitScript = `(function(){try{var KEY=${JSON.stringify(THEME_STORAGE_KEY)};var stored=localStorage.getItem(KEY);var pref=(stored==="light"||stored==="dark"||stored==="system")?stored:"system";var resolved=pref==="system"?(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):pref;document.documentElement.setAttribute("data-theme",resolved);}catch(e){}})();`;
