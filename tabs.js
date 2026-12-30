// The line under a row of tabs glides to the one that opens, with a trail behind
// it, and lights up the names on its way.
//
// It follows aria-current="page", whatever sets it, so it works with any router.
// While it moves, .moving is on the row and pebble.css draws the line from the
// values set here. At rest the row is plain CSS, the same as without this file.
//
// The types in tabs.d.ts come from these comments: npm run types.

/** @typedef {{ l: number, r: number }} Span Left and right edges, in pixels. */
/** @typedef {{ line: Span, tail: number, names: { front: number, lit: number, rest: number }[] }} Frame */

const clamp = (/** @type {number} */ v) => Math.min(1, Math.max(0, v));
const mix = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ p) => a + (b - a) * p;
const middle = (/** @type {Span} */ s) => (s.l + s.r) / 2;
const ease = (/** @type {number} */ p) => (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2);
/** When ease() gets to `v`. */
const easedAt = (/** @type {number} */ v) => (v < 0.5 ? Math.sqrt(v / 2) : 1 - Math.sqrt((1 - v) / 2));

// Parts of the whole time: the line arrives, its trail sets off, a name starts to
// fade once the line has gone by, and the longest it takes.
const ARRIVE = 0.75;
const TRAIL = 0.2;
const HOLD = 0.12;
const FADE = 0.63;

/**
 * Where everything is, `p` of the way from 0 to 1.
 *
 * `tail` is the trail's far end. For each name, `front` is how far into it the
 * color has come, `lit` is how much color is behind that and `rest` how much is
 * ahead of it, from 0 to 1. `before` is the color each name had at the start,
 * which is some when the last move was cut short.
 *
 * @param {Span[]} names
 * @param {Span} from
 * @param {Span} to
 * @param {number} p
 * @param {number[]} [before]
 * @returns {Frame}
 */
export function frameAt(names, from, to, p, before = []) {
  const right = middle(to) >= middle(from);
  const at = ease(clamp(p / ARRIVE));
  const behind = ease(clamp((p - TRAIL) / (1 - TRAIL)));
  const line = { l: mix(from.l, to.l, at), r: mix(from.r, to.r, at) };
  const way = middle(to) - middle(from);
  return {
    line,
    tail: right ? mix(from.l, to.l, behind) : mix(from.r, to.r, behind),
    names: names.map((name, i) => {
      const far = way ? (middle(name) - middle(from)) / way : 1;
      const rest = (before[i] ?? 0) * (1 - ease(clamp(p)));
      let lit = 0;
      if (Math.abs(middle(name) - middle(to)) < 1) lit = 1;
      else if (far > -0.05 && far < 1) {
        const start = easedAt(clamp(far)) * ARRIVE + HOLD;
        const end = Math.min(1, start + FADE);
        lit = 1 - ease(clamp((p - start) / (end - start)));
      }
      return { front: right ? line.r - name.l : name.r - line.l, lit: Math.max(lit, rest), rest };
    }),
  };
}

/** @param {HTMLElement} link @returns {Span} */
const spanOf = (link) => ({ l: link.offsetLeft, r: link.offsetLeft + link.offsetWidth });

/** A token's time in milliseconds. A build step may have written it in seconds.
 *  @param {HTMLElement} element @param {string} token */
function time(element, token) {
  const value = getComputedStyle(element).getPropertyValue(token).trim();
  return (parseFloat(value) || 0) * (value.endsWith('ms') ? 1 : 1000);
}

/**
 * Animate every `.tabs` inside `root`, now and later. Call it once, when the app
 * starts. It does nothing for anyone whose device asks for less motion.
 *
 * @param {Node} [root]
 * @returns {() => void} Stops it.
 */
export function animateTabs(root = document) {
  /** @type {Map<HTMLElement, { frame: Frame, links: HTMLElement[], stop: () => void }>} */
  const moves = new Map();
  /** The tab that was open last, until the next one opens.
   *  @type {WeakMap<HTMLElement, HTMLElement>} */
  const left = new WeakMap();

  /** @param {HTMLElement} row @param {HTMLElement} old @param {HTMLElement} open */
  function move(row, old, open) {
    const last = moves.get(row);
    last?.stop();
    const duration = time(row, '--t-move');
    if (!duration || !open.offsetWidth) return;

    const links = /** @type {HTMLElement[]} */ (Array.from(row.querySelectorAll('a')));
    const names = links.map(spanOf);
    const from = last?.frame.line ?? spanOf(old);
    const to = spanOf(open);
    const right = middle(to) >= middle(from);
    const before = links.map((link) => {
      const name = last?.frame.names[last.links.indexOf(link)];
      if (!name) return 0;
      return name.front > link.offsetWidth / 2 ? name.lit : name.rest;
    });

    const draw = (/** @type {number} */ p) => {
      const frame = frameAt(names, from, to, p, before);
      const { line, tail } = frame;
      row.style.setProperty('--line-from', `${right ? tail : line.l}px`);
      row.style.setProperty('--line-size', `${right ? line.r - tail : tail - line.l}px`);
      row.style.setProperty('--line-tail', `${right ? line.l - tail : tail - line.r}px`);
      links.forEach((link, i) => {
        const { front, lit, rest } = frame.names[i];
        link.style.setProperty('--front', `${front}px`);
        link.style.setProperty('--lit', `${lit * 100}%`);
        link.style.setProperty('--rest', `${rest * 100}%`);
      });
      return frame;
    };

    let request = 0;
    /** @type {number | undefined} */
    let start;
    const stop = () => {
      cancelAnimationFrame(request);
      moves.delete(row);
      row.classList.remove('moving');
      for (const name of ['--way', '--line-from', '--line-size', '--line-tail']) row.style.removeProperty(name);
      for (const link of links) for (const name of ['--front', '--lit', '--rest']) link.style.removeProperty(name);
    };
    const step = (/** @type {number} */ now) => {
      start ??= now;
      const p = (now - start) / duration;
      if (p >= 1) return stop();
      state.frame = draw(p);
      request = requestAnimationFrame(step);
    };
    row.style.setProperty('--way', right ? '90deg' : '270deg');
    const state = { frame: draw(0), links, stop };
    moves.set(row, state);
    row.classList.add('moving');
    request = requestAnimationFrame(step);
  }

  const observer = new MutationObserver((records) => {
    /** @type {Set<HTMLElement>} */
    const rows = new Set();
    for (const { target, oldValue } of records) {
      const link = /** @type {HTMLElement} */ (target);
      const row = /** @type {HTMLElement | null} */ (link.matches('.tabs a') ? link.closest('.tabs') : null);
      if (!row) continue;
      rows.add(row);
      if (oldValue === 'page' && link.getAttribute('aria-current') !== 'page') left.set(row, link);
    }
    for (const row of rows) {
      const open = /** @type {HTMLElement | null} */ (row.querySelector('a[aria-current="page"]'));
      const old = left.get(row);
      if (!open) { moves.get(row)?.stop(); continue; }
      left.delete(row);
      if (old && old !== open && row.contains(old)) move(row, old, open);
    }
  });
  observer.observe(root, { subtree: true, attributeFilter: ['aria-current'], attributeOldValue: true });
  return () => {
    observer.disconnect();
    for (const { stop } of [...moves.values()]) stop();
  };
}
