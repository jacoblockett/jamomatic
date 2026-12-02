import { toDoubleConsonantMap } from "../../utils/chars.js"
import hash from "../../utils/hash.js"

const toDoubleConsonantHash = hash(toDoubleConsonantMap, { conversionMap: true })
// prettier-ignore
const toInitialDouble = new Int8Array([
	1, 1, 2, 4, 4, 5, 6, 8, 8, 10, 10, 11, 13, 13, 14, 15, 16, 17, 18
])
// prettier-ignore
const toFinalDouble = new Int8Array([
	0, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 20, 21, 22, 23, 24, 25, 26, 27
])

/**
 * Converts all consonants into their double consonant form.
 *
 * @example
 * toDouble("ㄱ") // "ㄲ"
 * toDouble("ㄲ") // "ㄲ"
 * toDouble("가") // "까"
 *
 * @param {string} str The string to convert all consonants to double consonant form
 * @returns {string}
 */
export default function toDouble(str) {
	if (typeof str !== "string") throw new TypeError("Expected str to be a string")

	let result = ""

	for (let i = 0; i < str.length; i++) {
		const charCode = str.charCodeAt(i)

		if (0xac00 <= charCode && charCode <= 0xd7a3) {
			const base = charCode - 0xac00
			const initialIndex = (base / 588) | 0
			const finalIndex = base % 28
			const newInitialIndex = toInitialDouble[initialIndex]
			const newFinalIndex = toFinalDouble[finalIndex]

			if (newInitialIndex !== initialIndex || newFinalIndex !== finalIndex) {
				const medialIndex = ((base % 588) / 28) | 0
				result += String.fromCharCode(newInitialIndex * 588 + medialIndex * 28 + newFinalIndex + 0xac00)
			} else {
				result += str[i]
			}
		} else {
			const ch = str[i]
			result += toDoubleConsonantHash[ch] ?? ch
		}
	}

	return result
}
