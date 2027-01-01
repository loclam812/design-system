// The scoring is ported from cmdk's command-score, (c) 2022 Paco Coursey, MIT: see THIRD-PARTY-NOTICES.md.

const perfect = 1
const wordStart = 0.9
const partStart = 0.8
const insideWord = 0.17
const swapped = 0.1
const perSkipped = 0.999
const wrongCase = 0.9999
const unfinished = 0.99

const gap = /[\\/_+.#"@[({&]/
const space = /[\s-]/

const count = (text: string, kind: RegExp) => [...text].filter((letter) => kind.test(letter)).length

/** How well `search` fits `text`, from 0 (not at all) to 1 (the same): its letters in order, best at the start of words. */
export function matchScore(text: string, search: string) {
  const plain = (value: string) => value.toLowerCase().replace(/[\s-]/g, ' ')
  const [lowText, lowSearch] = [plain(text), plain(search)]
  const known = new Map<string, number>()

  function from(at: number, typed: number): number {
    if (typed === search.length) return at === text.length ? perfect : unfinished
    const key = `${at},${typed}`
    const before = known.get(key)
    if (before !== undefined) return before

    const letter = lowSearch.charAt(typed)
    let best = 0
    for (let found = lowText.indexOf(letter, at); found >= 0; found = lowText.indexOf(letter, found + 1)) {
      let score = from(found + 1, typed + 1)
      if (score > best) {
        const previous = text.charAt(found - 1)
        if (found === at) score *= perfect
        else if (gap.test(previous)) score *= partStart * (at > 0 ? perSkipped ** count(text.slice(at, found - 1), gap) : 1)
        else if (space.test(previous)) score *= wordStart * (at > 0 ? perSkipped ** count(text.slice(at, found - 1), space) : 1)
        else score *= insideWord * (at > 0 ? perSkipped ** (found - at) : 1)
        if (text.charAt(found) !== search.charAt(typed)) score *= wrongCase
      }
      // Two letters typed the wrong way round, or one typed twice.
      const next = lowSearch.charAt(typed + 1)
      if ((score < swapped && lowText.charAt(found - 1) === next) || (next === letter && lowText.charAt(found - 1) !== letter)) {
        score = Math.max(score, from(found + 1, typed + 2) * swapped)
      }
      best = Math.max(best, score)
    }
    known.set(key, best)
    return best
  }

  return from(0, 0)
}

/** The items that fit `search`, best first; all of them, as given, without one. */
export const matching = <T>(items: T[], search: string, texts: (item: T) => string[]) =>
  search
    ? items
        .map((item) => ({ item, rank: Math.max(0, ...texts(item).map((text) => matchScore(text, search))) }))
        .filter(({ rank }) => rank > 0)
        .sort((a, b) => b.rank - a.rank)
        .map(({ item }) => item)
    : items
