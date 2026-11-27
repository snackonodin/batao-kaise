package com.bataokaise.app.voice

/**
 * Speech script: Hinglish (Latin) to Devanagari, used only for what the Hindi voice reads aloud.
 *
 * The screen keeps showing Hinglish. A hi-IN voice reads Latin letters with English rules
 * ("Pehle dabbe mein" comes out wrong); given Devanagari it pronounces the words properly.
 * Words come from assets/speech/hi_lexicon.json; unknown words (mostly names) use simple rules.
 * Same behaviour as web-demo/src/engine/speech.ts, which shares the lexicon file.
 */
object HindiScript {
    @Volatile private var lexicon: Map<String, String> = emptyMap()

    /** Load the lexicon from the JSON text of hi_lexicon.json (flat {"word": "शब्द"} object). */
    fun load(json: String) {
        lexicon = Regex("\"((?:[^\"\\\\]|\\\\.)*)\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"").findAll(json)
            .associate { it.groupValues[1].lowercase() to it.groupValues[2] }
    }

    val size get() = lexicon.size

    private val cons = listOf(
        "chh" to "छ", "kh" to "ख", "gh" to "घ", "ch" to "च", "jh" to "झ", "th" to "थ", "dh" to "ध", "ph" to "फ", "bh" to "भ", "sh" to "श",
        "k" to "क", "g" to "ग", "j" to "ज", "t" to "त", "d" to "द", "n" to "न", "p" to "प", "b" to "ब", "m" to "म", "y" to "य", "r" to "र",
        "l" to "ल", "v" to "व", "w" to "व", "s" to "स", "h" to "ह", "f" to "फ़", "z" to "ज़", "q" to "क़", "x" to "क्स", "c" to "क"
    )
    private data class Vow(val latin: String, val letter: String, val matra: String)
    private val vows = listOf(
        Vow("aa", "आ", "ा"), Vow("ai", "ऐ", "ै"), Vow("au", "औ", "ौ"), Vow("ee", "ई", "ी"), Vow("oo", "ऊ", "ू"),
        Vow("a", "अ", ""), Vow("i", "इ", "ि"), Vow("u", "उ", "ु"), Vow("e", "ए", "े"), Vow("o", "ओ", "ो")
    )
    /** A word-final short a/i/u is written for a long one in Hinglish: kitna, bijli, bablu. */
    private val longFinal = mapOf("a" to ("आ" to "ा"), "i" to ("ई" to "ी"), "u" to ("ऊ" to "ू"))
    private val labials = setOf("प", "फ", "ब", "भ")
    private val noNasalAfterN = setOf("न", "ह", "य", "र", "ल", "व")
    private val letters = mapOf(
        'A' to "ए", 'B' to "बी", 'C' to "सी", 'D' to "डी", 'E' to "ई", 'F' to "एफ़", 'G' to "जी", 'H' to "एच", 'I' to "आई", 'J' to "जे",
        'K' to "के", 'L' to "एल", 'M' to "एम", 'N' to "एन", 'O' to "ओ", 'P' to "पी", 'Q' to "क्यू", 'R' to "आर", 'S' to "एस", 'T' to "टी",
        'U' to "यू", 'V' to "वी", 'W' to "डब्ल्यू", 'X' to "एक्स", 'Y' to "वाई", 'Z' to "ज़ेड"
    )
    private const val HALANT = "्"
    private const val ANUSVARA = "ं"

    private data class Tok(val c: String? = null, val v: Vow? = null)

    private fun tokens(w: String): List<Tok> {
        val out = mutableListOf<Tok>()
        var i = 0
        while (i < w.length) {
            val v = vows.firstOrNull { w.startsWith(it.latin, i) }
            if (v != null) { out.add(Tok(v = v)); i += v.latin.length; continue }
            val c = cons.firstOrNull { w.startsWith(it.first, i) }
            if (c != null) { out.add(Tok(c = c.second)); i += c.first.length; continue }
            i++
        }
        return out
    }

    /** Rule-based fallback for a lower-case Latin word the lexicon does not know (mostly names). */
    fun translitWord(w: String): String {
        val t = tokens(w)
        val out = StringBuilder()
        for (k in t.indices) {
            val cur = t[k]; val next = t.getOrNull(k + 1); val prev = t.getOrNull(k - 1)
            val v = cur.v
            if (v != null) {
                val long = if (k == t.size - 1 && t.size > 1) longFinal[v.latin] else null
                out.append(if (prev?.c != null) long?.second ?: v.matra else long?.first ?: v.letter)
                continue
            }
            val c = cur.c!!
            val nc = next?.c
            if (nc != null) {
                // n between a vowel and a consonant is a nasal (band, sandesh); m only before p/b (kumbh).
                val nasal = (c == "न" && nc !in noNasalAfterN) || (c == "म" && nc in labials)
                if (nasal && prev?.v != null) { out.append(ANUSVARA); continue }
                out.append(c).append(HALANT)
            } else out.append(c)
        }
        return out.toString()
    }

    private fun isAcronym(w: String) = w.length in 2..5 && w.all { it in 'A'..'Z' }

    private fun word(w: String): String =
        lexicon[w.lowercase()] ?: if (isAcronym(w)) w.map { letters.getValue(it) }.joinToString("") else translitWord(w.lowercase())

    /** The line exactly as the Hindi voice should read it. Devanagari input passes through unchanged. */
    fun toSpeech(line: String): String = line
        .replace(Regex("(\\d)-(?=\\d)"), "$1 ")
        .replace(Regex("(\\d),(?=\\d)"), "$1")
        .replace(Regex("₹\\s*(\\d+)"), "$1 रुपये")
        .replace("₹", "रुपये")
        .replace(Regex("(?i)\\baccount no\\.?"), "अकाउंट नंबर")
        .replace(Regex("[A-Za-z]+")) { word(it.value) }
        .replace(Regex("[‘’']"), "")
        .replace(Regex("\\s{2,}"), " ")
        .trim()

    /** Words of a line that only the fallback rules handled (tests keep the lexicon complete with this). */
    fun unknownWords(line: String): List<String> =
        Regex("[A-Za-z]+").findAll(line).map { it.value }.filter { lexicon[it.lowercase()] == null && !isAcronym(it) }.toList()
}
