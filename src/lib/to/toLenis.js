import { toLenisMap } from "../../utils/chars.js"
import hash from "../../utils/hash.js"

const toLenisHash = hash(toLenisMap, { conversionMap: true })
// prettier-ignore
const toInitialLenis = new Int8Array([
	0, 0, 2, 3, 3, 5, 6, 7, 7, 9, 9, 11, 12, 12, 12, 0, 3, 7, 18
])
// prettier-ignore
const toFinalLenis = new Int8Array([
	0, 1, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 19, 21, 22, 22, 1, 7, 17, 27
])

/**
 * Converts all consonants into their lenis (soft) form.
 *
 * @example
 * toLenis("ㄲ") // "ㄱ"
 * toLenis("ㅋ") // "ㄱ"
 * toLenis("한쿸") // "한국"
 *
 * @param {string} str The string to convert all consonants to lenis (soft)
 * @returns {string}
 */
export default function toLenis(str) {
	if (typeof str !== "string") throw new TypeError("Expected str to be a string")

	let result = ""

	for (let i = 0; i < str.length; i++) {
		const charCode = str.charCodeAt(i)

		if (0xac00 <= charCode && charCode <= 0xd7a3) {
			const base = charCode - 0xac00
			const initialIndex = (base / 588) | 0
			const finalIndex = base % 28
			const newInitialIndex = toInitialLenis[initialIndex]
			const newFinalIndex = toFinalLenis[finalIndex]

			if (newInitialIndex !== initialIndex || newFinalIndex !== finalIndex) {
				const medialIndex = ((base % 588) / 28) | 0
				result += String.fromCharCode(newInitialIndex * 588 + medialIndex * 28 + newFinalIndex + 0xac00)
			} else {
				result += str[i]
			}
		} else {
			const ch = str[i]
			result += toLenisHash[ch] ?? ch
		}
	}

	return result
}
