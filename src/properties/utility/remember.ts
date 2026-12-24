/** Enough for what one panel asks. Older answers are of no use after that. */
const MAX_ANSWERS = 1000

/**
 * Gives the same answer again without the work. For a function that depends on
 * nothing but the text: one edit asks the same about most classes hundreds of
 * times, once for each property and state.
 */
export function remember<TAnswer>(
  find: (text: string) => TAnswer
): (text: string) => TAnswer {
  const answers = new Map<string, TAnswer>()

  return (text) => {
    const known = answers.get(text)
    if (known !== undefined || answers.has(text)) return known as TAnswer

    // Each step of a slider brings a new text, so there is no end to them.
    if (answers.size >= MAX_ANSWERS) answers.clear()
    const answer = find(text)
    answers.set(text, answer)
    return answer
  }
}
