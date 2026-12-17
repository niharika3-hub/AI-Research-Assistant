import re
import difflib

# Comprehensive domain term dictionary for fuzzy spell correction
DOMAIN_DICTIONARY = [
    # Computer Science & AI
    "artificial intelligence", "machine learning", "deep learning", "neural network",
    "quantum computing", "quantum mechanics", "generative ai", "large language model",
    "natural language processing", "computer vision", "reinforcement learning",
    "transformers", "agentic workflow", "autonomous agents", "robotics",
    "cybersecurity", "blockchain", "cryptography", "cloud computing",
    "distributed systems", "edge computing", "microservices", "web development",
    "algorithms", "data science", "big data", "augmented reality", "virtual reality",
    "spatial computing", "internet of things", "semiconductors",

    # Biotechnology & Medicine
    "gene editing", "crispr cas9", "dna sequencing", "genomics", "bioinformatics",
    "mrna vaccine", "stem cell research", "immunotherapy", "neuroscience",
    "brain computer interface", "synthetic biology", "nanotechnology", "pharmacology",
    "virology", "oncology", "epidemiology", "telemedicine", "metabolic health",
    "longevity research", "crispr technology", "microbiome", "proteomics",

    # Physics, Astronomy & Climate
    "quantum entanglement", "relativity theory", "astrophysics", "cosmology",
    "nuclear fusion", "renewable energy", "solar power", "geothermal energy",
    "climate change", "carbon capture", "green hydrogen", "superconductivity",
    "dark matter", "dark energy", "gravitational waves", "particle physics",

    # Economics, Business & Society
    "global economy", "macroeconomics", "inflation dynamics", "supply chain resilience",
    "fintech", "central bank digital currency", "venture capital", "sustainability",
    "environmental social governance", "circular economy", "geopolitics"
]

COMMON_TYPO_MAP = {
    "quantuum": "quantum",
    "computng": "computing",
    "artificil": "artificial",
    "inteligence": "intelligence",
    "inteligant": "intelligent",
    "neurol": "neural",
    "neuraall": "neural",
    "netwrk": "network",
    "machinee": "machine",
    "lerning": "learning",
    "editting": "editing",
    "vacine": "vaccine",
    "relatvity": "relativity",
    "blockchan": "blockchain",
    "cybersec": "cybersecurity",
    "algrithm": "algorithm",
    "algortihm": "algorithm",
    "bioinfomatics": "bioinformatics",
    "semicondctor": "semiconductor",
    "microservcs": "microservices",
    "geopoltics": "geopolitics"
}

def correct_fuzzy_query(input_query: str) -> dict:
    if not input_query or not isinstance(input_query, str):
        return {
            "is_corrected": False,
            "original_query": "",
            "corrected_query": "",
            "confidence": 100.0,
            "corrections": []
        }

    raw_input = input_query.strip()
    lower_input = raw_input.lower()

    # 1. Exact dictionary match check
    if lower_input in DOMAIN_DICTIONARY:
        return {
            "is_corrected": False,
            "original_query": raw_input,
            "corrected_query": raw_input,
            "confidence": 100.0,
            "corrections": []
        }

    # 2. Match whole query against dictionary phrases using difflib
    best_match = difflib.get_close_matches(lower_input, DOMAIN_DICTIONARY, n=1, cutoff=0.6)
    if best_match:
        matched_term = best_match[0]
        ratio = difflib.SequenceMatcher(None, lower_input, matched_term).ratio()
        if lower_input != matched_term and ratio >= 0.65:
            corrected_str = _format_case(raw_input, matched_term)
            return {
                "is_corrected": True,
                "original_query": raw_input,
                "corrected_query": corrected_str,
                "confidence": round(ratio * 100, 1),
                "corrections": [{"from": raw_input, "to": matched_term}]
            }

    # 3. Word-by-word fuzzy correction
    words = re.split(r'\s+', lower_input)
    corrected_words = []
    corrections = []
    is_changed = False

    # Collect all individual dictionary words
    dict_words = set()
    for phrase in DOMAIN_DICTIONARY:
        for w in phrase.split():
            if len(w) > 3:
                dict_words.add(w)

    for word in words:
        if word in COMMON_TYPO_MAP:
            corrected_word = COMMON_TYPO_MAP[word]
            corrected_words.append(corrected_word)
            corrections.append({"from": word, "to": corrected_word})
            is_changed = True
            continue

        if len(word) <= 3:
            corrected_words.append(word)
            continue

        # Check word similarity against dictionary word set
        matches = difflib.get_close_matches(word, list(dict_words), n=1, cutoff=0.72)
        if matches and matches[0] != word:
            corrected_word = matches[0]
            ratio = difflib.SequenceMatcher(None, word, corrected_word).ratio()
            corrected_words.append(corrected_word)
            corrections.append({"from": word, "to": corrected_word})
            is_changed = True
        else:
            corrected_words.append(word)

    if is_changed:
        final_query = _format_case(raw_input, " ".join(corrected_words))
        return {
            "is_corrected": True,
            "original_query": raw_input,
            "corrected_query": final_query,
            "confidence": 88.5,
            "corrections": corrections
        }

    return {
        "is_corrected": False,
        "original_query": raw_input,
        "corrected_query": raw_input,
        "confidence": 100.0,
        "corrections": []
    }

def _format_case(original: str, corrected: str) -> str:
    if original and original[0].isupper():
        return corrected.title()
    return corrected
