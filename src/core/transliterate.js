/**
 * Sinhala Singlish Transliteration Engine
 * Based on UCSC standard mapping and common phonetic usages.
 */

// Mapping Arrays
const consonants = [
    { eng: "nndh", sin: "ඳ" }, { eng: "nnd", sin: "ඬ" }, { eng: "mmb", sin: "ඹ" },
    { eng: "nng", sin: "ඟ" }, { eng: "ch", sin: "ච්" }, { eng: "kh", sin: "ඛ්" },
    { eng: "gh", sin: "ඝ්" }, { eng: "th", sin: "ත්" }, { eng: "dh", sin: "ද්" },
    { eng: "ph", sin: "ඵ්" }, { eng: "bh", sin: "භ්" }, { eng: "sh", sin: "ශ්" },
    { eng: "N", sin: "ණ්" },  { eng: "L", sin: "ළ්" },  { eng: "K", sin: "ක්‍" },
    { eng: "G", sin: "ඟ්" },  { eng: "T", sin: "ට්" },  { eng: "D", sin: "ඩ්" },
    { eng: "k", sin: "ක්" },  { eng: "g", sin: "ග්" },  { eng: "t", sin: "ට්" },
    { eng: "d", sin: "ද්" },  { eng: "n", sin: "න්" },  { eng: "p", sin: "ප්" },
    { eng: "b", sin: "බ්" },  { eng: "m", sin: "ම්" },  { eng: "y", sin: "ය්" },
    { eng: "j", sin: "ජ්" },  { eng: "r", sin: "ර්" },  { eng: "l", sin: "ල්" },
    { eng: "v", sin: "ව්" },  { eng: "w", sin: "ව්" },  { eng: "s", sin: "ස්" },
    { eng: "h", sin: "හ්" },  { eng: "f", sin: "ෆ්" },  { eng: "c", sin: "ක්" },
    { eng: "x", sin: "ක්ස්" }, { eng: "z", sin: "ස්" }
];

const vowelModifiers = [
    { eng: "aau", sin: "ෞ" }, { eng: "aae", sin: "ෑ" }, 
    { eng: "aa", sin: "ා" },  { eng: "ae", sin: "ැ" },
    { eng: "ii", sin: "ී" },  { eng: "uu", sin: "ූ" },
    { eng: "ee", sin: "ේ" },  { eng: "ei", sin: "ෛ" },
    { eng: "oo", sin: "ෝ" },  { eng: "ou", sin: "ෞ" },
    { eng: "A", sin: "ැ" },   { eng: "I", sin: "ී" },
    { eng: "U", sin: "ූ" },   { eng: "E", sin: "ේ" },
    { eng: "O", sin: "ෝ" },
    { eng: "i", sin: "ි" },   { eng: "u", sin: "ු" },
    { eng: "e", sin: "ෙ" },   { eng: "o", sin: "ො" },
    { eng: "a", sin: "" }     // Empty string mapping removes the Hal Kirima
];

const independentVowels = [
    { eng: "aau", sin: "ඖ" }, { eng: "aae", sin: "ඈ" },
    { eng: "aa", sin: "ආ" },  { eng: "ae", sin: "ඇ" },
    { eng: "ii", sin: "ඊ" },  { eng: "uu", sin: "ඌ" },
    { eng: "ee", sin: "ඒ" },  { eng: "ei", sin: "ඓ" },
    { eng: "oo", sin: "ඕ" },  { eng: "ou", sin: "ඖ" },
    { eng: "A", sin: "ඇ" },   { eng: "I", sin: "ඊ" },
    { eng: "U", sin: "ඌ" },   { eng: "E", sin: "ඒ" },
    { eng: "O", sin: "ඕ" },
    { eng: "i", sin: "ඉ" },   { eng: "u", sin: "උ" },
    { eng: "e", sin: "එ" },   { eng: "o", sin: "ඔ" },
    { eng: "a", sin: "අ" }
];

const specialRules = [
    { eng: "ruu", sin: "රූ" }, { eng: "ru", sin: "රු" } // Special overrides for 'r' + 'u' exceptions
];

class Transliterator {
    /**
     * Transliterates the full English word buffer to Sinhala
     */
    transliterate(text) {
        if (!text) return text;
        let result = text;

        // 1. Special rules & overrides
        specialRules.forEach(rule => {
            result = result.split(rule.eng).join(rule.sin);
        });

        // 2. Map Constants -> Base Character + Hal Kirima (් = \u0DCA)
        consonants.forEach(cons => {
            result = result.split(cons.eng).join(cons.sin);
        });

        // 3. Map Vowel Modifiers applied to existing Consonants
        // Matches Hal Kirima (්) immediately followed by English vowels
        vowelModifiers.forEach(mod => {
            const regex = new RegExp(`\u0DCA${mod.eng}`, "g");
            result = result.replace(regex, mod.sin);
        });

        // 4. Map Remaining Independent Vowels
        independentVowels.forEach(vow => {
            result = result.split(vow.eng).join(vow.sin);
        });

        return result;
    }
}

// Export for browser
if (typeof window !== 'undefined') {
    window.Transliterator = Transliterator;
}
