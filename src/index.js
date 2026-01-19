import endsWith from "./lib/arb/endsWith.js"
import getFinal from "./lib/get/getFinal.js"
import getInitial from "./lib/get/getInitial.js"
import getMedial from "./lib/get/getMedial.js"
import isAspirated from "./lib/is/isAspirated.js"
import isCompatibility from "./lib/is/isCompatibility.js"
import isConsonant from "./lib/is/isConsonant.js"
import isConsonantCluster from "./lib/is/isConsonantCluster.js"
import isDiphthong from "./lib/is/isDiphthong.js"
import isDoubleConsonant from "./lib/is/isDoubleConsonant.js"
import isFinal from "./lib/is/isFinal.js"
import isFortis from "./lib/is/isFortis.js"
import isHangul from "./lib/is/isHangul.js"
import isInitial from "./lib/is/isInitial.js"
import isIotized from "./lib/is/isIotized.js"
import isLenis from "./lib/is/isLenis.js"
import isMedial from "./lib/is/isMedial.js"
import isNonCompatibility from "./lib/is/isNonCompatibility.js"
import isSyllable from "./lib/is/isSyllable.js"
import isVowel from "./lib/is/isVowel.js"
import join from "./lib/arb/join.js"
import split from "./lib/arb/split.js"
import startsWith from "./lib/arb/startsWith.js"
import toAspirated from "./lib/to/toAspirated.js"
import toCompatibility from "./lib/to/toCompatibility.js"
import toDouble from "./lib/to/toDouble.js"
import toFinal from "./lib/to/toFinal.js"
import toFortis from "./lib/to/toFortis.js"
import toInitial from "./lib/to/toInitial.js"
import toIotized from "./lib/to/toIotized.js"
import toLenis from "./lib/to/toLenis.js"
import toMedial from "./lib/to/toMedial.js"
import toSingle from "./lib/to/toSingle.js"

export default {
	/**
	 * Checks if the given search string exists at the end of the given operation string.
	 */
	endsWith,
	/**
	 * Extracts the final letter from the given Hangul syllable block.
	 */
	getFinal,
	/**
	 * Extracts the initial letter from the given Hangul syllable block.
	 */
	getInitial,
	/**
	 * Extracts the medial letter from the given Hangul syllable block.
	 */
	getMedial,
	/**
	 * Checks if the given value is an aspirated consonant.
	 */
	isAspirated,
	/**
	 * Checks if the given value is a compatibility letter.
	 */
	isCompatibility,
	/**
	 * Checks if the given value is a consonant cluster, a cluster of two consonants as one letter.
	 *
	 * @alias isConsonantCluster
	 */
	isCompositeConsonant: isConsonantCluster,
	/**
	 * Checks if the given value is a diphthong, a cluster of two vowels as one letter.
	 *
	 * @alias isDiphthong
	 */
	isCompositeVowel: isDiphthong,
	/**
	 * Checks if the given value is a consonant.
	 */
	isConsonant,
	/**
	 * Checks if the given value is a consonant cluster, a cluster of two consonants as one letter.
	 *
	 * @alias isCompositeConsonant
	 */
	isConsonantCluster,
	/**
	 * Checks if the given value is a diphthong, a cluster of two vowels as one letter.
	 *
	 * @alias isCompositeVowel
	 */
	isDiphthong,
	/**
	 * Checks if the given value is a double consonant, a cluster of two identical consonants as one letter.
	 */
	isDoubleConsonant,
	/**
	 * Checks if the given value is a non-compatibility, final consonant.
	 */
	isFinal,
	/**
	 * Checks if the given value is a fortis (tensed) consonant.
	 */
	isFortis,
	/**
	 * Checks if the given value is some sort of Hangul characters, either a loose
	 * letter or a syllable block. By default, symbols and numbers are allowed to pass.
	 * Use the `options.strict` boolean to disallow this behavior.
	 */
	isHangul,
	/**
	 * Checks if the given value is a non-compatibility, initial consonant.
	 */
	isInitial,
	/**
	 * Checks if the given value is an iotized vowel, one that begins with the /j/ phoneme.
	 */
	isIotized,
	/**
	 * Checks if the given value is a lenis (soft) consonant.
	 */
	isLenis,
	/**
	 * Checks if the given value is a non-compatibility, medial vowel.
	 */
	isMedial,
	/**
	 * Checks if the given value is a non-compatibility letter.
	 */
	isNonCompatibility,
	/**
	 * Checks if the given value is a Hangul syllable block.
	 */
	isSyllable,
	/**
	 * Checks if the given value is a vowel.
	 */
	isVowel,
	/**
	 * Joins the given string in a way that would resemble dubeolsik (두벌식) typing. Converts all
	 * non-compatibility letters to compatibility letters during this process.
	 */
	join,
	/**
	 * Splits the given string, deconstructing all of the hangul syllables into their constituent letters.
	 */
	split,
	/**
	 * Checks if the given search string exists at the beginning of the given operation string.
	 */
	startsWith,
	/**
	 * Converts all consonants into their aspirated form.
	 */
	toAspirated,
	/**
	 * Converts all letters into their compatibility form.
	 */
	toCompatibility,
	/**
	 * Converts all consonants into their double consonant form.
	 */
	toDouble,
	/**
	 * Converts all consonants into their final form.
	 */
	toFinal,
	/**
	 * Converts all consonants into their fortis (tensed) form.
	 */
	toFortis,
	/**
	 * Converts all consonants into their initial form.
	 */
	toInitial,
	/**
	 * Converts all vowels that can be iotized within the given string.
	 */
	toIotized,
	/**
	 * Converts all consonants into their lenis (soft) form.
	 */
	toLenis,
	/**
	 * Converts all vowels into their medial form.
	 */
	toMedial,
	/**
	 * Converts all consonants into their single consonant form.
	 */
	toSingle
}
