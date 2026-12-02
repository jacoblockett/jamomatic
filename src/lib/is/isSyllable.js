/**
 * Checks if the given value is a Hangul syllable block.
 *
 * @example
 * isSyllable("한") // => true
 * isSyllable("ㅎ") // => false
 *
 * @param {unknown} value The value to check
 * @returns {boolean}
 */
export default function isSyllable(value) {
	if (typeof value !== "string" || value.length !== 1) return false

	const charCode = value.charCodeAt(0)

	return 0xac00 <= charCode && charCode <= 0xd7a3
}
