from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from typing import List, Optional
from datetime import datetime
import os
import json
import aiofiles

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.models import Assessment, ModuleResult, User, RiskLevel
from app.models.schemas import (
    AssessmentCreate, AssessmentResponse, AssessmentDetail,
    ModuleResultCreate, ModuleResultResponse, QuizSubmission, QuizResult
)
from app.ml.audio_analyzer import AudioAnalyzer, DyslexiaRiskCalculator, generate_report_summary
from app.ml.screening_content import (
    get_phonological_questions, get_word_decoding_questions,
    get_spelling_questions, get_reading_passage, get_pronunciation_words,
    calculate_quiz_score, PHONOLOGICAL_QUESTIONS, WORD_DECODING_QUESTIONS, SPELLING_QUESTIONS
)

router = APIRouter(prefix="/assessments", tags=["Assessments"])
audio_analyzer = AudioAnalyzer()
risk_calculator = DyslexiaRiskCalculator()

@router.post("/start", response_model=AssessmentResponse)
async def start_assessment(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Start a new assessment"""
    new_assessment = Assessment(
        user_id=current_user["user_id"],
        started_at=datetime.utcnow()
    )
    
    db.add(new_assessment)
    await db.commit()
    await db.refresh(new_assessment)
    
    return AssessmentResponse.model_validate(new_assessment)

@router.get("/current", response_model=Optional[AssessmentResponse])
async def get_current_assessment(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get current incomplete assessment"""
    result = await db.execute(
        select(Assessment)
        .where(Assessment.user_id == current_user["user_id"])
        .where(Assessment.is_complete == False)
        .order_by(Assessment.started_at.desc())
    )
    assessment = result.scalar_one_or_none()
    
    if not assessment:
        return None
    
    return AssessmentResponse.model_validate(assessment)

@router.get("/history", response_model=List[AssessmentResponse])
async def get_assessment_history(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    limit: int = 10
):
    """Get assessment history"""
    result = await db.execute(
        select(Assessment)
        .where(Assessment.user_id == current_user["user_id"])
        .where(Assessment.is_complete == True)
        .order_by(Assessment.completed_at.desc())
        .limit(limit)
    )
    assessments = result.scalars().all()
    
    return [AssessmentResponse.model_validate(a) for a in assessments]

@router.get("/{assessment_id}", response_model=AssessmentDetail)
async def get_assessment(
    assessment_id: int,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get assessment details"""
    result = await db.execute(
        select(Assessment)
        .options(selectinload(Assessment.module_results))
        .where(Assessment.id == assessment_id)
    )
    assessment = result.scalar_one_or_none()
    
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
    
    # Check authorization
    if assessment.user_id != current_user["user_id"] and current_user["role"] not in ["admin", "teacher", "parent"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return AssessmentDetail.model_validate(assessment)

@router.post("/{assessment_id}/complete", response_model=AssessmentResponse)
async def complete_assessment(
    assessment_id: int,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Complete an assessment and calculate final scores"""
    result = await db.execute(
        select(Assessment)
        .options(selectinload(Assessment.module_results))
        .where(Assessment.id == assessment_id)
    )
    assessment = result.scalar_one_or_none()
    
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
    
    if assessment.user_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Calculate sub-scores from module results
    module_scores = {}
    for mr in assessment.module_results:
        module_scores[mr.module_type] = mr.score
    
    # Set scores with defaults
    assessment.phonological_score = module_scores.get("phonological", 50)
    assessment.reading_fluency_score = module_scores.get("reading_fluency", 50)
    assessment.word_decoding_score = module_scores.get("word_decoding", 50)
    assessment.spelling_score = module_scores.get("spelling", 50)
    assessment.pronunciation_score = module_scores.get("pronunciation", 50)
    
    # Calculate overall risk
    scores = {
        "phonological_score": assessment.phonological_score,
        "reading_fluency_score": assessment.reading_fluency_score,
        "word_decoding_score": assessment.word_decoding_score,
        "spelling_score": assessment.spelling_score,
        "pronunciation_score": assessment.pronunciation_score
    }
    
    risk_result = risk_calculator.calculate_risk(scores)
    
    assessment.overall_score = risk_result["overall_score"]
    assessment.risk_level = RiskLevel(risk_result["risk_level"])
    
    # Generate recommendations
    recommendations = risk_calculator.generate_recommendations(risk_result)
    assessment.recommendations = json.dumps(recommendations)
    
    # Generate report summary
    assessment_data = {
        "overall_score": assessment.overall_score,
        "risk_level": assessment.risk_level.value,
        "phonological_score": assessment.phonological_score,
        "reading_fluency_score": assessment.reading_fluency_score,
        "word_decoding_score": assessment.word_decoding_score,
        "spelling_score": assessment.spelling_score,
        "pronunciation_score": assessment.pronunciation_score
    }
    assessment.report_summary = generate_report_summary(assessment_data)
    
    assessment.is_complete = True
    assessment.completed_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(assessment)
    
    return AssessmentResponse.model_validate(assessment)

# Quiz/Question endpoints
@router.get("/questions/phonological")
async def get_phonological_test(difficulty: int = 2):
    """Get phonological awareness questions"""
    questions = get_phonological_questions(10, difficulty)
    # Remove correct answers from response
    return [{k: v for k, v in q.items() if k != "correct"} for q in questions]

@router.get("/questions/word-decoding")
async def get_word_decoding_test(difficulty: int = 2):
    """Get word decoding questions"""
    questions = get_word_decoding_questions(10, difficulty)
    return [{k: v for k, v in q.items() if k != "correct"} for q in questions]

@router.get("/questions/spelling")
async def get_spelling_test(difficulty: int = 2):
    """Get spelling questions"""
    questions = get_spelling_questions(10, difficulty)
    return [{k: v for k, v in q.items() if k != "correct"} for q in questions]

@router.get("/reading/passage")
async def get_reading_test(difficulty: int = 2):
    """Get reading passage for fluency test"""
    return get_reading_passage(difficulty)

@router.get("/pronunciation/words")
async def get_pronunciation_test(difficulty: int = 2):
    """Get words for pronunciation test"""
    return get_pronunciation_words(10, difficulty)

# Submit quiz answers
@router.post("/{assessment_id}/submit/phonological", response_model=QuizResult)
async def submit_phonological(
    assessment_id: int,
    submission: QuizSubmission,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Submit phonological awareness quiz answers"""
    result = calculate_quiz_score(PHONOLOGICAL_QUESTIONS, submission.answers)
    
    # Save module result
    module_result = ModuleResult(
        assessment_id=assessment_id,
        module_type="phonological",
        score=result["score"],
        max_score=100,
        time_taken=submission.time_taken,
        responses=json.dumps(submission.answers),
        analysis_data=json.dumps(result)
    )
    
    db.add(module_result)
    await db.commit()
    
    return QuizResult(
        score=result["score"],
        correct_answers=result["correct"],
        total_questions=result["total"],
        details=result["results"]
    )

@router.post("/{assessment_id}/submit/word-decoding", response_model=QuizResult)
async def submit_word_decoding(
    assessment_id: int,
    submission: QuizSubmission,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Submit word decoding quiz answers"""
    result = calculate_quiz_score(WORD_DECODING_QUESTIONS, submission.answers)
    
    module_result = ModuleResult(
        assessment_id=assessment_id,
        module_type="word_decoding",
        score=result["score"],
        max_score=100,
        time_taken=submission.time_taken,
        responses=json.dumps(submission.answers),
        analysis_data=json.dumps(result)
    )
    
    db.add(module_result)
    await db.commit()
    
    return QuizResult(
        score=result["score"],
        correct_answers=result["correct"],
        total_questions=result["total"],
        details=result["results"]
    )

@router.post("/{assessment_id}/submit/spelling", response_model=QuizResult)
async def submit_spelling(
    assessment_id: int,
    submission: QuizSubmission,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Submit spelling quiz answers"""
    result = calculate_quiz_score(SPELLING_QUESTIONS, submission.answers)
    
    module_result = ModuleResult(
        assessment_id=assessment_id,
        module_type="spelling",
        score=result["score"],
        max_score=100,
        time_taken=submission.time_taken,
        responses=json.dumps(submission.answers),
        analysis_data=json.dumps(result)
    )
    
    db.add(module_result)
    await db.commit()
    
    return QuizResult(
        score=result["score"],
        correct_answers=result["correct"],
        total_questions=result["total"],
        details=result["results"]
    )

# Audio upload and analysis
@router.post("/{assessment_id}/upload/audio")
async def upload_audio(
    assessment_id: int,
    module_type: str = Form(...),
    expected_text: str = Form(None),
    audio: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Upload and analyze audio recording"""
    # Verify assessment
    result = await db.execute(
        select(Assessment).where(Assessment.id == assessment_id)
    )
    assessment = result.scalar_one_or_none()
    
    if not assessment or assessment.user_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Save audio file
    upload_dir = os.path.join(settings.UPLOAD_DIR, str(current_user["user_id"]))
    os.makedirs(upload_dir, exist_ok=True)
    
    file_path = os.path.join(upload_dir, f"{assessment_id}_{module_type}_{datetime.now().timestamp()}.webm")
    
    async with aiofiles.open(file_path, "wb") as f:
        content = await audio.read()
        await f.write(content)
    
    # Analyze audio
    analysis = audio_analyzer.analyze_audio(file_path, expected_text)
    
    # Calculate score based on module type
    if module_type == "reading_fluency":
        score = analysis.get("fluency_score", 50)
    elif module_type == "pronunciation":
        score = analysis.get("pronunciation_score", 50)
    else:
        score = analysis.get("overall_audio_score", 50)
    
    # Save module result
    module_result = ModuleResult(
        assessment_id=assessment_id,
        module_type=module_type,
        score=score,
        audio_file_path=file_path,
        analysis_data=json.dumps({
            "reading_metrics": analysis.get("reading_metrics", {}),
            "speech_analysis": analysis.get("speech_analysis", {}),
            "pronunciation_score": analysis.get("pronunciation_score", 50),
            "fluency_score": analysis.get("fluency_score", 50)
        })
    )
    
    db.add(module_result)
    await db.commit()
    
    return {
        "success": True,
        "score": score,
        "analysis": {
            "pronunciation_score": analysis.get("pronunciation_score", 50),
            "fluency_score": analysis.get("fluency_score", 50),
            "reading_speed_wpm": analysis.get("reading_metrics", {}).get("words_per_minute", 0),
            "duration": analysis.get("duration", 0)
        }
    }
