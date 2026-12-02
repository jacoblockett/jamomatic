import test from "node:test"
import assert from "node:assert"
import isHangul from "../src/lib/is/isHangul.js"

test(`isHangul() | undefined input string`, () => {
	assert.deepStrictEqual(isHangul(), false)
})

test(`isHangul("") | empty input string`, () => {
	assert.deepStrictEqual(isHangul(""), false)
})

test(`isHangul("ㄱ") | single letter`, () => {
	assert.deepStrictEqual(isHangul("ㄱ"), true)
})

test(`isHangul("한") | syllable block`, () => {
	assert.deepStrictEqual(isHangul("한"), true)
})

test(`isHangul("한글") | multiple syllable blocks`, () => {
	assert.deepStrictEqual(isHangul("한글"), true)
})

test(`isHangul("1 한글!") | multiple syllable blocks with symbols/numbers`, () => {
	assert.deepStrictEqual(isHangul("1 한글!"), true)
})

test(`isHangul("1 한글!", { strict: true }) | multiple syllable blocks with symbols/numbers, strict mode on`, () => {
	assert.deepStrictEqual(isHangul("1 한글!", { strict: true }), false)
})

test(`isHangul("12345!") | symbols and numbers without any Hangul return false`, () => {
	assert.deepStrictEqual(isHangul("12345!"), false)
	assert.deepStrictEqual(isHangul("   "), false)
})

test(`isHangul("\\u3164") | Hangul filler is not considered Hangul`, () => {
	assert.deepStrictEqual(isHangul("\u3164"), false)
})

test(`isHangul("한글😀") | allows emoji in non-strict mode and rejects non-Hangul letters`, () => {
	assert.deepStrictEqual(isHangul("한글😀"), true)
	assert.deepStrictEqual(isHangul("한글中"), false)
})

test(`isHangul("한글", Object.freeze({})) | does not mutate options object`, () => {
	assert.deepStrictEqual(isHangul("한글", Object.freeze({})), true)
})
