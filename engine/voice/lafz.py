"""lafz: native Hindi/Urdu pronunciation layer for Kokoro (espeak 'hi' G2P).
Fixes the espeak/Kokoro mistakes heard in the reels, then hands Kokoro phonemes directly.
Add a word to WORDS whenever a new word sounds off; every reel benefits from then on."""
import re

# word-level overrides (Devanagari -> phonemes the way people in Pakistan/India actually say them)
WORDS = {
    "छह": "ʧʰˈɛː", "बूढ़ा": "bˈuːɽʱaː", "बूढ़े": "bˈuːɽʱeː",
    "कौवे": "kˈʌʋːiː", "कौवा": "kˈʌʋːaː", "कौवों": "kˈʌʋːõ", "कौआ": "kˈʌʋːaː",
    "लोमड़ी": "lˈuːmɾiː", "लोमड़ियाँ": "lˈuːmɾijãː",
    "मुँह": "mˈũː", "मुंह": "mˈũː",
    "पहले": "pˈɛhleː", "कहता": "kˈɛhtaː", "कहते": "kˈɛhteː", "कहती": "kˈɛhtiː", "रहता": "ɾˈɛhtaː", "रहते": "ɾˈɛhteː",
    "महँगा": "mˈɛhŋɡaː", "महंगा": "mˈɛhŋɡaː", "महँगी": "mˈɛhŋɡiː",
    "सुबह": "sˈʊbaː", "जगह": "ʤˈəɡaː", "तरह": "tˈəɾaː", "वजह": "ʋˈəʤaː",
    "रियल": "ɾˈiːl", "लाइफ़": "lˈaɪf", "लाइफ": "lˈaɪf", "सेल्समैन": "sˈeːlsmɛn", "बाइट": "bˈaɪʈ",
    "इसलिए": "ˈɪslɪjeː", "लिए": "lˈɪjeː", "गई": "ɡˈʌiː", "गए": "ɡˈʌeː",
    "अच्छी": "ˈʌʧʧʰiː", "अच्छा": "ˈʌʧʧʰaː", "कंपनी": "kˈʌmpniː", "मेहनत": "mˈɛhnət", "हँसने": "hˈʌ̃sneː",
    "स्टार्टअप": "sʈˈaːɾʈʌp", "बाक़ी": "bˈaːkiː", "परिंदा": "pəɾˈɪndaː", "सिर्फ़": "sˈɪɾf", "क़िस्त": "kˈɪst", "क़िस्तों": "kˈɪstõː", "जाऊँगा": "ʤaːˈũːɡaː", "जुर्माना": "ʤʊɾmˈaːnaː", "पहला": "pˈɛhlaː", "पाँच": "pˈãːʧ", "हँसे": "hˈʌ̃seː", "नक़ल": "nˈʌkəl", "आँखें": "ˈãːkʰẽː", "चाहता": "ʧˈaːhtaː", "हाँकने": "hˈãːkneː", "इंतज़ार": "ɪntəzˈaːɾ", "ढूँढती": "ɖʰˈũːɖʰtiː", "रहती": "ɾˈɛhtiː", "हँसतीं": "hˈʌ̃stĩː", "गईं": "ɡˈʌĩː", "तोहफ़ा": "tˈoːhfaː", "परछाईं": "pəɾʧʰˈaːĩː", "वक़्त": "ʋˈʌkt", "छिपकली": "ʧʰˈɪpkəliː", "छिपकलियाँ": "ʧʰˈɪpkəlɪjãː", "पूँछ": "pˈũːʧʰ", "मोहल्ले": "mʊhˈʌlleː", "ट्यूब": "ʈjˈuːb", "लाइट": "lˈaɪʈ", "छलांग": "ʧʰəlˈãːŋ", "नुक़सान": "nʊksˈaːn", "हँसा": "hˈʌ̃saː", 
}

def _rules(p):
    p = p.replace("r.", "ɾ")                                   # ड़ / ढ़: "r." was broken and ɽ sounds like "ch"; a light tap r is what people hear
    p = re.sub(r"ɟ", "ʤ", p)                                    # ज / झ are affricates, not palatal stops
    p = re.sub(r"(?<![a-zʧ])c", "ʧ", p)                          # च / छ likewise
    p = re.sub(r"(^|[\s,.!?])([ˈˌ]?)([pbtdkɡʈɖm])ː(?=[ˈˌ]?j)", r"\1\2\3", p)   # प्यारी, क्या, क्योंकि: no fake doubling
    return p

def phon(text, tok):
    """text (Devanagari) -> fixed phoneme string"""
    out = []
    for piece in re.split(r"(\s+)", text):
        if not piece or piece.isspace(): out.append(piece); continue
        m = re.match(r"^(.*?)([,.!?।…]*)$", piece); w, punct = m.group(1), m.group(2).replace("।", ".")
        if w in WORDS: out.append(WORDS[w] + punct)
        else: out.append(piece)
    # phonemize the non-override words in context, keep overrides verbatim
    marked = []; keep = {}
    for i, o in enumerate(out):
        if o and not o.isspace() and any(o.startswith(v) for v in WORDS.values()):
            key = f"@{len(keep)}@"; keep[key] = o; marked.append(key)
        else: marked.append(o)
    segs = re.split(r"(@\d+@)", "".join(marked)); res = []
    for s in segs:
        if s in keep: res.append(" " + keep[s] + " ")
        elif s.strip(): res.append(tok.phonemize(s, "hi"))
    p = re.sub(r"\s+", " ", " ".join(res)).strip()
    p = re.sub(r"\s+([,.!?])", r"\1", p)
    return _rules(p)
