import test from "node:test"
import assert from "node:assert"
import join from "../src/lib/arb/join.js"

test(`join(123) | input string is not a string`, () => {
	assert.throws(() => join(123), TypeError)
})

test(`join("") | empty input string`, () => {
	assert.deepStrictEqual(join(""), "")
})

test(`join(" ") | whitespace only input string`, () => {
	assert.deepStrictEqual(join(" "), " ")
})

test(`join("ㅎㅏㄴ") | join with loose letters`, () => {
	assert.deepStrictEqual(join("ㅎㅏㄴ"), "한")
})

test(`join("ㄱ가") | join with loose letters and blocks mixed together`, () => {
	assert.deepStrictEqual(join("ㄱ가"), "까")
})

test(`join("ㄱ가", { noPreprocess: true }) | join with no preprocessing beforehand`, () => {
	assert.deepStrictEqual(join("ㄱ가", { noPreprocess: true }), "ㄱ가")
})

test(`join("ㄱㅓㄷ다", { noPreprocess: true }) | join with no preprocessing beforehand, `, () => {
	assert.deepStrictEqual(join("ㄱㅓㄷ다", { noPreprocess: true }), "걷다")
})

test(`join("ㅅㅅㅏ") | join with loose double letters`, () => {
	assert.deepStrictEqual(join("ㅅㅅㅏ"), "싸")
})

test(`join("ㅎㅏㄴㄱㅏ") | join with loose letters into multiple blocks`, () => {
	assert.deepStrictEqual(join("ㅎㅏㄴㄱㅏ"), "한가")
})

test(`join("aㅎㅏㄴ!") | join with non-hangul characters`, () => {
	assert.deepStrictEqual(join("aㅎㅏㄴ!"), "a한!")
})

test(`join("aㅎㅏ@ㄴ!") | join with non-hangul characters in mixed positions`, () => {
	assert.deepStrictEqual(join("aㅎㅏ@ㄴ!"), "a하@ㄴ!")
})

test(`join("ㅎㅏㄴㅏ") | carries final consonant before "ㅏ" (index 0)`, () => {
	assert.deepStrictEqual(join("ㅎㅏㄴㅏ"), "하나")
})

test(`join("ㅇㅣㄹㄱㅓ") | splits composite final consonant before a vowel`, () => {
	assert.deepStrictEqual(join("ㅇㅣㄹㄱㅓ"), "일거")
})

test(`join("ㄱㅅㅏ") | does not form final-only cluster in initial position`, () => {
	assert.deepStrictEqual(join("ㄱㅅㅏ"), "ㄱ사")
})

test(`join("갇ㄷ갑ㅂ갖ㅈ") | does not form invalid double final consonants`, () => {
	assert.deepStrictEqual(join("갇ㄷ"), "갇ㄷ")
	assert.deepStrictEqual(join("갑ㅂ"), "갑ㅂ")
	assert.deepStrictEqual(join("갖ㅈ"), "갖ㅈ")
})

test(`join("한!ㅏ") | handles punctuation and invalid sequences without RangeError`, () => {
	assert.deepStrictEqual(join("한!ㅏ"), "한!ㅏ")
	assert.deepStrictEqual(join("한ㄳㅏ"), "한ㄳㅏ")
	assert.deepStrictEqual(join("한ㅏㅏ"), "하나ㅏ")
})

test(`join("ㅎㅏㄴ", Object.freeze({})) | does not mutate options object`, () => {
	assert.deepStrictEqual(join("ㅎㅏㄴ", Object.freeze({})), "한")
})
