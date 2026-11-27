package com.bataokaise.app

import com.bataokaise.app.voice.HindiScript
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.BeforeClass
import org.junit.Test
import java.io.File

class HindiScriptTest {
    companion object {
        private val root: File = generateSequence(File("").absoluteFile) { it.parentFile }.first { File(it, "settings.gradle.kts").exists() }

        @JvmStatic @BeforeClass fun load() {
            HindiScript.load(File(root, "app/src/main/assets/speech/hi_lexicon.json").readText())
        }
    }

    @Test fun lexiconSharedWithWebDemo() {
        assertEquals(
            File(root, "app/src/main/assets/speech/hi_lexicon.json").readText(),
            File(root, "web-demo/src/engine/hi_lexicon.json").readText()
        )
        assertTrue(HindiScript.size > 300)
    }

    @Test fun realLines() {
        val cases = listOf(
            "Pehle dabbe mein apna poora naam likhiye." to "पहले डब्बे में अपना पूरा नाम लिखिए.",
            "Upar daayein aapka account number hai: 4-5-1-2-7-7-8-8." to "ऊपर दाएँ आपका अकाउंट नंबर है: 4 5 1 2 7 7 8 8.",
            "Rakam ₹1,240 hai. Sahi ho to 'Pay' dabaiye." to "रकम 1240 रुपये है. सही हो तो पे दबाइए.",
            "Account no.: Saaf nahi" to "अकाउंट नंबर: साफ़ नहीं",
            "OTP khud daaliye. Kisi ko mat bataiye." to "ओटीपी ख़ुद डालिए. किसी को मत बताइए.",
            "Aakhri tareekh hai: 15 December 2026." to "आख़िरी तारीख़ है: 15 दिसंबर 2026.",
            "रमेश को दो सौ" to "रमेश को दो सौ",
        )
        for ((i, o) in cases) assertEquals(i, o, HindiScript.toSpeech(i))
    }

    @Test fun fallbackForNames() {
        val cases = listOf("priya" to "प्रिया", "anil" to "अनिल", "manoj" to "मनोज", "pakka" to "पक्का", "kamla" to "कम्ला", "bablu" to "बब्लू", "sandesh" to "संदेश")
        for ((i, o) in cases) assertEquals(i, o, HindiScript.translitWord(i))
        assertEquals("एबीसी को दो", HindiScript.toSpeech("ABC ko do"))
    }

    /** Every fixed line the app speaks (journeys + say("...") literals) is fully covered by the lexicon. */
    @Test fun everySpokenLineCovered() {
        val lines = mutableListOf<String>()
        File(root, "app/src/main/assets/journeys").listFiles()!!.forEach { f ->
            Regex("\"(say|on_fail)\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"").findAll(f.readText()).forEach { lines.add(it.groupValues[2]) }
        }
        File(root, "app/src/main/java").walk().filter { it.extension == "kt" }.forEach { f ->
            Regex("say\\(\"([^\"]*)\"").findAll(f.readText()).forEach { lines.add(it.groupValues[1]) }
        }
        assertTrue("found ${lines.size} lines", lines.size > 25)
        val clean = lines.map { it.replace(Regex("\\$\\{[^}]*\\}|\\$[a-zA-Z]+|\\{[a-z_]+\\}"), "") }
        val missing = clean.flatMap { HindiScript.unknownWords(it) }.map { it.lowercase() }.toSortedSet()
        assertEquals("add these to app/src/main/assets/speech/hi_lexicon.json", emptySet<String>(), missing)
        for (l in clean) assertFalse(l, HindiScript.toSpeech(l).contains(Regex("[A-Za-z]")))
    }
}
