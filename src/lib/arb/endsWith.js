import split from "./split.js"

/**
 * Checks if the given search string exists at the end of the given operation string.
 *
 * @example
 * endsWith("한글", "글") // true
 * endsWith("한글", "ㅡㄹ") // true
 * endsWith("한글", "한") // false
 * endsWith("늙다", "ㄱ다") // true
 * endsWith("늙다", "ㄱ다", { decouple: false }) // false
 *
 * @param {string} str The string to operate on
 * @param {string} searchStr The string to be searched for in the end of the operation string
 * @param {object} [options]
 * @param {boolean} [options.decouple] Decouples the composite letters before performing the search (default: `true`)
 * @returns {boolean}
 */
export default function endsWith(str, searchStr, options) {
	if (typeof str !== "string") throw new TypeError("Expected str to be a string")
	if (typeof searchStr !== "string") throw new TypeError("Expected searchStr to be a string")

	if (!str.length || !searchStr.length) return false

	const decouple = options && options.constructor === Object && typeof options.decouple === "boolean" ? options.decouple : true

	const splitSearch = split(searchStr, { decouple })
	const targetLen = splitSearch.length

	let start = Math.max(0, str.length - targetLen * 2)
	if (start > 0) {
		const firstCode = str.charCodeAt(start)
		if (0xdc00 <= firstCode && firstCode <= 0xdfff) start--
	}

	const splitStr = split(start === 0 ? str : str.slice(start), { decouple })

	if (splitStr.length < targetLen) return false

	const offset = splitStr.length - targetLen
	for (let i = 0; i < targetLen; i++) {
		if (splitStr[offset + i] !== splitSearch[i]) return false
	}

	return true
}
