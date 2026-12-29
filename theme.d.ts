/**
 * @param {unknown} value
 * @returns {value is ThemePreference}
 */
export function isThemePreference(value: unknown): value is ThemePreference;
/**
 * What to actually paint. `system` defers to the device.
 *
 * @param {ThemePreference} preference
 * @param {boolean} systemDark
 * @returns {Theme}
 */
export function resolveTheme(preference: ThemePreference, systemDark: boolean): Theme;
/**
 * #abc and #aabbcc, with or without the hash. Null for anything else.
 *
 * @param {string} value
 * @returns {Rgb | null}
 */
export function parseHex(value: string): Rgb | null;
/**
 * The color as #rrggbb, which is the only form a color picker accepts. Null for
 * anything parseHex rejects.
 *
 * @param {string} value
 * @returns {string | null}
 */
export function normalizeHex(value: string): string | null;
/**
 * WCAG relative luminance.
 *
 * @param {Rgb} rgb
 * @returns {number}
 */
export function relativeLuminance([r, g, b]: Rgb): number;
/**
 * WCAG contrast ratio, 1 to 21. Order of the arguments does not matter.
 *
 * @param {Rgb} a
 * @param {Rgb} b
 * @returns {number}
 */
export function contrastRatio(a: Rgb, b: Rgb): number;
/**
 * The accent in its four forms: the fill, the ink that goes on the fill, the
 * line around it, and the ink the accent itself becomes when it is text on the
 * page.
 *
 * People pick one color, usually against a white page, so dark mode cannot
 * simply use it, but must not replace it either. Each form is the least
 * adjustment that makes that particular use legible.
 *
 * A color that can't be read is handed back untouched, so a typo looks like a
 * typo rather than like a color nobody chose.
 *
 * @param {Theme} theme
 * @param {string} value
 * @returns {Accent}
 */
export function brandFor(theme: Theme, value: string): Accent;
/**
 * The choice kept on this device under `key`, such as 'myapp.theme'. Guarded,
 * because blocked storage throws.
 *
 * @param {string} key
 * @returns {ThemePreference}
 */
export function readStoredPreference(key: string): ThemePreference;
/**
 * @param {string} key
 * @param {ThemePreference} preference
 */
export function storePreference(key: string, preference: ThemePreference): void;
export function systemPrefersDark(): boolean;
/**
 * Put a theme on the page, and with it an accent that can be read against it.
 * Call it when the app starts, when either changes, and when the device goes
 * dark or light.
 *
 * `data-theme` is only set for a choice; `system` leaves it to the media query
 * in tokens.css.
 *
 * @param {ThemePreference} preference
 * @param {string} [accent]
 * @returns {Theme}
 */
export function applyTheme(preference: ThemePreference, accent?: string): Theme;
/** @typedef {'system' | 'light' | 'dark'} ThemePreference */
/** @typedef {'light' | 'dark'} Theme */
/** @typedef {[number, number, number]} Rgb */
/** @typedef {{ brand: string, ink: string, brandLine: string, brandInk: string }} Accent */
/** The backgrounds brandFor() measures against, matching tokens.css.
 *  Each is the harder of its theme's two: a dark color has less contrast on a
 *  dark card than on the page behind it, and a pale one less on the light page
 *  than on a white card. */
export const DARK_BG: "#1b1c1c";
export const LIGHT_BG: "#f3f3f2";
/** The accent of an app that hasn't set one. Its dark forms are chosen rather
 *  than calculated, and match the dark values in tokens.css. */
export const DEFAULT_BRAND: "#2f4a86";
export type ThemePreference = "system" | "light" | "dark";
export type Theme = "light" | "dark";
export type Rgb = [number, number, number];
export type Accent = {
    brand: string;
    ink: string;
    brandLine: string;
    brandInk: string;
};
