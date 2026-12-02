import test from "node:test"
import assert from "node:assert"
import toAspirated from "../src/lib/to/toAspirated.js"

test(`toAspirated(123) | non-string throws TypeError`, () => {
	assert.throws(() => toAspirated(123), TypeError)
})

test(`toAspirated("한국") | converts consonants to aspirated`, () => {
	assert.deepStrictEqual(toAspirated("한국"), "한쿸")
})

test(`toAspirated("사갓") | does not map s to fortis ss`, () => {
	assert.deepStrictEqual(toAspirated("사낫"), "사낫")
	assert.deepStrictEqual(toAspirated("ㅅ"), "ㅅ")
})
