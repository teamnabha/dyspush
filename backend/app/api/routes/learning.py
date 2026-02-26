from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional
import json

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import LearningActivity, UserProgress, Assessment
from app.models.schemas import LearningActivityResponse, UserProgressResponse

router = APIRouter(prefix="/learning", tags=["Learning Activities"])

# Sample learning activities
LEARNING_ACTIVITIES = [
    {
        "id": 1,
        "title": "Rhyme Time",
        "description": "Practice identifying words that rhyme through fun matching games.",
        "activity_type": "phonological",
        "difficulty_level": 1,
        "target_skill": "rhyme_recognition",
        "content": json.dumps({
            "type": "matching",
            "pairs": [
                {"word": "cat", "rhyme": "hat"},
                {"word": "dog", "rhyme": "log"},
                {"word": "sun", "rhyme": "fun"},
                {"word": "tree", "rhyme": "bee"}
            ]
        })
    },
    {
        "id": 2,
        "title": "Sound Detective",
        "description": "Find words that start with the same sound.",
        "activity_type": "phonological",
        "difficulty_level": 1,
        "target_skill": "initial_sounds",
        "content": json.dumps({
            "type": "grouping",
            "target_sound": "s",
            "words": ["sun", "cat", "soap", "ball", "sing", "mouse"]
        })
    },
    {
        "id": 3,
        "title": "Syllable Counter",
        "description": "Clap and count syllables in words.",
        "activity_type": "phonological",
        "difficulty_level": 2,
        "target_skill": "syllable_awareness",
        "content": json.dumps({
            "type": "counting",
            "words": [
                {"word": "cat", "syllables": 1},
                {"word": "rabbit", "syllables": 2},
                {"word": "elephant", "syllables": 3},
                {"word": "caterpillar", "syllables": 4}
            ]
        })
    },
    {
        "id": 4,
        "title": "Speed Reader",
        "description": "Practice reading simple sentences quickly and accurately.",
        "activity_type": "reading_fluency",
        "difficulty_level": 1,
        "target_skill": "reading_speed",
        "content": json.dumps({
            "type": "timed_reading",
            "sentences": [
                "The cat sat on the mat.",
                "I like to play in the sun.",
                "The dog ran to the park.",
                "We went to the big store."
            ]
        })
    },
    {
        "id": 5,
        "title": "Word Builder",
        "description": "Build words from individual sounds and letters.",
        "activity_type": "word_decoding",
        "difficulty_level": 2,
        "target_skill": "phoneme_blending",
        "content": json.dumps({
            "type": "building",
            "exercises": [
                {"sounds": ["c", "a", "t"], "word": "cat"},
                {"sounds": ["sh", "i", "p"], "word": "ship"},
                {"sounds": ["b", "l", "a", "ck"], "word": "black"}
            ]
        })
    },
    {
        "id": 6,
        "title": "Spelling Patterns",
        "description": "Learn common spelling patterns and word families.",
        "activity_type": "spelling",
        "difficulty_level": 2,
        "target_skill": "spelling_patterns",
        "content": json.dumps({
            "type": "word_families",
            "families": [
                {"pattern": "-at", "words": ["cat", "hat", "bat", "mat", "sat"]},
                {"pattern": "-ing", "words": ["sing", "ring", "king", "wing", "thing"]},
                {"pattern": "-ight", "words": ["light", "night", "right", "sight", "bright"]}
            ]
        })
    },
    {
        "id": 7,
        "title": "Tongue Twisters",
        "description": "Fun tongue twisters to practice clear pronunciation.",
        "activity_type": "pronunciation",
        "difficulty_level": 2,
        "target_skill": "articulation",
        "content": json.dumps({
            "type": "read_aloud",
            "phrases": [
                "She sells seashells by the seashore.",
                "Peter Piper picked a peck of pickled peppers.",
                "Red lorry, yellow lorry.",
                "How much wood would a woodchuck chuck?"
            ]
        })
    },
    {
        "id": 8,
        "title": "Story Time",
        "description": "Read along with short stories to improve fluency.",
        "activity_type": "reading_fluency",
        "difficulty_level": 2,
        "target_skill": "comprehension",
        "content": json.dumps({
            "type": "story",
            "title": "The Friendly Lion",
            "text": "Once upon a time, there was a friendly lion named Leo. Leo lived in a big zoo. Every day, children came to see him. Leo loved to play and make the children laugh. He was the happiest lion in the world.",
            "questions": [
                {"q": "Where did Leo live?", "a": "In a zoo"},
                {"q": "What did Leo love to do?", "a": "Play and make children laugh"}
            ]
        })
    }
]

@router.get("/activities", response_model=List[dict])
async def get_learning_activities(
    activity_type: Optional[str] = None,
    difficulty: Optional[int] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get available learning activities"""
    activities = LEARNING_ACTIVITIES.copy()
    
    if activity_type:
        activities = [a for a in activities if a["activity_type"] == activity_type]
    
    if difficulty:
        activities = [a for a in activities if a["difficulty_level"] <= difficulty]
    
    return activities

@router.get("/activities/{activity_id}")
async def get_activity(
    activity_id: int,
    current_user: dict = Depends(get_current_user)
):
    """Get a specific learning activity"""
    activity = next((a for a in LEARNING_ACTIVITIES if a["id"] == activity_id), None)
    
    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found")
    
    return activity

@router.get("/recommendations")
async def get_recommendations(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get personalized activity recommendations based on assessment results"""
    # Get latest assessment
    result = await db.execute(
        select(Assessment)
        .where(Assessment.user_id == current_user["user_id"])
        .where(Assessment.is_complete == True)
        .order_by(Assessment.completed_at.desc())
        .limit(1)
    )
    assessment = result.scalar_one_or_none()
    
    if not assessment:
        # No assessment, return beginner activities
        return {
            "message": "Complete an assessment to get personalized recommendations",
            "activities": [a for a in LEARNING_ACTIVITIES if a["difficulty_level"] == 1][:4]
        }
    
    # Find weak areas and recommend activities
    weak_areas = []
    if assessment.phonological_score < 70:
        weak_areas.append("phonological")
    if assessment.reading_fluency_score < 70:
        weak_areas.append("reading_fluency")
    if assessment.word_decoding_score < 70:
        weak_areas.append("word_decoding")
    if assessment.spelling_score < 70:
        weak_areas.append("spelling")
    if assessment.pronunciation_score < 70:
        weak_areas.append("pronunciation")
    
    # Get recommended activities
    if weak_areas:
        recommended = [a for a in LEARNING_ACTIVITIES if a["activity_type"] in weak_areas]
    else:
        # All scores good, recommend advanced activities
        recommended = [a for a in LEARNING_ACTIVITIES if a["difficulty_level"] >= 2]
    
    # Parse recommendations from assessment
    recommendations_text = []
    if assessment.recommendations:
        try:
            recommendations_text = json.loads(assessment.recommendations)
        except:
            pass
    
    return {
        "risk_level": assessment.risk_level.value,
        "weak_areas": weak_areas,
        "text_recommendations": recommendations_text,
        "activities": recommended[:6]
    }

@router.post("/activities/{activity_id}/complete")
async def complete_activity(
    activity_id: int,
    score: float = 0,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Record activity completion"""
    # Check if activity exists
    activity = next((a for a in LEARNING_ACTIVITIES if a["id"] == activity_id), None)
    if not activity:
        raise HTTPException(status_code=404, detail="Activity not found")
    
    # Check for existing progress
    result = await db.execute(
        select(UserProgress)
        .where(UserProgress.user_id == current_user["user_id"])
        .where(UserProgress.activity_id == activity_id)
    )
    progress = result.scalar_one_or_none()
    
    if progress:
        progress.attempts += 1
        progress.score = max(progress.score, score)
        progress.completed = True
    else:
        progress = UserProgress(
            user_id=current_user["user_id"],
            activity_id=activity_id,
            score=score,
            completed=True,
            attempts=1
        )
        db.add(progress)
    
    await db.commit()
    
    return {"message": "Activity completed", "score": score}

@router.get("/progress")
async def get_progress(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's learning progress"""
    result = await db.execute(
        select(UserProgress)
        .where(UserProgress.user_id == current_user["user_id"])
    )
    progress_records = result.scalars().all()
    
    completed_activities = len([p for p in progress_records if p.completed])
    total_activities = len(LEARNING_ACTIVITIES)
    
    return {
        "completed_activities": completed_activities,
        "total_activities": total_activities,
        "completion_rate": round((completed_activities / total_activities) * 100, 2) if total_activities > 0 else 0,
        "progress_details": [
            {
                "activity_id": p.activity_id,
                "score": p.score,
                "completed": p.completed,
                "attempts": p.attempts
            }
            for p in progress_records
        ]
    }
