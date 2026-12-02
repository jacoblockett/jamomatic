const nonLetterRegex = /^\P{L}$/u

function isHangulCode(code) {
	return (
		(0xac00 <= code && code <= 0xd7a3) ||
		(0x3131 <= code && code <= 0x3163) ||
		(0x1100 <= code && code <= 0x1112) ||
		(0x1161 <= code && code <= 0x1175) ||
		(0x11a8 <= code && code <= 0x11c2)
	)
}

/**
 * Checks if the given value contains only Hangul characters. By default, symbols
 * and numbers are allowed to pass. Use the `options.strict` boolean to disallow
 * this behavior.
 *
 * @example
 * isHangul("안녕하세요!") // => true
 * isHangul("안녕하세요!", { strict: true }) // => false
 *
 * @param {unknown} value The value to check
 * @param {object} [options]
 * @param {boolean} [options.strict] Disallows symbols and numbers from being considered valid Hangul characters (default: `false`)
 * @returns {boolean}
 */
export default function isHangul(value, options) {
	if (typeof value !== "string" || value.length === 0) return false

	const strict = options && options.constructor === Object && typeof options.strict === "boolean" ? options.strict : false

	if (strict) {
		for (let i = 0; i < value.length; i++) {
			if (!isHangulCode(value.charCodeAt(i))) return false
		}

		return true
	}

	let hasHangul = false

	for (let i = 0; i < value.length; i++) {
		const code = value.charCodeAt(i)

		if (isHangulCode(code)) {
			hasHangul = true
			continue
		}

		// Fast path for ASCII: reject A-Z / a-z, allow digits/punctuation/whitespace
		if (code < 0x80) {
			if ((0x41 <= code && code <= 0x5a) || (0x61 <= code && code <= 0x7a)) return false
			continue
		}

		// Handle surrogate pairs for non-BMP characters (e.g. emoji)
		if (0xd800 <= code && code <= 0xdbff && i + 1 < value.length) {
			if (!nonLetterRegex.test(value.slice(i, i + 2))) return false
			i++
		} else if (!nonLetterRegex.test(value[i])) {
			return false
		}
	}

	return hasHangul
}
