import {
	initialCompatLetters,
	initialLetters,
	initialSplitCompatLetters,
	initialSplitLetters
} from "../../utils/chars.js"

/**
 * Extracts the initial consonant letter from the given Hangul syllable block.
 *
 * @example
 * getInitial("한") // "ㅎ"
 * getInitial("한", { compatibility: false }) // "ᄒ"
 *
 * @param {string} syllable The syllable block to extract the initial letter from
 * @param {object} [options]
 * @param {boolean} [options.compatibility] Converts the initial letter into its compatibility form (default: `true`)
 * @param {boolean} [options.decouple] Decomposes composite letters into their constituent letters (default: `false`)
 * @returns {string|string[]}
 */
export default function getInitial(syllable, options) {
	if (typeof syllable !== "string") throw new TypeError("Expected syllable to be a string")

	if (syllable.length !== 1) return ""

	const charCode = syllable.charCodeAt(0)

	if (charCode < 0xac00 || charCode > 0xd7a3) return ""

	const hasOpts = options && options.constructor === Object
	const compatibility = hasOpts && typeof options.compatibility === "boolean" ? options.compatibility : true
	const decouple = hasOpts && typeof options.decouple === "boolean" ? options.decouple : false

	const initialIndex = ((charCode - 0xac00) / 588) | 0

	if (compatibility) {
		return decouple ? initialSplitCompatLetters[initialIndex] : initialCompatLetters[initialIndex]
	}

	return decouple ? initialSplitLetters[initialIndex] : initialLetters[initialIndex]
}
