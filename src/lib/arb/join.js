import { initialCompatLetters, finalCompatLetters } from "../../utils/chars.js"

// Lookup tables indexed by compatibility Jamo offset (code - 0x3131, 0..50)
// 0..29: consonants (ㄱ..ㅎ), 30..50: vowels (ㅏ..ㅣ)
const compatToInitIdx = new Int8Array(51).fill(-1)
const compatToMedIdx = new Int8Array(51).fill(-1)
const compatToFinIdx = new Int8Array(51).fill(0)

const initToCompatOffset = new Int8Array(19)
for (let i = 0; i < 19; i++) {
	const offset = initialCompatLetters[i].charCodeAt(0) - 0x3131
	initToCompatOffset[i] = offset
	compatToInitIdx[offset] = i
}

for (let i = 0; i < 21; i++) {
	compatToMedIdx[30 + i] = i
}

const finToCompatOffset = new Int8Array(28)
for (let i = 1; i < 28; i++) {
	const offset = finalCompatLetters[i].charCodeAt(0) - 0x3131
	finToCompatOffset[i] = offset
	compatToFinIdx[offset] = i
}

// Initial consonant doubling (same initial + same initial -> fortis initial)
// ㄱ(0)->ㄲ(1), ㄷ(3)->ㄸ(4), ㅂ(7)->ㅃ(8), ㅅ(9)->ㅆ(10), ㅈ(12)->ㅉ(13)
// prettier-ignore
const doubleInit = new Int8Array([
	1, -1, -1, 4, -1, -1, -1, 8, -1, 10, -1, -1, 13, -1, -1, -1, -1, -1, -1
])

// When a vowel follows a final consonant (index 1..27), carry its trailing consonant to the next syllable's initial
// prettier-ignore
const finCarryRem = new Int8Array([
	0,
	0, 0, 1, 0, 4, 4, 0, 0,
	8, 8, 8, 8, 8, 8, 8, 0, 0,
	17, 0, 0, 0, 0, 0, 0, 0, 0, 0
])
// prettier-ignore
const finCarryInit = new Int8Array([
	-1,
	0, 1, 9, 2, 12, 18, 3, 5,
	0, 6, 7, 9, 16, 17, 18, 6, 7,
	9, 9, 10, 11, 12, 14, 15, 16, 17, 18
])

function combineMedial(med, next) {
	if (med === 8) {
		if (next === 0) return 9 // ㅗ + ㅏ -> ㅘ
		if (next === 1) return 10 // ㅗ + ㅐ -> ㅙ
		if (next === 20) return 11 // ㅗ + ㅣ -> ㅚ
	} else if (med === 13) {
		if (next === 4) return 14 // ㅜ + ㅓ -> ㅝ
		if (next === 5) return 15 // ㅜ + ㅔ -> ㅞ
		if (next === 20) return 16 // ㅜ + ㅣ -> ㅟ
	} else if (med === 18 && next === 20) {
		return 19 // ㅡ + ㅣ -> ㅢ
	}
	return -1
}

function combineFinal(fin, next) {
	if (fin === 1) {
		if (next === 1) return 2 // ㄱ + ㄱ -> ㄲ
		if (next === 19) return 3 // ㄱ + ㅅ -> ㄳ
	} else if (fin === 4) {
		if (next === 22) return 5 // ㄴ + ㅈ -> ㄵ
		if (next === 27) return 6 // ㄴ + ㅎ -> ㄶ
	} else if (fin === 8) {
		if (next === 1) return 9 // ㄹ + ㄱ -> ㄺ
		if (next === 16) return 10 // ㄹ + ㅁ -> ㄻ
		if (next === 17) return 11 // ㄹ + ㅂ -> ㄼ
		if (next === 19) return 12 // ㄹ + ㅅ -> ㄽ
		if (next === 25) return 13 // ㄹ + ㅌ -> ㄾ
		if (next === 26) return 14 // ㄹ + ㅍ -> ㄿ
		if (next === 27) return 15 // ㄹ + ㅎ -> ㅀ
	} else if (fin === 17 && next === 19) {
		return 18 // ㅂ + ㅅ -> ㅄ
	} else if (fin === 19 && next === 19) {
		return 20 // ㅅ + ㅅ -> ㅆ
	}
	return 0
}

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
export default function join(str, options) {
	if (typeof str !== "string") throw new TypeError(`Expected str to be a string`)

	const noPreprocess =
		options && options.constructor === Object && typeof options.noPreprocess === "boolean"
			? options.noPreprocess
			: false

	let result = ""
	let init = -1
	let med = -1
	let fin = 0

	function flush() {
		if (med >= 0) {
			result += String.fromCharCode(init * 588 + med * 28 + fin + 0xac00)
			init = -1
			med = -1
			fin = 0
		} else if (init >= 0) {
			result += initialCompatLetters[init]
			init = -1
		}
	}

	function feedCompat(offset) {
		const m = compatToMedIdx[offset]

		if (m >= 0) {
			if (fin > 0) {
				const nextInit = finCarryInit[fin]
				fin = finCarryRem[fin]
				flush()
				init = nextInit
				med = m
			} else if (med >= 0) {
				const combined = combineMedial(med, m)
				if (combined >= 0) {
					med = combined
				} else {
					flush()
					result += String.fromCharCode(0x314f + m)
				}
			} else if (init >= 0) {
				med = m
			} else {
				result += String.fromCharCode(0x314f + m)
			}
			return
		}

		if (fin > 0) {
			const f = compatToFinIdx[offset]
			const combined = f > 0 ? combineFinal(fin, f) : 0
			if (combined > 0) {
				fin = combined
			} else {
				flush()
				const ini = compatToInitIdx[offset]
				if (ini >= 0) {
					init = ini
				} else {
					result += String.fromCharCode(0x3131 + offset)
				}
			}
		} else if (med >= 0) {
			const f = compatToFinIdx[offset]
			if (f > 0) {
				fin = f
			} else {
				flush()
				const ini = compatToInitIdx[offset]
				if (ini >= 0) {
					init = ini
				} else {
					result += String.fromCharCode(0x3131 + offset)
				}
			}
		} else if (init >= 0) {
			const ini = compatToInitIdx[offset]
			const combined = ini === init ? doubleInit[init] : -1
			if (combined >= 0) {
				init = combined
			} else {
				flush()
				if (ini >= 0) {
					init = ini
				} else {
					result += String.fromCharCode(0x3131 + offset)
				}
			}
		} else {
			const ini = compatToInitIdx[offset]
			if (ini >= 0) {
				init = ini
			} else {
				result += String.fromCharCode(0x3131 + offset)
			}
		}
	}

	const len = str.length
	for (let i = 0; i < len; i++) {
		const code = str.charCodeAt(i)

		if (0x3131 <= code && code <= 0x3163) {
			feedCompat(code - 0x3131)
		} else if (0xac00 <= code && code <= 0xd7a3) {
			if (noPreprocess) {
				flush()
				result += str[i]
			} else {
				const base = code - 0xac00
				feedCompat(initToCompatOffset[(base / 588) | 0])
				feedCompat(30 + (((base % 588) / 28) | 0))
				const f = base % 28
				if (f > 0) feedCompat(finToCompatOffset[f])
			}
		} else if (0x1100 <= code && code <= 0x1112) {
			feedCompat(initToCompatOffset[code - 0x1100])
		} else if (0x1161 <= code && code <= 0x1175) {
			feedCompat(30 + (code - 0x1161))
		} else if (0x11a8 <= code && code <= 0x11c2) {
			feedCompat(finToCompatOffset[code - 0x11a8 + 1])
		} else {
			flush()
			if (0xd800 <= code && code <= 0xdbff && i + 1 < len) {
				result += str.slice(i, i + 2)
				i++
			} else {
				result += str[i]
			}
		}
	}

	flush()

	return result
}
