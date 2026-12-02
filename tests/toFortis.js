import test from "node:test"
import assert from "node:assert"
import toFortis from "../src/lib/to/toFortis.js"

test(`toFortis(123) | non-string throws TypeError`, () => {
	assert.throws(() => toFortis(123), TypeError)
})

test(`toFortis("사싸") | maps s -> ss and preserves ss`, () => {
	assert.deepStrictEqual(toFortis("사싸"), "싸싸")
})

test(`toFortis("낫났") | maps final s -> ss and preserves final ss`, () => {
	assert.deepStrictEqual(toFortis("낫났"), "났났")
})

test(`toFortis("같갚갗") | does not turn non-fortisable finals into lenis`, () => {
	assert.deepStrictEqual(toFortis("같갚갗"), "깥깦깣")
})

test(`toFortis("한국") | converts lenis consonants to fortis`, () => {
	assert.deepStrictEqual(toFortis("한국"), "한꾺")
})
