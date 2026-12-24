/** Pages where the admin SEO button is not offered: sign-in screens, the admin area and the organizer's own cabinet. */
const HIDDEN_EXACT = ["/auth", "/reset-password"];
const HIDDEN_SECTIONS = ["/admin", "/organizer"];

/** The key a page's SEO override is stored under: its path without a trailing slash. */
export const seoPathKey = (pathname: string) => (pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname) || "/";

/** Match whole path segments so the public /organizers catalog is not mistaken for the /organizer cabinet. */
export const isSeoEditorHidden = (pathname: string) => {
  const path = seoPathKey(pathname);
  return HIDDEN_EXACT.includes(path) || HIDDEN_SECTIONS.some((s) => path === s || path.startsWith(`${s}/`));
};
