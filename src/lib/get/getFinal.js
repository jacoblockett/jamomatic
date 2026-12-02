import { finalCompatLetters, finalLetters, finalSplitCompatLetters, finalSplitLetters } from "../../utils/chars.js"

/**
 * Extracts the final consonant letter from the given Hangul syllable block.
 *
 * @example
 * getFinal("한") // "ㄴ"
 * getFinal("한", { compatibility: false }) // "ᆫ"
 * getFinal("하") // ""
 * getFinal("밝", { decouple: true }) // ["ㄹ", "ㄱ"]
 *
 * @param {string} syllable The syllable block to extract the final letter from
 * @param {object} [options]
 * @param {boolean} [options.compatibility] Converts the final letter into its compatibility form (default: `true`)
 * @param {boolean} [options.decouple] Decomposes composite letters into their constituent letters (default: `false`)
 * @returns {string|string[]}
 */
export default function getFinal(syllable, options) {
	if (typeof syllable !== "string") throw new TypeError("Expected syllable to be a string")

	if (syllable.length !== 1) return ""

	const charCode = syllable.charCodeAt(0)

	if (charCode < 0xac00 || charCode > 0xd7a3) return ""

	const hasOpts = options && options.constructor === Object
	const compatibility = hasOpts && typeof options.compatibility === "boolean" ? options.compatibility : true
	const decouple = hasOpts && typeof options.decouple === "boolean" ? options.decouple : false

	const finalIndex = (charCode - 0xac00) % 28

	if (compatibility) {
		return decouple ? finalSplitCompatLetters[finalIndex] : finalCompatLetters[finalIndex]
	}

	return decouple ? finalSplitLetters[finalIndex] : finalLetters[finalIndex]
}
