"""
Screening Questions and Content for Dyslexia Assessment
"""
import random
from typing import List, Dict

# Phonological Awareness Questions
PHONOLOGICAL_QUESTIONS = [
    {
        "id": 1,
        "type": "rhyme_identification",
        "question": "Which word rhymes with 'cat'?",
        "options": ["dog", "bat", "cup", "tree"],
        "correct": 1,
        "difficulty": 1
    },
    {
        "id": 2,
        "type": "rhyme_identification",
        "question": "Which word rhymes with 'book'?",
        "options": ["look", "door", "ball", "fish"],
        "correct": 0,
        "difficulty": 1
    },
    {
        "id": 3,
        "type": "initial_sound",
        "question": "Which word starts with the same sound as 'sun'?",
        "options": ["moon", "star", "soap", "rain"],
        "correct": 2,
        "difficulty": 1
    },
    {
        "id": 4,
        "type": "initial_sound",
        "question": "Which word starts with the same sound as 'ball'?",
        "options": ["cat", "bird", "dog", "fish"],
        "correct": 1,
        "difficulty": 1
    },
    {
        "id": 5,
        "type": "syllable_count",
        "question": "How many syllables are in the word 'elephant'?",
        "options": ["1", "2", "3", "4"],
        "correct": 2,
        "difficulty": 2
    },
    {
        "id": 6,
        "type": "syllable_count",
        "question": "How many syllables are in the word 'butterfly'?",
        "options": ["1", "2", "3", "4"],
        "correct": 2,
        "difficulty": 2
    },
    {
        "id": 7,
        "type": "sound_blending",
        "question": "If you blend the sounds /c/ /a/ /t/, what word do you get?",
        "options": ["cut", "cat", "cot", "kit"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 8,
        "type": "sound_deletion",
        "question": "Say 'smile' without the /s/ sound. What word do you get?",
        "options": ["mile", "file", "tile", "while"],
        "correct": 0,
        "difficulty": 3
    },
    {
        "id": 9,
        "type": "rhyme_identification",
        "question": "Which word rhymes with 'light'?",
        "options": ["lamp", "night", "lamp", "dark"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 10,
        "type": "initial_sound",
        "question": "Which word starts with the same sound as 'phone'?",
        "options": ["pencil", "fish", "book", "car"],
        "correct": 1,
        "difficulty": 3
    }
]

# Word Decoding Questions (Real and Nonsense Words)
WORD_DECODING_QUESTIONS = [
    {
        "id": 1,
        "type": "real_word",
        "question": "Select the correct pronunciation for: 'through'",
        "options": ["th-row", "th-roo", "th-rough", "th-rug"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 2,
        "type": "real_word",
        "question": "Select the correct pronunciation for: 'island'",
        "options": ["is-land", "eye-land", "iz-land", "ice-land"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 3,
        "type": "nonsense_word",
        "question": "How would you pronounce this made-up word: 'blape'",
        "options": ["blap", "blayp", "bleep", "blop"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 4,
        "type": "nonsense_word",
        "question": "How would you pronounce this made-up word: 'chome'",
        "options": ["chom", "choam", "chum", "cheem"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 5,
        "type": "word_recognition",
        "question": "Which is a real word?",
        "options": ["flurp", "grint", "bread", "shump"],
        "correct": 2,
        "difficulty": 1
    },
    {
        "id": 6,
        "type": "word_recognition",
        "question": "Which is a real word?",
        "options": ["blonk", "chair", "freem", "glort"],
        "correct": 1,
        "difficulty": 1
    },
    {
        "id": 7,
        "type": "real_word",
        "question": "Select the correct pronunciation for: 'colonel'",
        "options": ["col-o-nel", "ker-nel", "col-nel", "co-lo-nel"],
        "correct": 1,
        "difficulty": 3
    },
    {
        "id": 8,
        "type": "syllable_division",
        "question": "How is 'rabbit' divided into syllables?",
        "options": ["ra-bbit", "rab-bit", "rabb-it", "rabbi-t"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 9,
        "type": "syllable_division",
        "question": "How is 'magnet' divided into syllables?",
        "options": ["ma-gnet", "mag-net", "magn-et", "magne-t"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 10,
        "type": "nonsense_word",
        "question": "How would you pronounce: 'stribe'",
        "options": ["strib", "stryb", "strybe", "streeb"],
        "correct": 2,
        "difficulty": 3
    }
]

# Spelling Questions
SPELLING_QUESTIONS = [
    {
        "id": 1,
        "type": "correct_spelling",
        "question": "Which spelling is correct?",
        "options": ["becuase", "because", "becaus", "becose"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 2,
        "type": "correct_spelling",
        "question": "Which spelling is correct?",
        "options": ["friend", "freind", "frend", "friand"],
        "correct": 0,
        "difficulty": 1
    },
    {
        "id": 3,
        "type": "correct_spelling",
        "question": "Which spelling is correct?",
        "options": ["wierd", "weird", "wird", "weerd"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 4,
        "type": "correct_spelling",
        "question": "Which spelling is correct?",
        "options": ["recieve", "receeve", "receive", "receve"],
        "correct": 2,
        "difficulty": 3
    },
    {
        "id": 5,
        "type": "missing_letter",
        "question": "Fill in the missing letter: ne_essary",
        "options": ["s", "c", "ss", "cc"],
        "correct": 1,
        "difficulty": 3
    },
    {
        "id": 6,
        "type": "correct_spelling",
        "question": "Which spelling is correct?",
        "options": ["diffrent", "diferent", "different", "differant"],
        "correct": 2,
        "difficulty": 2
    },
    {
        "id": 7,
        "type": "correct_spelling",
        "question": "Which spelling is correct?",
        "options": ["tommorow", "tomorrow", "tomorow", "tommorrow"],
        "correct": 1,
        "difficulty": 2
    },
    {
        "id": 8,
        "type": "correct_spelling",
        "question": "Which spelling is correct?",
        "options": ["belive", "beleive", "believe", "beleave"],
        "correct": 2,
        "difficulty": 2
    },
    {
        "id": 9,
        "type": "missing_letter",
        "question": "Fill in the missing letters: occ_sion",
        "options": ["a", "e", "u", "i"],
        "correct": 0,
        "difficulty": 3
    },
    {
        "id": 10,
        "type": "correct_spelling",
        "question": "Which spelling is correct?",
        "options": ["seperate", "separete", "separate", "seprate"],
        "correct": 2,
        "difficulty": 3
    }
]

# Reading Fluency Passages (for read-aloud tasks)
READING_PASSAGES = [
    {
        "id": 1,
        "title": "The Little Bird",
        "difficulty": 1,
        "text": "A small bird sat on a tree. The bird was blue. It sang a happy song. The sun was warm. The bird flew away.",
        "word_count": 26,
        "expected_time": 15  # seconds
    },
    {
        "id": 2,
        "title": "Going to School",
        "difficulty": 1,
        "text": "Tom woke up early. He ate his breakfast. His mom drove him to school. He met his friends. They played before class started.",
        "word_count": 25,
        "expected_time": 15
    },
    {
        "id": 3,
        "title": "The Friendly Dog",
        "difficulty": 2,
        "text": "There was a friendly dog named Max who lived in a small house by the park. Every morning, Max would run and play with the children. He loved to catch balls and do tricks. All the neighbors thought Max was the best dog ever.",
        "word_count": 50,
        "expected_time": 30
    },
    {
        "id": 4,
        "title": "The Magic Garden",
        "difficulty": 2,
        "text": "Behind the old library, there was a secret garden that nobody knew about. Flowers of every color grew there, and butterflies danced in the sunlight. A young girl named Lily discovered it one summer day and visited it every afternoon to read her books.",
        "word_count": 52,
        "expected_time": 35
    },
    {
        "id": 5,
        "title": "Adventure in Space",
        "difficulty": 3,
        "text": "Captain Sarah looked through the spacecraft window at the distant stars twinkling like diamonds against the velvet darkness of space. Her crew had been traveling for six months, and tomorrow they would finally reach the mysterious planet they had been searching for. The scientists back on Earth were eagerly awaiting their discoveries.",
        "word_count": 55,
        "expected_time": 40
    }
]

# Words for Pronunciation Assessment
PRONUNCIATION_WORDS = [
    {"word": "cat", "difficulty": 1, "phonemes": ["k", "ae", "t"]},
    {"word": "dog", "difficulty": 1, "phonemes": ["d", "aw", "g"]},
    {"word": "ship", "difficulty": 1, "phonemes": ["sh", "i", "p"]},
    {"word": "think", "difficulty": 2, "phonemes": ["th", "i", "ng", "k"]},
    {"word": "splash", "difficulty": 2, "phonemes": ["s", "p", "l", "ae", "sh"]},
    {"word": "through", "difficulty": 2, "phonemes": ["th", "r", "oo"]},
    {"word": "strength", "difficulty": 3, "phonemes": ["s", "t", "r", "e", "ng", "th"]},
    {"word": "twelfth", "difficulty": 3, "phonemes": ["t", "w", "e", "l", "f", "th"]},
    {"word": "squirrel", "difficulty": 3, "phonemes": ["s", "k", "w", "er", "l"]},
    {"word": "chrysanthemum", "difficulty": 3, "phonemes": ["k", "r", "i", "s", "ae", "n", "th", "e", "m", "u", "m"]}
]


def get_phonological_questions(count: int = 10, difficulty: int = None) -> List[Dict]:
    """Get phonological awareness questions"""
    questions = PHONOLOGICAL_QUESTIONS.copy()
    if difficulty:
        questions = [q for q in questions if q["difficulty"] <= difficulty]
    random.shuffle(questions)
    return questions[:count]


def get_word_decoding_questions(count: int = 10, difficulty: int = None) -> List[Dict]:
    """Get word decoding questions"""
    questions = WORD_DECODING_QUESTIONS.copy()
    if difficulty:
        questions = [q for q in questions if q["difficulty"] <= difficulty]
    random.shuffle(questions)
    return questions[:count]


def get_spelling_questions(count: int = 10, difficulty: int = None) -> List[Dict]:
    """Get spelling questions"""
    questions = SPELLING_QUESTIONS.copy()
    if difficulty:
        questions = [q for q in questions if q["difficulty"] <= difficulty]
    random.shuffle(questions)
    return questions[:count]


def get_reading_passage(difficulty: int = 2) -> Dict:
    """Get a reading passage for fluency assessment"""
    passages = [p for p in READING_PASSAGES if p["difficulty"] == difficulty]
    if not passages:
        passages = READING_PASSAGES
    return random.choice(passages)


def get_pronunciation_words(count: int = 10, difficulty: int = None) -> List[Dict]:
    """Get words for pronunciation assessment"""
    words = PRONUNCIATION_WORDS.copy()
    if difficulty:
        words = [w for w in words if w["difficulty"] <= difficulty]
    random.shuffle(words)
    return words[:count]


def calculate_quiz_score(questions: List[Dict], answers: List[Dict]) -> Dict:
    """Calculate score from quiz answers"""
    correct = 0
    results = []
    
    for answer in answers:
        question_id = answer.get("question_id")
        user_answer = answer.get("answer")
        
        # Find the question
        question = next((q for q in questions if q["id"] == question_id), None)
        
        if question:
            is_correct = user_answer == question["correct"]
            if is_correct:
                correct += 1
            results.append({
                "question_id": question_id,
                "user_answer": user_answer,
                "correct_answer": question["correct"],
                "is_correct": is_correct
            })
    
    total = len(questions)
    score = (correct / total * 100) if total > 0 else 0
    
    return {
        "score": round(score, 2),
        "correct": correct,
        "total": total,
        "results": results
    }
