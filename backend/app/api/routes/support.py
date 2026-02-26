from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import SupportTicket
from app.models.schemas import SupportTicketCreate, SupportTicketResponse

router = APIRouter(prefix="/support", tags=["Support"])

# FAQ Content
FAQ_CONTENT = [
    {
        "id": 1,
        "question": "What is dyslexia?",
        "answer": "Dyslexia is a learning difference that primarily affects reading and language processing skills. It is neurological in origin and is characterized by difficulties with accurate and/or fluent word recognition, poor spelling, and decoding abilities. Dyslexia is not related to intelligence - many people with dyslexia are highly intelligent and creative."
    },
    {
        "id": 2,
        "question": "How does this screening tool work?",
        "answer": "Our screening tool assesses five key areas related to dyslexia: phonological awareness, reading fluency, word decoding, spelling patterns, and pronunciation. Through interactive quizzes and audio-based reading tasks, we analyze various indicators and provide a risk assessment. This is a screening tool, not a diagnostic test - it helps identify if further evaluation may be beneficial."
    },
    {
        "id": 3,
        "question": "Is this screening a diagnosis?",
        "answer": "No, this screening is not a formal diagnosis. It is designed to identify potential indicators of dyslexia and provide guidance on whether a comprehensive evaluation by a qualified professional (such as an educational psychologist or learning specialist) may be beneficial. Only a qualified professional can provide a formal diagnosis."
    },
    {
        "id": 4,
        "question": "What age is this screening appropriate for?",
        "answer": "This screening is designed for children ages 6 and up, as well as adults who suspect they may have dyslexia. For younger children (under 6), early literacy development varies widely, and screening results may be less reliable. We recommend consulting with an early childhood specialist for younger children."
    },
    {
        "id": 5,
        "question": "How long does the screening take?",
        "answer": "The complete screening typically takes 20-30 minutes to complete. You can take breaks between modules if needed, and your progress will be saved. We recommend completing the screening in a quiet environment without distractions."
    },
    {
        "id": 6,
        "question": "What do the risk levels mean?",
        "answer": "LOW risk means the screening did not identify significant indicators of dyslexia. MODERATE risk suggests some areas of concern that may benefit from monitoring or targeted support. HIGH risk indicates stronger indicators that warrant a comprehensive evaluation by a qualified professional."
    },
    {
        "id": 7,
        "question": "Can dyslexia be cured?",
        "answer": "Dyslexia is a lifelong condition, but with appropriate support and intervention, individuals with dyslexia can develop effective strategies and become successful readers and learners. Early identification and evidence-based instruction are key to helping those with dyslexia reach their full potential."
    },
    {
        "id": 8,
        "question": "What support is available for dyslexia?",
        "answer": "Support options include specialized reading instruction (such as Orton-Gillingham based approaches), classroom accommodations (extra time, audio books, assistive technology), tutoring with trained specialists, and various assistive technologies. Our learning activities section provides exercises to help strengthen specific skills."
    },
    {
        "id": 9,
        "question": "Is my data secure?",
        "answer": "Yes, we take data privacy seriously. All assessment data is encrypted and stored securely. We do not share personal information with third parties. Audio recordings are used only for analysis and can be deleted upon request. Please see our privacy policy for more details."
    },
    {
        "id": 10,
        "question": "How can I help my child with dyslexia?",
        "answer": "Key ways to support a child with dyslexia include: reading aloud together daily, being patient and encouraging, focusing on their strengths, working with their school to get appropriate accommodations, considering professional tutoring, and using our recommended learning activities. Remember that with the right support, children with dyslexia can thrive."
    }
]

# Dyslexia Information Content
DYSLEXIA_INFO = {
    "what_is_dyslexia": {
        "title": "What is Dyslexia?",
        "content": """
Dyslexia is a specific learning disability that is neurological in origin. It is characterized by difficulties with accurate and/or fluent word recognition and by poor spelling and decoding abilities.

**Key Points:**
- Dyslexia affects approximately 15-20% of the population
- It occurs across all levels of intelligence
- It is not caused by vision problems or lack of education
- It often runs in families (genetic component)
- With proper support, people with dyslexia can become excellent readers

**Common Signs:**
- Difficulty learning to read despite normal intelligence
- Problems with spelling and writing
- Trouble with rhyming words
- Difficulty learning sequences (alphabet, days of week)
- Slow reading speed
- Avoiding reading aloud
- Difficulty with word retrieval
        """.strip()
    },
    "how_screening_works": {
        "title": "How Our Screening Works",
        "content": """
Our comprehensive screening assesses five key areas that research has shown are related to dyslexia:

**1. Phonological Awareness**
The ability to recognize and manipulate sounds in language. This includes identifying rhymes, breaking words into sounds, and blending sounds together.

**2. Reading Fluency**
How smoothly and accurately one reads connected text. We measure reading speed, accuracy, and expression through read-aloud tasks.

**3. Word Decoding**
The ability to sound out unfamiliar words using knowledge of letter-sound relationships and spelling patterns.

**4. Spelling Patterns**
Understanding of common spelling rules and patterns in English, including recognition of correctly spelled words.

**5. Pronunciation**
Clarity and accuracy of speech when reading words aloud, analyzed through audio recording technology.

**The Process:**
1. Complete interactive quizzes for each skill area
2. Read passages aloud for fluency analysis
3. Our AI analyzes your responses and audio
4. Receive a comprehensive risk assessment
5. Get personalized recommendations
        """.strip()
    },
    "getting_help": {
        "title": "Getting Help",
        "content": """
If the screening indicates a moderate or high risk for dyslexia, here are recommended next steps:

**Immediate Actions:**
1. Consult with your child's teacher about classroom observations
2. Request a formal evaluation from your school district
3. Consider a private evaluation by an educational psychologist

**Finding Professionals:**
- Learning Disability Specialists
- Educational Psychologists
- Reading Specialists/Tutors trained in dyslexia
- Speech-Language Pathologists

**Effective Interventions:**
- Structured Literacy approaches (Orton-Gillingham based)
- Multisensory teaching methods
- One-on-one or small group instruction
- Assistive technology (text-to-speech, audiobooks)

**School Accommodations:**
- Extended time on tests
- Audio versions of textbooks
- Use of computers for writing
- Reduced copying from board
- Preferential seating

**Resources:**
- International Dyslexia Association
- Learning Disabilities Association
- Understood.org
- Local dyslexia support groups
        """.strip()
    }
}

@router.get("/faq")
async def get_faq():
    """Get frequently asked questions"""
    return FAQ_CONTENT

@router.get("/info")
async def get_info():
    """Get dyslexia information content"""
    return DYSLEXIA_INFO

@router.get("/info/{section}")
async def get_info_section(section: str):
    """Get specific information section"""
    if section not in DYSLEXIA_INFO:
        raise HTTPException(status_code=404, detail="Section not found")
    return DYSLEXIA_INFO[section]

@router.post("/contact", response_model=SupportTicketResponse)
async def submit_contact(
    ticket: SupportTicketCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[dict] = None
):
    """Submit a support/contact request"""
    user_id = current_user["user_id"] if current_user else None
    
    new_ticket = SupportTicket(
        user_id=user_id,
        name=ticket.name,
        email=ticket.email,
        subject=ticket.subject,
        message=ticket.message
    )
    
    db.add(new_ticket)
    await db.commit()
    await db.refresh(new_ticket)
    
    return SupportTicketResponse.model_validate(new_ticket)

@router.get("/tickets")
async def get_tickets(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get support tickets (admin only)"""
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.execute(
        select(SupportTicket).order_by(SupportTicket.created_at.desc())
    )
    tickets = result.scalars().all()
    
    return [SupportTicketResponse.model_validate(t) for t in tickets]
