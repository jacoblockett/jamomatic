import test from "node:test"
import assert from "node:assert"
import toDouble from "../src/lib/to/toDouble.js"

test(`toDouble(123) | non-string throws TypeError`, () => {
	assert.throws(() => toDouble(123), TypeError)
})

test(`toDouble("가다바사자") | converts single initials to double`, () => {
	assert.deepStrictEqual(toDouble("가다바사자"), "까따빠싸짜")
})

test(`toDouble("각갓") | converts doubleable finals`, () => {
	assert.deepStrictEqual(toDouble("각갓"), "깎깠")
})
