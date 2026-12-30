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
export function frameAt(names: Span[], from: Span, to: Span, p: number, before?: number[]): Frame;
/**
 * Animate every `.tabs` inside `root`, now and later. Call it once, when the app
 * starts. It does nothing for anyone whose device asks for less motion.
 *
 * @param {Node} [root]
 * @returns {() => void} Stops it.
 */
export function animateTabs(root?: Node): () => void;
/**
 * Left and right edges, in pixels.
 */
export type Span = {
    l: number;
    r: number;
};
export type Frame = {
    line: Span;
    tail: number;
    names: {
        front: number;
        lit: number;
        rest: number;
    }[];
};
