import jamomatic from "../src/index.js"

const {
	split,
	join,
	startsWith,
	endsWith,
	getInitial,
	getMedial,
	getFinal,
	isHangul,
	isSyllable,
	isConsonant,
	isConsonantCluster,
	isVowel,
	isAspirated,
	toIotized,
	toAspirated,
	toFortis,
	toLenis,
	toDouble,
	toSingle,
	toCompatibility
} = jamomatic

// Sink to prevent V8 dead-code elimination
let sink = 0

function consume(val) {
	if (typeof val === "string") sink ^= val.length
	else if (typeof val === "boolean") sink ^= val ? 1 : 0
	else if (Array.isArray(val)) sink ^= val.length
}

/**
 * Runs a calibrated microbenchmark with JIT warmup and multi-sample median/mean stats.
 */
function bench(name, fn, { warmupMs = 30, sampleMs = 40, samples = 7 } = {}) {
	// 1. Warmup JIT
	const warmupEnd = process.hrtime.bigint() + BigInt(warmupMs) * 1_000_000n
	while (process.hrtime.bigint() < warmupEnd) {
		consume(fn())
	}

	// 2. Calibrate batch size so each sample runs for ~sampleMs
	let batch = 1
	const targetNs = BigInt(sampleMs) * 1_000_000n
	while (true) {
		const start = process.hrtime.bigint()
		for (let i = 0; i < batch; i++) {
			consume(fn())
		}
		const elapsed = process.hrtime.bigint() - start
		if (elapsed >= targetNs / 4n || batch >= 2_000_000) {
			if (elapsed > 0n) {
				batch = Math.max(1, Number((BigInt(batch) * targetNs) / elapsed))
			}
			break
		}
		batch *= 2
	}

	// 3. Collect timed samples
	const nsPerOpSamples = []
	for (let s = 0; s < samples; s++) {
		const start = process.hrtime.bigint()
		for (let i = 0; i < batch; i++) {
			consume(fn())
		}
		const elapsed = Number(process.hrtime.bigint() - start)
		nsPerOpSamples.push(elapsed / batch)
	}

	nsPerOpSamples.sort((a, b) => a - b)
	const medianNs = nsPerOpSamples[Math.floor(nsPerOpSamples.length / 2)]
	const meanNs = nsPerOpSamples.reduce((a, b) => a + b, 0) / nsPerOpSamples.length
	const opsPerSec = 1e9 / medianNs

	return { name, batch, medianNs, meanNs, opsPerSec }
}

function formatNs(ns) {
	if (ns >= 1_000_000) return `${(ns / 1_000_000).toFixed(2)} ms`
	if (ns >= 1_000) return `${(ns / 1_000).toFixed(2)} µs`
	return `${ns.toFixed(1)} ns`
}

function formatOps(ops) {
	if (ops >= 1_000_000) return `${(ops / 1_000_000).toFixed(2)}M ops/s`
	if (ops >= 1_000) return `${(ops / 1_000).toFixed(1)}K ops/s`
	return `${ops.toFixed(0)} ops/s`
}

// Test payloads
const shortSyllables = "했다"
const mediumSyllables = "한글은아름다운문자입니다".repeat(10) // 120 chars
const longSyllables = "한글은아름다운문자입니다".repeat(80) // 960 chars

const shortJamo = "ㅎㅏㄴㄱㅡㄹ"
const mediumJamo = "ㅎㅏㄴㄱㅡㄹ".repeat(50) // 300 jamo -> 100 syllables
const longJamo = "ㅎㅏㄴㄱㅡㄹ".repeat(200) // 1200 jamo -> 400 syllables

const longStartsWith = "늙다" + "한글".repeat(500)
const longEndsWith = "한글".repeat(500) + "늙다"

const toMedium = "한국의전통문화와언어".repeat(20) // 200 chars

const suites = [
	// split
	["split (short, 2 chars)", () => split(shortSyllables)],
	["split (short, decouple)", () => split(shortSyllables, { decouple: true })],
	["split (short, group)", () => split(shortSyllables, { group: true })],
	["split (medium, 120 chars)", () => split(mediumSyllables)],
	["split (long, 960 chars)", () => split(longSyllables)],

	// join
	["join (short, 6 jamo)", () => join(shortJamo)],
	["join (short, noPreprocess)", () => join("ㄱㅓㄷ다", { noPreprocess: true })],
	["join (medium, 300 jamo)", () => join(mediumJamo)],
	["join (long, 1200 jamo)", () => join(longJamo)],

	// startsWith / endsWith
	["startsWith (short)", () => startsWith("늙다", "늘")],
	["startsWith (long, 1002 chars)", () => startsWith(longStartsWith, "늘")],
	["endsWith (short)", () => endsWith("늙다", "ㄱ다")],
	["endsWith (long, 1002 chars)", () => endsWith(longEndsWith, "ㄱ다")],

	// get*
	["getInitial (normal)", () => getInitial("한")],
	["getFinal (decouple)", () => getFinal("밝", { decouple: true })],

	// is*
	["isHangul (medium, non-strict)", () => isHangul(mediumSyllables)],
	["isHangul (medium, strict)", () => isHangul(mediumSyllables, { strict: true })],
	["isSyllable", () => isSyllable("한")],
	["isConsonant", () => isConsonant("ㄱ")],
	["isConsonantCluster", () => isConsonantCluster("ㄳ")],
	["isVowel", () => isVowel("ㅏ")],
	["isAspirated", () => isAspirated("ㅋ")],

	// to*
	["toIotized (medium, 200 chars)", () => toIotized(toMedium)],
	["toAspirated (medium, 200 chars)", () => toAspirated(toMedium)],
	["toFortis (medium, 200 chars)", () => toFortis(toMedium)],
	["toLenis (medium, 200 chars)", () => toLenis(toMedium)],
	["toDouble (medium, 200 chars)", () => toDouble(toMedium)],
	["toSingle (medium, 200 chars)", () => toSingle(toMedium)],
	["toCompatibility (short)", () => toCompatibility("한글")]
]

console.log(`${"Benchmark".padEnd(36)} | ${"Median".padStart(10)} | ${"Mean".padStart(10)} | ${"Throughput".padStart(14)}`)
console.log("-".repeat(79))

for (const [name, fn] of suites) {
	const r = bench(name, fn)
	console.log(
		`${r.name.padEnd(36)} | ${formatNs(r.medianNs).padStart(10)} | ${formatNs(r.meanNs).padStart(10)} | ${formatOps(r.opsPerSec).padStart(14)}`
	)
}

if (sink === 0xdeadbeef) console.log(sink)
