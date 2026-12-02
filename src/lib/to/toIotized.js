import { toIotizedMap } from "../../utils/chars.js"
import hash from "../../utils/hash.js"

const toIotizedHash = hash(toIotizedMap, { conversionMap: true })
// prettier-ignore
const toMedialIotized = new Int8Array([
	2, 3, 2, 3, 6, 7, 6, 7, 12, 9, 10, 11, 12, 17, 14, 15, 16, 17, 18, 19, 20
])

/**
 * Converts all vowels that can be iotized within the given string.
 *
 * @example
 * toIotized("ㅏ") // "ㅑ"
 * toIotized("한국") // "햔귝"
 *
 * @param {string} str The string to convert all iotizable vowels
 * @returns {string}
 */
export default function toIotized(str) {
	if (typeof str !== "string") throw new TypeError("Expected str to be a string")

	let result = ""

	for (let i = 0; i < str.length; i++) {
		const charCode = str.charCodeAt(i)

		if (0xac00 <= charCode && charCode <= 0xd7a3) {
			const base = charCode - 0xac00
			const medialIndex = ((base % 588) / 28) | 0
			const newMedialIndex = toMedialIotized[medialIndex]

			if (newMedialIndex !== medialIndex) {
				result += String.fromCharCode(charCode + (newMedialIndex - medialIndex) * 28)
			} else {
				result += str[i]
			}
		} else {
			const ch = str[i]
			result += toIotizedHash[ch] ?? ch
		}
	}

	return result
}
