import test from "node:test"
import assert from "node:assert"
import toLenis from "../src/lib/to/toLenis.js"

test(`toLenis(123) | non-string throws TypeError`, () => {
	assert.throws(() => toLenis(123), TypeError)
})

test(`toLenis("까카") | converts fortis/aspirated initials to index 0 (ㄱ)`, () => {
	assert.deepStrictEqual(toLenis("까카"), "가가")
})

test(`toLenis("한쿸") | converts aspirated initial and final to lenis`, () => {
	assert.deepStrictEqual(toLenis("한쿸"), "한국")
})

test(`toLenis("갔다같갚갖") | converts final fortis/aspirated consonants to lenis`, () => {
	assert.deepStrictEqual(toLenis("갔다같갚갖"), "갓다갇갑갖")
})
