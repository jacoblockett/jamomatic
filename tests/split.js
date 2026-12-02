import test from "node:test"
import assert from "node:assert"
import split from "../src/lib/arb/split.js"

test(`split(123) | input string is not a string`, () => {
	assert.throws(() => split(123), TypeError)
})

test(`split("") | empty string`, () => {
	assert.deepStrictEqual(split(""), [])
})

test(`split("하다") | splits simple hangul blocks`, () => {
	assert.deepStrictEqual(split("하다"), ["ㅎ", "ㅏ", "ㄷ", "ㅏ"])
})

test(`split("했다") | splits hangul blocks with batchim`, () => {
	assert.deepStrictEqual(split("했다"), ["ㅎ", "ㅐ", "ㅆ", "ㄷ", "ㅏ"])
})

test(`split("a하b다c") | splits hangul blocks mixed with non-hangul`, () => {
	assert.deepStrictEqual(split("a하b다c"), ["a", "ㅎ", "ㅏ", "b", "ㄷ", "ㅏ", "c"])
})

test(`split("했다", { decouple: true }) | splits hangul blocks with batchim, decoupling composite letters`, () => {
	assert.deepStrictEqual(split("했다", { decouple: true }), ["ㅎ", "ㅐ", "ㅅ", "ㅅ", "ㄷ", "ㅏ"])
})

test(`split("했다", { compatibility: false }) | splits hangul blocks with batchim, not converting to compatibility letters`, () => {
	assert.deepStrictEqual(split("했다", { compatibility: false }), ["ᄒ", "ᅢ", "ᆻ", "ᄃ", "ᅡ"])
})

test(`split("했다", { decouple: true, compatibility: false }) | splits hangul blocks with batchim, decoupling composite letters and not converting to compatibility letters`, () => {
	assert.deepStrictEqual(split("했다", { decouple: true, compatibility: false }), ["ᄒ", "ᅢ", "ᆺ", "ᆺ", "ᄃ", "ᅡ"])
})

test(`split("하다", { group: true }) | splits simple hangul blocks into their own grouped array`, () => {
	assert.deepStrictEqual(split("하다", { group: true }), [
		["ㅎ", "ㅏ"],
		["ㄷ", "ㅏ"]
	])
})

test(`split("각") | converts loose non-compatibility jamo to compatibility by default`, () => {
	assert.deepStrictEqual(split("각"), ["ㄱ", "ㅏ", "ㄱ"])
})

test(`split("ᆨᆩᆰ", { decouple: true }) | decouples loose non-compatibility final jamo accurately`, () => {
	assert.deepStrictEqual(split("ᆨᆩᆰ", { decouple: true }), ["ㄱ", "ㄱ", "ㄱ", "ㄹ", "ㄱ"])
})

test(`split("ᄁᆰ", { compatibility: false, decouple: true }) | decouples loose non-compatibility jamo when compatibility is false`, () => {
	assert.deepStrictEqual(split("ᄁᆰ", { compatibility: false, decouple: true }), ["ᄀ", "ᄀ", "ᆯ", "ᆨ"])
})

test(`split("ㄲㄳㅘ", { decouple: true }) | decouples loose compatibility composite letters`, () => {
	assert.deepStrictEqual(split("ㄲㄳㅘ", { decouple: true }), ["ㄱ", "ㄱ", "ㄱ", "ㅅ", "ㅗ", "ㅏ"])
})

test(`split("한", Object.freeze({ decouple: true })) | does not mutate options object`, () => {
	assert.deepStrictEqual(split("한", Object.freeze({ decouple: true })), ["ㅎ", "ㅏ", "ㄴ"])
})
