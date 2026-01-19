import {
	initialLetters,
	medialLetters,
	finalLetters,
	toCompatMap,
	compatToInitialMap,
	compatToMedialMap,
	compatToFinalMap,
	compatToCompositeMap,
	compositeLetters,
	vowelLetters
} from "../../utils/chars.js"
import hash from "../../utils/hash.js"
import isHangul from "../is/isHangul.js"
import isSyllable from "../is/isSyllable.js"
import split from "./split.js"

const vowelHash = hash(vowelLetters)
const compositeHash = hash(compositeLetters)
const initialHash = hash(initialLetters)
const medialHash = hash(medialLetters)
const finalHash = hash(finalLetters)
const toCompatHash = hash(toCompatMap, { conversionMap: true })
const compatToInitialHash = hash(compatToInitialMap, { conversionMap: true })
const compatToMedialHash = hash(compatToMedialMap, { conversionMap: true })
const compatToFinalHash = hash(compatToFinalMap, { conversionMap: true })
const compatToCompositeHash = hash(compatToCompositeMap, { conversionMap: true })

/**
 * Joins the given string in a way that would resemble dubeolsik (두벌식) typing. Converts all
 * non-compatibility letters to compatibility letters during this process.
 *
 * @note Enabling `options.noPreprocess` could drastically change the output. `join` will typically
 * attempt to deconstruct everything in the string to start fresh, then join all letters together.
 * With `options.noPreprocess` set to `true`, `join` will skip this step and join everything in
 * place. See the examples for a practical application.
 *
 * @example
 * join("ㅎㅏㄴ") // => 한
 * join("ㄱ가") // => 까
 * join("ㄱ가", { noPreprocess: true }) // => ㄱ가
 *
 * @param {string} str The string to join
 * @param {object} [options]
 * @param {boolean} [options.noPreprocess] disable preprocessing the string before parsing
 * @returns {string}
 */
export default function join(str, options = {}) {
	if (typeof str !== "string") throw new TypeError(`Expected str to be a string`)

	if (!options || options.constructor !== Object) options = {}
	if (typeof options.noPreprocess !== "boolean") options.noPreprocess = false

	const characters = options.noPreprocess ? [...str.normalize()] : split(str)
	const result = []
	let block = []

	// TODO: figure out how to squeeze more performance out of this

	function pushBlock() {
		if (block.length > 1) {
			const [initial, medial, final] = block
			const initialIndex = initialHash[compatToInitialHash[initial]]
			const medialIndex = medialHash[compatToMedialHash[medial]]
			const finalIndex = finalHash[compatToFinalHash[final]] || 0
			const formedBlock = String.fromCodePoint(initialIndex * 588 + medialIndex * 28 + finalIndex + 0xac00)

			result.push(formedBlock)
			block = []
		} else if (block.length === 1) {
			result.push(block[0])
			block = []
		}
	}

	for (let i = 0; i < characters.length; i++) {
		const char = characters[i]
		const compatChar = toCompatHash[char] || char

		if (!isHangul(char)) {
			// If the current char isn't hangul, process the block, push the char
			// and reset
			pushBlock()
			result.push(char)
		} else if (options.noPreprocess && isSyllable(char)) {
			// If the current char is a syllable block (in noPreprocess mode),
			// process the block, push the char, and reset
			pushBlock()
			result.push(char)
		} else if (block.length === 3) {
			// If the block has three letters,
			// 1. check if a composite final letter can be made
			// 2. check if cur is a vowel and final block letter is valid initial letter
			// 3. check if cur is a vowel and final block composite letter's second letter is
			//    valid initial letter
			// 4. push the block and reset
			const compositeChar = compatToCompositeHash[`${block[2]}${compatChar}`]

			if (compositeChar) {
				block[2] = compositeChar
			} else if (vowelHash[compatChar] && compatToInitialHash[block[2]]) {
				const initial = block.pop()

				pushBlock()
				block.push(initial, compatChar)
			} else if (vowelHash[compatChar] && compatToInitialHash[compositeHash[block[2]]?.[1]]) {
				const [final, initial] = compositeHash[block.pop()]

				block.push(final)
				pushBlock()

				block.push(initial, compatChar)
			} else {
				pushBlock()
				block.push(compatChar)
			}
		} else if (block.length === 2) {
			// If the block has two letters,
			// 1. check if a composite vowel can be made
			// 2. check if a valid final letter can be pushed.
			// 3. check if the current char is a valid initial letter
			const composite = compatToCompositeHash[`${block[1]}${compatChar}`]

			if (composite) {
				block[1] = composite
			} else if (compatToFinalHash[compatChar]) {
				block.push(compatChar)
			} else {
				pushBlock()

				if (compatToInitialHash[compatChar]) {
					block.push(compatChar)
				} else {
					result.push(char) // should this push compatChar? needs testing.
				}
			}
		} else if (block.length === 1) {
			// If the block has one letter,
			// 1. check if a composite initial letter can be made
			// 2. check if a valid medial letter can be pushed
			// 3. check if the current char is a valid inital letter
			const composite = compatToCompositeHash[`${block[0]}${compatChar}`]

			if (composite) {
				block[0] = composite
			} else if (compatToMedialHash[compatChar]) {
				block.push(compatChar)
			} else {
				pushBlock()

				if (compatToInitialHash[compatChar]) {
					block.push(compatChar)
				} else {
					result.push(compatChar)
				}
			}
		} else {
			// If no letters yet, check if the current char is a valid initial letter
			if (compatToInitialHash[compatChar]) {
				block.push(compatChar)
			} else {
				result.push(compatChar)
			}
		}
	}

	pushBlock()

	return result.join("")
}
