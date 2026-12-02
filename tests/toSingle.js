import test from "node:test"
import assert from "node:assert"
import toSingle from "../src/lib/to/toSingle.js"

test(`toSingle(123) | non-string throws TypeError`, () => {
	assert.throws(() => toSingle(123), TypeError)
})

test(`toSingle("ㄲ") | converts loose double consonants to single`, () => {
	assert.deepStrictEqual(toSingle("ㄲ"), "ㄱ")
	assert.deepStrictEqual(toSingle("ㄱ"), "ㄱ")
})

test(`toSingle("까") | converts initial double consonant to index 0 (ㄱ)`, () => {
	assert.deepStrictEqual(toSingle("까"), "가")
	assert.deepStrictEqual(toSingle("가"), "가")
})

test(`toSingle("따빠싸짜") | converts all initial double consonants`, () => {
	assert.deepStrictEqual(toSingle("따빠싸짜"), "다바사자")
})

test(`toSingle("갔갂") | converts final double consonants`, () => {
	assert.deepStrictEqual(toSingle("갔갂"), "갓각")
})
