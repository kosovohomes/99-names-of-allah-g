/**
 * Pronunciation breakdown dictionary and phonetic spelling helpers
 * for all 99 Names of Allah to assist learners in mastering correct pronunciation.
 */

export interface SyllableInfo {
  text: string;
  phonetic: string;
  description: string;
}

// Full lookup dictionary mapping transliterated names to syllable structures
export const SYLLABLE_MAP: Record<string, SyllableInfo[]> = {
  "Ar-Rahmaan": [
    { text: "Ar", phonetic: "uhr", description: "Short soft 'uhr' sound like 'art' without the 't'" },
    { text: "Rah", phonetic: "raah", description: "Sharp rolling 'r' with heavy 'ah' from back of throat" },
    { text: "maan", phonetic: "maaa-n", description: "Elongated noble 'aa' sound held for 2 slow counts" }
  ],
  "Ar-Raheem": [
    { text: "Ar", phonetic: "uhr", description: "Short soft 'uhr' sound like 'art' without the 't'" },
    { text: "Ra", phonetic: "rah", description: "Clear open 'rah' sound" },
    { text: "heem", phonetic: "heee-m", description: "Held double-e vowel sound like 'team'" }
  ],
  "Al-Malik": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound like the word 'all' but shorter" },
    { text: "Ma", phonetic: "mah", description: "Quick 'mah' sound" },
    { text: "lik", phonetic: "lick", description: "Short 'ick' ending with sharp 'k'" }
  ],
  "Al-Quddus": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound" },
    { text: "Qud", phonetic: "quud", description: "Heavy deep 'q' sound with short double-o as in 'foot'" },
    { text: "dus", phonetic: "doos", description: "Rounded 'doos' sound like 'loose'" }
  ],
  "As-Salam": [
    { text: "As", phonetic: "uhss", description: "Sharp soft 'uhss' sound" },
    { text: "Sa", phonetic: "sah", description: "Soft open 'sah' sound" },
    { text: "laam", phonetic: "laaa-m", description: "Full double-a vowel held for 2 counts" }
  ],
  "Al-Mu'min": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound" },
    { text: "Mu'", phonetic: "muh-glot", description: "Quick 'muh' followed by a tiny glottal stop (breath break)" },
    { text: "min", phonetic: "min", description: "Short 'min' as in 'minute'" }
  ],
  "Al-Muhaymin": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound" },
    { text: "Mu", phonetic: "moo", description: "Quick 'moo' sound" },
    { text: "hay", phonetic: "high", description: "Sounds like 'hi' or 'high' with light throat contact" },
    { text: "min", phonetic: "min", description: "Short 'min' as in 'minute'" }
  ],
  "Al-Aziz": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound" },
    { text: "A", phonetic: "uh", description: "Soft neutral 'uh' sound" },
    { text: "zeez", phonetic: "zeee-z", description: "Elongated buzzing 'ee' as in 'breeze'" }
  ],
  "Al-Jabbar": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound" },
    { text: "Jab", phonetic: "juhb", description: "Short strong 'juhb' sound" },
    { text: "baar", phonetic: "baaa-r", description: "Deep double-a held with slight rolling 'r'" }
  ],
  "Al-Mutakabbir": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound" },
    { text: "Mu", phonetic: "moo", description: "Quick 'moo'" },
    { text: "ta", phonetic: "tah", description: "Short neutral 'tah'" },
    { text: "kab", phonetic: "kuhb", description: "Stressed 'kuhb' sound" },
    { text: "bir", phonetic: "beer", description: "Short 'beer' sound with rolling tongue" }
  ],
  "Al-Khaaliq": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound" },
    { text: "Khaa", phonetic: "khaaah", description: "Raspy guttural 'kh' sound like snoring or clearing your throat" },
    { text: "liq", phonetic: "lick", description: "Deep throat 'q' sound ending sharply" }
  ],
  "Al-Baari": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound" },
    { text: "Baa", phonetic: "baaa", description: "Held double-a 'baa' sound" },
    { text: "ri", phonetic: "ree", description: "Bright 'ree' with a rolling tip-of-tongue 'r'" }
  ],
  "Al-Musawwir": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mu", phonetic: "moo", description: "Quick 'moo' sound" },
    { text: "saw", phonetic: "suhw", description: "Stressed 'suhw' sound" },
    { text: "wir", phonetic: "weer", description: "Short sharp 'weer' with rolling tongue" }
  ],
  "Al-Ghaffaar": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ghaf", phonetic: "gruhf", description: "Back-of-throat growling 'gh' sound, like gargling water" },
    { text: "faar", phonetic: "faaa-r", description: "Held double-a sound ending with 'r'" }
  ],
  "Al-Qahhar": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Qah", phonetic: "quhh", description: "Heavy 'q' sound combined with a deep huff of breath" },
    { text: "haar", phonetic: "haaa-r", description: "Strong held 'h' ending with rolling 'r'" }
  ],
  "Al-Wahhaab": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Wah", phonetic: "wuh", description: "Open light 'wuh' sound" },
    { text: "haab", phonetic: "haaa-b", description: "Deep held 'haa' ending with soft 'b'" }
  ],
  "Ar-Razzaaq": [
    { text: "Ar", phonetic: "uhr", description: "Soft 'uhr' sound" },
    { text: "Raz", phonetic: "ruhz", description: "Strong buzzing 'ruhz' sound" },
    { text: "zaaq", phonetic: "zaaa-q", description: "Held double-a ending with deep throat 'q'" }
  ],
  "Al-Fattaah": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Fat", phonetic: "fuht", description: "Short sharp 'fuht' sound" },
    { text: "taah", phonetic: "taaa-h", description: "Held 'taa' ending with a deep exhale of breath" }
  ],
  "Al-'Aleem": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "'A", phonetic: "aaah", description: "Deep throat constriction sound, unique to Arabic" },
    { text: "leem", phonetic: "leee-m", description: "Held double-e vowel sound like 'gleam'" }
  ],
  "Al-Qaabid": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Qaa", phonetic: "quaaa", description: "Deep deep throat 'q' sound with held double-a" },
    { text: "bid", phonetic: "beed", description: "Spelled with dark 'd' sound from tongue pushed against teeth" }
  ],
  "Al-Baasit": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Baa", phonetic: "baaa", description: "Held open 'baaa' sound" },
    { text: "sit", phonetic: "seet", description: "High-pitched light 'seet' sound" }
  ],
  "Al-Khaafidh": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Khaa", phonetic: "khaaah", description: "Raspy throat-clearing 'kh' sound with held double-a" },
    { text: "fidh", phonetic: "feeth", description: "Dark heavy 'th' sound pronounced with side of tongue" }
  ],
  "Ar-Raafi'": [
    { text: "Ar", phonetic: "uhr", description: "Soft 'uhr'" },
    { text: "Raa", phonetic: "raaa", description: "Held rolling 'raaa' sound" },
    { text: "fi'", phonetic: "fee-glot", description: "Vibrant 'fee' ending in a sudden throat contraction" }
  ],
  "Al-Mu'izz": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mu", phonetic: "moo", description: "Quick 'moo' sound" },
    { text: "'izz", phonetic: "a-eeez", description: "Throat tightening followed by extremely strong buzzing 'z'" }
  ],
  "Al-Muzil": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mu", phonetic: "moo", description: "Quick 'moo' sound" },
    { text: "zil", phonetic: "zeel", description: "Short clear 'zeel' with flat tongue" }
  ],
  "As-Samee'": [
    { text: "As", phonetic: "uhss", description: "Soft 'uhss' sound" },
    { text: "Sa", phonetic: "sah", description: "Quick open 'sah'" },
    { text: "mee'", phonetic: "meee-glot", description: "Held double-e ending with back-of-throat click" }
  ],
  "Al-Baseer": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ba", phonetic: "bah", description: "Quick 'bah' sound" },
    { text: "seer", phonetic: "seee-r", description: "Held 'see' ending with rolled tongue 'r'" }
  ],
  "Al-Hakam": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ha", phonetic: "hah", description: "Crisp clear 'hah' with deep exhale" },
    { text: "kam", phonetic: "kuhm", description: "Short simple 'kuhm' sound" }
  ],
  "Al-'Adl": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "'Adl", phonetic: "aad-l", description: "Deep throat 'aa' sound with very quick 'dl' roll" }
  ],
  "Al-Lateef": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound" },
    { text: "La", phonetic: "lah", description: "Short bright 'lah' sound" },
    { text: "teef", phonetic: "teee-f", description: "Held double-e ending with soft 'f'" }
  ],
  "Al-Khabeer": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl' sound" },
    { text: "Kha", phonetic: "khah", description: "Raspy guttural throat sound like snoring" },
    { text: "beer", phonetic: "beee-r", description: "Held 'bee' sound ending with rolling tongue tip" }
  ],
  "Al-Haleem": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ha", phonetic: "haah", description: "Deep airy 'haah' clean exhale from chest" },
    { text: "leem", phonetic: "leee-m", description: "Held double-e sound like 'gleam'" }
  ],
  "Al-'Azeem": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "'A", phonetic: "aaah", description: "Guttural throat squeeze 'aaah'" },
    { text: "zeem", phonetic: "zeee-m", description: "Held double-e ending in humming resonance" }
  ],
  "Al-Ghafoor": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Gha", phonetic: "gruh", description: "Water-gargling 'gh' sound" },
    { text: "foor", phonetic: "fooo-r", description: "Held double-o vowel sound like 'poor'" }
  ],
  "Ash-Shakoor": [
    { text: "Ash", phonetic: "uhsh", description: "Soft 'uhsh' sound" },
    { text: "Sha", phonetic: "shah", description: "Bright quick 'shah'" },
    { text: "koor", phonetic: "kooo-r", description: "Held deep rounded 'koo' ending in 'r'" }
  ],
  "Al-'Aliyy": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "'A", phonetic: "aaah", description: "Vocal throat contraction 'aaah'" },
    { text: "liyy", phonetic: "leeyy", description: "Very sharp double-y sound, like 'lee' and a fast 'y'" }
  ],
  "Al-Kabeer": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ka", phonetic: "kah", description: "Quick 'kah' sound" },
    { text: "beer", phonetic: "beee-r", description: "Held double-e ending with soft roll 'r'" }
  ],
  "Al-Hafeedh": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ha", phonetic: "hah", description: "Airy chest exhale 'hah'" },
    { text: "feedh", phonetic: "feeth", description: "Held double-e with flat thick dental touch 'th'" }
  ],
  "Al-Muqeet": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mu", phonetic: "moo", description: "Quick 'moo' sound" },
    { text: "qeet", phonetic: "qeeet", description: "Deep-throat solid 'q' with held 'ee' ending in sharp 't'" }
  ],
  "Al-Haseeb": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ha", phonetic: "ha", description: "Quick high-exhale 'ha' sound" },
    { text: "seeb", phonetic: "seee-b", description: "Held double-e 'see' with soft bounce 'b'" }
  ],
  "Al-Jaleel": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ja", phonetic: "jah", description: "Bright clear 'jah' as in 'java'" },
    { text: "leel", phonetic: "leee-l", description: "Humming lingering 'leee-l' sound" }
  ],
  "Al-Kareem": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ka", phonetic: "kah", description: "Quick light 'kah' sound" },
    { text: "reem", phonetic: "reee-m", description: "Smooth held 'ree' ending in closed-mouth hum" }
  ],
  "Ar-Raqeeb": [
    { text: "Ar", phonetic: "uhr", description: "Soft 'uhr' sound" },
    { text: "Ra", phonetic: "rah", description: "Simple bright 'rah'" },
    { text: "qeeb", phonetic: "qeeeb", description: "Deep hollow 'q' sound with long 'ee' ending with 'b'" }
  ],
  "Al-Mujeeb": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mu", phonetic: "moo", description: "Quick 'moo' sound" },
    { text: "jeeb", phonetic: "jeee-b", description: "Bright held 'jee' sounding like 'jeep'" }
  ],
  "Al-Waasi'": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Waa", phonetic: "waaa", description: "Broad double-a open 'waaa' sound" },
    { text: "si'", phonetic: "see-glot", description: "Light 'see' snapping shut with a deep glottal compression" }
  ],
  "Al-Hakeem": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ha", phonetic: "haah", description: "Deep airy 'haah' clean exhale from chest" },
    { text: "keem", phonetic: "keee-m", description: "Held double-e sound like 'keen' with 'm'" }
  ],
  "Al-Wadud": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Wa", phonetic: "wah", description: "Bright open 'wah' sound" },
    { text: "dood", phonetic: "doo-d", description: "Held 'doo' sound ending in light bounce 'd'" }
  ],
  "Al-Majeed": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ma", phonetic: "mah", description: "Quick 'mah' sound" },
    { text: "jeed", phonetic: "jeee-d", description: "Vibrant 'jee' ending with bouncing standard 'd'" }
  ],
  "Al-Ba'ith": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Baa", phonetic: "baaa", description: "Held double-a 'baaa'" },
    { text: "'ith", phonetic: "eeth", description: "Glottal catch followed by a soft whispery dental 'th'" }
  ],
  "Ash-Shaheed": [
    { text: "Ash", phonetic: "uhsh", description: "Soft brushy 'uhsh'" },
    { text: "Sha", phonetic: "shah", description: "Bright simple 'shah'" },
    { text: "heed", phonetic: "heee-d", description: "Stressed held 'hee' ending in light 'd' release" }
  ],
  "Al-Haqq": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Haqq", phonetic: "huhaq", description: "Very heavy gargled 'h' ending with click-like glottal double-q" }
  ],
  "Al-Wakeel": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Wa", phonetic: "wah", description: "Light simple 'wah' sound" },
    { text: "keel", phonetic: "keee-l", description: "Held 'kee' sound as in 'keel' or 'key-l'" }
  ],
  "Al-Qawiyy": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Qa", phonetic: "qah", description: "Very deep throat flat 'qah' sound" },
    { text: "wiyy", phonetic: "weeyy", description: "Intense double-y trailing sound, like 'we' with a rapid snap 'y'" }
  ],
  "Al-Mateen": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ma", phonetic: "mah", description: "Quick basic 'mah'" },
    { text: "teen", phonetic: "teee-n", description: "Held double-e vowel sounding exactly like 'teen'" }
  ],
  "Al-Waliyy": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Wa", phonetic: "wah", description: "Quick flat open 'wah'" },
    { text: "liyy", phonetic: "leeyy", description: "Bright 'lee' with stressed double-y finish" }
  ],
  "Al-Hameed": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ha", phonetic: "hah", description: "Airy chest exhale 'hah'" },
    { text: "meed", phonetic: "meee-d", description: "Held closed 'mee' ending in bouncing structural 'd'" }
  ],
  "Al-Muhsee": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Muh", phonetic: "muhh", description: "Guttural thick breath count 'muhh'" },
    { text: "see", phonetic: "seee", description: "Bright elongated 'see'" }
  ],
  "Al-Mubdi": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mub", phonetic: "moob", description: "Strong 'moob' sound" },
    { text: "dee", phonetic: "deee", description: "Lingering double-e 'dee' sound" }
  ],
  "Al-Mueed": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mu", phonetic: "moo", description: "Quick sweet 'moo' sound" },
    { text: "'eed", phonetic: "aa-eed", description: "Deep throat tightening followed by highly prolonged 'eed'" }
  ],
  "Al-Muhyi": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Muh", phonetic: "muhh", description: "Airy deep 'muhh'" },
    { text: "yee", phonetic: "yeee", description: "Stretched double-e 'yee' sound" }
  ],
  "Al-Mumeet": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mu", phonetic: "moo", description: "Quick soft 'moo'" },
    { text: "meet", phonetic: "meeet", description: "Held double-e ending with standard sharp 't'" }
  ],
  "Al-Hayy": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Hayy", phonetic: "huh-ay-y", description: "Deep dry throat 'hah' with double-y snap at the finish" }
  ],
  "Al-Qayyoom": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Qay", phonetic: "quhyy", description: "Stressed back-of-throat double-y sound" },
    { text: "yoom", phonetic: "yooom", description: "Held rounded long-o sound like 'doom'" }
  ],
  "Al-Waajid": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Waa", phonetic: "waaa", description: "Held double-a open 'waaa'" },
    { text: "jid", phonetic: "jeed", description: "Bright brief 'jeed' sound" }
  ],
  "Al-Maajid": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Maa", phonetic: "maaa", description: "Noble prolonged 'maaa' sound" },
    { text: "jid", phonetic: "jeed", description: "Bright brief 'jeed' sound" }
  ],
  "Al-Waahid": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Waa", phonetic: "waaa", description: "Held open 'waaa'" },
    { text: "hid", phonetic: "heed", description: "Deep chest 'hee' ending with light standard 'd'" }
  ],
  "Al-Ahad": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "A", phonetic: "uh", description: "Neutral soft 'uh'" },
    { text: "had", phonetic: "haad", description: "Breath-filled air release 'haad'" }
  ],
  "As-Samad": [
    { text: "As", phonetic: "uhss", description: "Soft dry 'uhss'" },
    { text: "Sa", phonetic: "sah", description: "Quick flat 'sah'" },
    { text: "mad", phonetic: "muhd", description: "Stressed 'muhd' with resonant dental bounce" }
  ],
  "Al-Qaadir": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Qaa", phonetic: "quaaa", description: "Heavy deep throat 'q' with held 'aaa'" },
    { text: "dir", phonetic: "deer", description: "Short sweet 'deer' with rolled tongue" }
  ],
  "Al-Muqtadir": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Muq", phonetic: "mooq", description: "Solid back-of-throat double-o 'mooq'" },
    { text: "ta", phonetic: "tah", description: "Brief neutral transition 'tah'" },
    { text: "dir", phonetic: "deer", description: "Short sweet 'deer' with rolled tongue" }
  ],
  "Al-Muqaddim": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mu", phonetic: "moo", description: "Quick 'moo' sound" },
    { text: "qad", phonetic: "quhd", description: "Stressed 'quhd' with back-of-throat double-d" },
    { text: "dim", phonetic: "deem", description: "Quick closed voice 'deem'" }
  ],
  "Al-Mu'akhkhir": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mu", phonetic: "moo", description: "Quick 'moo' sound" },
    { text: "'akh", phonetic: "uh-khhh", description: "Glottal break then powerful raspy throat 'khhh'" },
    { text: "khir", phonetic: "kheer", description: "Intense throat roll finishing with bright 'r'" }
  ],
  "Al-Awwal": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Aw", phonetic: "oww", description: "Double-w sound like 'ow' in 'how'" },
    { text: "wal", phonetic: "wuhl", description: "Stressed short 'wuhl' ending with tip-of-tongue 'l'" }
  ],
  "Al-Aakhir": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Aa", phonetic: "aaa", description: "Prolonged high-exhale open 'aaa'" },
    { text: "khir", phonetic: "kheer", description: "Heavy raspy 'khee' ending in light roll 'r'" }
  ],
  "Az-Zaahir": [
    { text: "Az", phonetic: "uhzz", description: "Broad soft buzz 'uhzz'" },
    { text: "Zaa", phonetic: "zaaa", description: "Deep holding thick 'zaaa'" },
    { text: "hir", phonetic: "heer", description: "Breath-filled 'hee' ending with rolling tongue tip" }
  ],
  "Al-Baatin": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Baa", phonetic: "baaa", description: "Clear long 'baaa'" },
    { text: "tin", phonetic: "teen", description: "Held flat tongue 'teen' sound" }
  ],
  "Al-Waali": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Waa", phonetic: "waaa", description: "Held pure open 'waaa'" },
    { text: "li", phonetic: "lee", description: "Bright quick 'lee' sound" }
  ],
  "Al-Muta'ali": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mu", phonetic: "moo", description: "Quick basic 'moo'" },
    { text: "ta", phonetic: "tah", description: "Quick basic 'tah'" },
    { text: "'aa", phonetic: "aaah", description: "Deep throat tightening with open 'aaah'" },
    { text: "lee", phonetic: "leee", description: "Bright lingering double-e 'lee'" }
  ],
  "Al-Barr": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Barr", phonetic: "bahrr", description: "Strong heavy 'bah' with double-rolled vibrating 'rr'" }
  ],
  "At-Tawwaab": [
    { text: "At", phonetic: "uhtt", description: "Brief flat 'uhtt'" },
    { text: "Taw", phonetic: "toww", description: "Energetic 'toww' double-w sound" },
    { text: "waab", phonetic: "waaa-b", description: "Held double-a ending in soft quiet 'b'" }
  ],
  "Al-Muntaqim": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mun", phonetic: "moon", description: "Nasal sound 'moon' like 'noon'" },
    { text: "ta", phonetic: "tah", description: "Quick flat 'tah'" },
    { text: "qim", phonetic: "qeem", description: "Deep solid throat 'q' with 'eem' finish" }
  ],
  "Al-'Afuww": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "'A", phonetic: "aaah", description: "Throat-constricted open 'aaah'" },
    { text: "fuww", phonetic: "fooww", description: "Stressed double-w with lips tightly rounded" }
  ],
  "Ar-Ra'oof": [
    { text: "Ar", phonetic: "uhr", description: "Soft 'uhr'" },
    { text: "Ra", phonetic: "rah", description: "Clear quick 'rah'" },
    { text: "'oof", phonetic: "ooof", description: "Glottal catch followed by held rounded double-o ending in 'f'" }
  ],
  "Maalik-ul-Mulk": [
    { text: "Maa", phonetic: "maaa", description: "Stretched noble 'maaa'" },
    { text: "lik", phonetic: "lick", description: "Sharp quick 'lk' click" },
    { text: "ul", phonetic: "ool", description: "Short transition 'ool'" },
    { text: "Mulk", phonetic: "mool-k", description: "Deep rounded 'mool' ending in direct click 'k'" }
  ],
  "Dhul-Jalaali wal-Ikraam": [
    { text: "Dhul", phonetic: "thool", description: "Soft dental buzz 'thool'" },
    { text: "Ja", phonetic: "jah", description: "Bright quick 'jah'" },
    { text: "laa", phonetic: "laaa", description: "Held 'laaa' for 2 counts" },
    { text: "li", phonetic: "lee", description: "Quick brief 'lee'" },
    { text: "wal", phonetic: "wuhl", description: "Fast transition 'wuhl'" },
    { text: "Ik", phonetic: "eek", description: "Stressed dry 'eek' count" },
    { text: "raam", phonetic: "raaa-m", description: "Vibrant slow rolled 'raaa-m'" }
  ],
  "Al-Muqsit": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Muq", phonetic: "mooq", description: "Deep throat solid 'q' with rounded 'oo'" },
    { text: "sit", phonetic: "seet", description: "High-pitched dental 'seet' finish" }
  ],
  "Al-Jaami'": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Jaa", phonetic: "jaaa", description: "Bright stretched 'jaaa' open sound" },
    { text: "mi'", phonetic: "mee-glot", description: "Quick 'mee' ending in instantaneous glottal breath-hold" }
  ],
  "Al-Ghaniyy": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Gha", phonetic: "gruh", description: "Growling, fluid back-of-throat 'gruh' sound" },
    { text: "niyy", phonetic: "neeyy", description: "Elongated 'nee' ending with snappy double-y" }
  ],
  "Al-Mughni": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Mugh", phonetic: "moorgh", description: "Deep throat vibrating 'moorgh' sound" },
    { text: "ni", phonetic: "nee", description: "Clear bright 'nee'" }
  ],
  "Al-Maani'": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Maa", phonetic: "maaa", description: "Noble prolonged 'maaa'" },
    { text: "ni'", phonetic: "nee-glot", description: "Quick 'nee' with clear glottal break" }
  ],
  "Ad-Daarr": [
    { text: "Ad", phonetic: "uhdd", description: "Heavy dental dental buzz 'uhdd'" },
    { text: "Daarr", phonetic: "daaa-rr", description: "Extremely heavy thud-like double-a with vibrating rolled double-r" }
  ],
  "An-Naafi'": [
    { text: "An", phonetic: "uhnn", description: "Nasal sound 'uhnn'" },
    { text: "Naa", phonetic: "naaa", description: "Held double-a sound" },
    { text: "fi'", phonetic: "fee-glot", description: "Quick 'fee' with a classic glottal stop" }
  ],
  "An-Noor": [
    { text: "An", phonetic: "uhnn", description: "Nasal sound 'uhnn'" },
    { text: "Noor", phonetic: "nooor", description: "Held round double-o as in 'poor' ending with soft rolling 'r'" }
  ],
  "Al-Haadi": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Haa", phonetic: "haaa", description: "Held breath 'haaa' from the lungs" },
    { text: "dee", phonetic: "deee", description: "Elongated humming double-e 'dee'" }
  ],
  "Al-Badee'": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Ba", phonetic: "bah", description: "Quick bright 'bah'" },
    { text: "deee'", phonetic: "deee-glot", description: "Prolonged sweet 'deee' with back-of-throat vocal stop" }
  ],
  "Al-Baaqi": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Baa", phonetic: "baaa", description: "Held heavy 'baaa'" },
    { text: "qi", phonetic: "qee", description: "Deep-throat solid sharp 'qee' sound" }
  ],
  "Al-Waaris": [
    { text: "Al", phonetic: "uhl", description: "Soft 'uhl'" },
    { text: "Waa", phonetic: "waaa", description: "Stretched open 'waaa'" },
    { text: "ris", phonetic: "reess", description: "Quick rolled tongue 'reess' click" }
  ],
  "Ar-Rasheed": [
    { text: "Ar", phonetic: "uhr", description: "Soft 'uhr'" },
    { text: "Ra", phonetic: "rah", description: "Quick clear 'rah'" },
    { text: "sheed", phonetic: "sheeed", description: "Stressed noble 'sheed' holding the double-e" }
  ],
  "As-Saboor": [
    { text: "As", phonetic: "uhss", description: "Dry soft 'uhss' breath" },
    { text: "Sa", phonetic: "sah", description: "Bright quick 'sah'" },
    { text: "boor", phonetic: "booor", description: "Held rounded double-o ending with rolling tongue 'r'" }
  ]
};

/**
 * Retrieves the custom syllable breakdown and pronunciation metadata
 * for a given transliterated name of Allah.
 */
export function getSyllableBreakdown(transliteration: string): SyllableInfo[] {
  if (SYLLABLE_MAP[transliteration]) {
    return SYLLABLE_MAP[transliteration];
  }

  // Smart runtime splitting callback fallback for safety
  const cleanParts = transliteration.replace(/[-'`]/g, " ").split(" ").filter(Boolean);
  return cleanParts.map(part => {
    // Generate safe default metadata
    const lower = part.toLowerCase();
    const phoneticGuess = lower
      .replace(/aa/g, "aaa")
      .replace(/ee/g, "eee")
      .replace(/oo/g, "ooo")
      .replace(/kh/g, "kh")
      .replace(/gh/g, "gh");
    return {
      text: part,
      phonetic: phoneticGuess,
      description: `Pronounced as '${phoneticGuess}'`
    };
  });
}
