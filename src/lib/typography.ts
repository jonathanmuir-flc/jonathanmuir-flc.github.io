/**
 * Site typography rule: no line of text ends up holding a single word.
 *
 * CSS does most of it (text-wrap: balance / pretty in global.css), but no
 * browser guarantees the result and some ignore one or both values. This
 * is the fallback: at build time the last two words of every text block
 * are kept together, so the last line always has two.
 *
 * - Running text (pretty): joined with a non-breaking space, always.
 * - Headings and short text (balance): wrapped in <span class="pair">,
 *   which global.css only makes unbreakable where balance is unsupported.
 *   A hard join there fights the balancer and produces worse breaks.
 *
 * A pair is left alone when it is too long to sit on one line in the
 * narrowest layout (375px); joining it there would overflow the column,
 * which is worse than the orphan.
 */

/** Elements set with text-wrap: balance in global.css. */
const BALANCED = "h[1-6]|dt|th|figcaption|caption|blockquote|summary|label";
/** Every element whose text is treated as a block. */
const BLOCK = `p|li|dd|td|button|a|span|div|${BALANCED}`;
/** Inline wrappers that may sit around the last word. */
const INLINE = "a|em|strong|b|i|span|code|small|cite|mark|abbr";

/** Longest two-word pair, in characters, that fits one line at 375px. */
const MAX_PAIR: Record<string, number> = { h1: 15, h2: 20 };
const MAX_PAIR_DEFAULT = 24;

const LAST_TWO = new RegExp(
  `([^\\s<>]+)(</(?:${INLINE})>)?[ \\t\\r\\n]+` + // second-to-last word
    `((?:<(?:${INLINE})(?:\\s[^<>]*)?>)?)([^\\s<>]+)` + // last word
    `((?:\\s*</(?:${INLINE})>[^\\s<>]*)*)(\\s*</(${BLOCK})>)`, // inline closers, block closer
  "g",
);
const IS_BALANCED = new RegExp(`^(?:${BALANCED})$`, "i");

/** Markup whose contents are never touched. */
const SKIP = /(<(script|style|pre|textarea|svg|code)\b[\s\S]*?<\/\2>)/gi;

const textLength = (word: string) => word.replace(/&[a-z#0-9]+;/gi, "x").length;

export function joinLastTwoWords(html: string): string {
  return html
    .split(SKIP)
    .map((part, i) => {
      // split() with two capture groups yields [text, skipped, tagName, text, …]
      if (i % 3 === 1) return part;
      if (i % 3 === 2) return "";
      return part.replace(
        LAST_TWO,
        (match, before, closeInline = "", openInline, last, inlineTail, blockTail, tag) => {
          if (before.includes("&nbsp;") || last.includes("&nbsp;")) return match;
          const limit = MAX_PAIR[tag.toLowerCase()] ?? MAX_PAIR_DEFAULT;
          if (textLength(before) + 1 + textLength(last) > limit) return match;
          if (!IS_BALANCED.test(tag)) {
            return `${before}${closeInline}&nbsp;${openInline}${last}${inlineTail}${blockTail}`;
          }
          // Only wrap plain adjacent words; a span across inline tags would mis-nest.
          if (closeInline || openInline || inlineTail) return match;
          return `<span class="pair">${before} ${last}</span>${blockTail}`;
        },
      );
    })
    .join("");
}
