import { toAspiratedMap } from "../../utils/chars.js"
import hash from "../../utils/hash.js"

const toAspiratedHash = hash(toAspiratedMap, { conversionMap: true })
// prettier-ignore
const toInitialAspirated = new Int8Array([
	15, 15, 2, 16, 16, 5, 6, 17, 17, 9, 10, 11, 14, 14, 14, 15, 16, 17, 18
])
// prettier-ignore
const toFinalAspirated = new Int8Array([
	0, 24, 24, 3, 4, 5, 6, 25, 8, 9, 10, 11, 12, 13, 14, 15, 16, 26, 18, 19, 20, 21, 23, 23, 24, 25, 26, 27
])

/**
 * Converts all consonants into their aspirated form.
 *
 * @example
 * toAspirated("ㄱ") // "ㅋ"
 * toAspirated("ㄲ") // "ㅋ"
 * toAspirated("한국") // "한쿸"
 *
 * @param {string} str The string to convert all consonants to aspirated
 * @returns {string}
 */
export default function toAspirated(str) {
	if (typeof str !== "string") throw new TypeError("Expected str to be a string")

	let result = ""

	for (let i = 0; i < str.length; i++) {
		const charCode = str.charCodeAt(i)

		if (0xac00 <= charCode && charCode <= 0xd7a3) {
			const base = charCode - 0xac00
			const initialIndex = (base / 588) | 0
			const finalIndex = base % 28
			const newInitialIndex = toInitialAspirated[initialIndex]
			const newFinalIndex = toFinalAspirated[finalIndex]

			if (newInitialIndex !== initialIndex || newFinalIndex !== finalIndex) {
				const medialIndex = ((base % 588) / 28) | 0
				result += String.fromCharCode(newInitialIndex * 588 + medialIndex * 28 + newFinalIndex + 0xac00)
			} else {
				result += str[i]
			}
		} else {
			const ch = str[i]
			result += toAspiratedHash[ch] ?? ch
		}
	}

	return result
}
