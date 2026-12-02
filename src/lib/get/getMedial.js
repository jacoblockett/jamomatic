import { medialCompatLetters, medialLetters, medialSplitCompatLetters, medialSplitLetters } from "../../utils/chars.js"

/**
 * Extracts the medial vowel letter from the given Hangul syllable block.
 *
 * @example
 * getMedial("한") // "ㅏ"
 * getMedial("한", { compatibility: false }) // "ᅡ"
 * getMedial("하") // "ㅏ"
 * getMedial("환", { decouple: true }) // ["ㅗ", "ㅏ"]
 *
 * @param {string} syllable The syllable block to extract the medial letter from
 * @param {object} [options]
 * @param {boolean} [options.compatibility] Converts the medial letter into its compatibility form (default: `true`)
 * @param {boolean} [options.decouple] Decomposes composite letters into their constituent letters (default: `false`)
 * @returns {string|string[]}
 */
export default function getMedial(syllable, options) {
	if (typeof syllable !== "string") throw new TypeError("Expected syllable to be a string")

	if (syllable.length !== 1) return ""

	const charCode = syllable.charCodeAt(0)

	if (charCode < 0xac00 || charCode > 0xd7a3) return ""

	const hasOpts = options && options.constructor === Object
	const compatibility = hasOpts && typeof options.compatibility === "boolean" ? options.compatibility : true
	const decouple = hasOpts && typeof options.decouple === "boolean" ? options.decouple : false

	const medialIndex = (((charCode - 0xac00) % 588) / 28) | 0

	if (compatibility) {
		return decouple ? medialSplitCompatLetters[medialIndex] : medialCompatLetters[medialIndex]
	}

	return decouple ? medialSplitLetters[medialIndex] : medialLetters[medialIndex]
}
