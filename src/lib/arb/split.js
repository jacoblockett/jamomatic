import {
	initialLetters,
	medialLetters,
	finalLetters,
	initialSplitCompatLetters,
	medialSplitCompatLetters,
	finalSplitCompatLetters,
	initialCompatLetters,
	medialCompatLetters,
	finalCompatLetters,
	initialSplitLetters,
	medialSplitLetters,
	finalSplitLetters,
	compatToCompositeMap
} from "../../utils/chars.js"

const compatDecoupleMap = Object.create(null)
for (let i = 0; i < compatToCompositeMap.length; i++) {
	const [pair, composite] = compatToCompositeMap[i]
	compatDecoupleMap[composite] = [pair[0], pair[1]]
}

/**
 * Splits the given string, deconstructing all of the hangul syllables into their constituent letters.
 *
 * @example
 * split("하다") // => ["ㅎ", "ㅏ", "ㄷ", "ㅏ"]
 * split("했다") // => ["ㅎ", "ㅐ", "ㅆ", "ㄷ", "ㅏ"]
 * split("했다", { decouple: true, compatibility: false }) // => ["ᄒ", "ᅢ", "ᆺ", "ᆺ", "ᄃ", "ᅡ"]
 *
 * @param {string} str The string to split
 * @param {object} [options]
 * @param {boolean} [options.group] Groups each syllable/grapheme into its own array (default: `false`)
 * @param {boolean} [options.decouple] Decomposes composite letters into their constituent letters (default: `false`)
 * @param {boolean} [options.compatibility] Converts all letters from non-compatibility letters to compatibility letters (default: `true`)
 * @returns {string[]|string[][]}
 */
export default function split(str, options) {
	if (typeof str !== "string") throw new TypeError(`Expected str to be a string`)

	const hasOpts = options && options.constructor === Object
	const group = hasOpts && typeof options.group === "boolean" ? options.group : false
	const decouple = hasOpts && typeof options.decouple === "boolean" ? options.decouple : false
	const compatibility = hasOpts && typeof options.compatibility === "boolean" ? options.compatibility : true

	const initialTable = compatibility
		? decouple
			? initialSplitCompatLetters
			: initialCompatLetters
		: decouple
			? initialSplitLetters
			: initialLetters
	const medialTable = compatibility
		? decouple
			? medialSplitCompatLetters
			: medialCompatLetters
		: decouple
			? medialSplitLetters
			: medialLetters
	const finalTable = compatibility
		? decouple
			? finalSplitCompatLetters
			: finalCompatLetters
		: decouple
			? finalSplitLetters
			: finalLetters

	const result = []
	const len = str.length

	for (let i = 0; i < len; i++) {
		const charCode = str.charCodeAt(i)
		const target = group ? [] : result

		if (0xac00 <= charCode && charCode <= 0xd7a3) {
			const base = charCode - 0xac00
			const initial = initialTable[(base / 588) | 0]
			const medial = medialTable[((base % 588) / 28) | 0]
			const final = finalTable[base % 28]

			if (typeof initial === "string") {
				target.push(initial)
			} else {
				target.push(initial[0], initial[1])
			}

			if (typeof medial === "string") {
				target.push(medial)
			} else {
				target.push(medial[0], medial[1])
			}

			if (final) {
				if (typeof final === "string") {
					target.push(final)
				} else {
					target.push(final[0], final[1])
				}
			}
		} else if (0x1100 <= charCode && charCode <= 0x1112) {
			const val = initialTable[charCode - 0x1100]
			if (typeof val === "string") {
				target.push(val)
			} else {
				target.push(val[0], val[1])
			}
		} else if (0x1161 <= charCode && charCode <= 0x1175) {
			const val = medialTable[charCode - 0x1161]
			if (typeof val === "string") {
				target.push(val)
			} else {
				target.push(val[0], val[1])
			}
		} else if (0x11a8 <= charCode && charCode <= 0x11c2) {
			const val = finalTable[charCode - 0x11a8 + 1]
			if (typeof val === "string") {
				target.push(val)
			} else {
				target.push(val[0], val[1])
			}
		} else if (decouple && 0x3131 <= charCode && charCode <= 0x3163) {
			const ch = str[i]
			const pair = compatDecoupleMap[ch]
			if (pair) {
				target.push(pair[0], pair[1])
			} else {
				target.push(ch)
			}
		} else if (0xd800 <= charCode && charCode <= 0xdbff && i + 1 < len) {
			target.push(str.slice(i, i + 2))
			i++
		} else {
			target.push(str[i])
		}

		if (group) result.push(target)
	}

	return result
}
