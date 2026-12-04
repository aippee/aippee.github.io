// Thin wrapper around Umami (cookieless analytics). Safe to call before or
// without the Umami script: if it isn't loaded, events are simply dropped.
type UmamiData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: UmamiData) => void };
  }
}

export const track = (event: string, data?: UmamiData) => {
  try {
    window.umami?.track(event, data);
  } catch {
    // analytics must never break the page
  }
};
