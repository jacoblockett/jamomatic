import { toSingleConsonantMap } from "../../utils/chars.js"
import hash from "../../utils/hash.js"

const toSingleConsonantHash = hash(toSingleConsonantMap, { conversionMap: true })
// prettier-ignore
const toInitialSingle = new Int8Array([
	0, 0, 2, 3, 3, 5, 6, 7, 7, 9, 9, 11, 12, 12, 14, 15, 16, 17, 18
])
// prettier-ignore
const toFinalSingle = new Int8Array([
	0, 1, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 19, 21, 22, 23, 24, 25, 26, 27
])

/**
 * Converts all consonants into their single consonant form.
 *
 * @example
 * toSingle("ㄱ") // "ㄱ"
 * toSingle("ㄲ") // "ㄱ"
 * toSingle("까") // "가"
 *
 * @param {string} str The string to convert all consonants to single consonant form
 * @returns {string}
 */
export default function toSingle(str) {
	if (typeof str !== "string") throw new TypeError("Expected str to be a string")

	let result = ""

	for (let i = 0; i < str.length; i++) {
		const charCode = str.charCodeAt(i)

		if (0xac00 <= charCode && charCode <= 0xd7a3) {
			const base = charCode - 0xac00
			const initialIndex = (base / 588) | 0
			const finalIndex = base % 28
			const newInitialIndex = toInitialSingle[initialIndex]
			const newFinalIndex = toFinalSingle[finalIndex]

			if (newInitialIndex !== initialIndex || newFinalIndex !== finalIndex) {
				const medialIndex = ((base % 588) / 28) | 0
				result += String.fromCharCode(newInitialIndex * 588 + medialIndex * 28 + newFinalIndex + 0xac00)
			} else {
				result += str[i]
			}
		} else {
			const ch = str[i]
			result += toSingleConsonantHash[ch] ?? ch
		}
	}

	return result
}
