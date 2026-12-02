import { toFortisMap } from "../../utils/chars.js"
import hash from "../../utils/hash.js"

const toFortisHash = hash(toFortisMap, { conversionMap: true })
// prettier-ignore
const toInitialFortis = new Int8Array([
	1, 1, 2, 4, 4, 5, 6, 8, 8, 10, 10, 11, 13, 13, 13, 1, 4, 8, 18
])
// prettier-ignore
const toFinalFortis = new Int8Array([
	0, 2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 20, 21, 22, 23, 2, 25, 26, 27
])

/**
 * Converts all consonants into their fortis (tensed) form.
 *
 * @example
 * toFortis("ㄱ") // "ㄲ"
 * toFortis("ㄲ") // "ㄲ"
 * toFortis("한국") // "한꾺"
 *
 * @param {string} str The string to convert all consonants to fortis (tensed)
 * @returns {string}
 */
export default function toFortis(str) {
	if (typeof str !== "string") throw new TypeError("Expected str to be a string")

	let result = ""

	for (let i = 0; i < str.length; i++) {
		const charCode = str.charCodeAt(i)

		if (0xac00 <= charCode && charCode <= 0xd7a3) {
			const base = charCode - 0xac00
			const initialIndex = (base / 588) | 0
			const finalIndex = base % 28
			const newInitialIndex = toInitialFortis[initialIndex]
			const newFinalIndex = toFinalFortis[finalIndex]

			if (newInitialIndex !== initialIndex || newFinalIndex !== finalIndex) {
				const medialIndex = ((base % 588) / 28) | 0
				result += String.fromCharCode(newInitialIndex * 588 + medialIndex * 28 + newFinalIndex + 0xac00)
			} else {
				result += str[i]
			}
		} else {
			const ch = str[i]
			result += toFortisHash[ch] ?? ch
		}
	}

	return result
}
