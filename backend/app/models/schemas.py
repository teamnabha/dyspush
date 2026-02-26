from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    STUDENT = "student"
    PARENT = "parent"
    TEACHER = "teacher"
    ADMIN = "admin"

class RiskLevel(str, Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"

# User Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=2)
    role: UserRole = UserRole.STUDENT
    age: Optional[int] = None
    grade: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    role: UserRole
    age: Optional[int]
    grade: Optional[str]
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    age: Optional[int] = None
    grade: Optional[str] = None

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# Assessment Schemas
class AssessmentCreate(BaseModel):
    pass

class ModuleResultCreate(BaseModel):
    module_type: str
    score: float
    max_score: float = 100.0
    time_taken: Optional[int] = None
    responses: Optional[str] = None
    audio_file_path: Optional[str] = None

class ModuleResultResponse(BaseModel):
    id: int
    module_type: str
    score: float
    max_score: float
    time_taken: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True

class AssessmentResponse(BaseModel):
    id: int
    user_id: int
    overall_score: float
    risk_level: RiskLevel
    phonological_score: float
    reading_fluency_score: float
    word_decoding_score: float
    spelling_score: float
    pronunciation_score: float
    reading_speed_wpm: Optional[float]
    error_rate: Optional[float]
    is_complete: bool
    started_at: datetime
    completed_at: Optional[datetime]
    report_summary: Optional[str]
    recommendations: Optional[str]
    
    class Config:
        from_attributes = True

class AssessmentDetail(AssessmentResponse):
    module_results: List[ModuleResultResponse] = []

# Audio Analysis Schemas
class AudioAnalysisRequest(BaseModel):
    assessment_id: int
    module_type: str
    expected_text: Optional[str] = None

class AudioAnalysisResponse(BaseModel):
    score: float
    reading_speed_wpm: Optional[float]
    error_rate: Optional[float]
    pause_count: Optional[int]
    pronunciation_clarity: Optional[float]
    analysis_details: dict

# Quiz/Test Schemas
class QuizQuestion(BaseModel):
    id: int
    question: str
    options: List[str]
    correct_answer: int
    question_type: str

class QuizSubmission(BaseModel):
    assessment_id: int
    module_type: str
    answers: List[dict]  # [{"question_id": 1, "answer": 0}, ...]
    time_taken: int

class QuizResult(BaseModel):
    score: float
    correct_answers: int
    total_questions: int
    details: List[dict]

# Learning Activity Schemas
class LearningActivityResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    activity_type: str
    difficulty_level: int
    target_skill: Optional[str]
    
    class Config:
        from_attributes = True

class UserProgressResponse(BaseModel):
    id: int
    activity_id: int
    score: float
    completed: bool
    attempts: int
    
    class Config:
        from_attributes = True

# Support Schemas
class SupportTicketCreate(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str

class SupportTicketResponse(BaseModel):
    id: int
    name: str
    email: str
    subject: str
    message: str
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# Report Schemas
class ReportRequest(BaseModel):
    assessment_id: int

class ReportResponse(BaseModel):
    assessment: AssessmentResponse
    detailed_analysis: dict
    recommendations: List[str]
    generated_at: datetime

# Dashboard Stats
class DashboardStats(BaseModel):
    total_assessments: int
    average_score: float
    risk_distribution: dict
    recent_assessments: List[AssessmentResponse]
    improvement_trend: Optional[List[dict]] = None

# Relationship Schemas
class LinkChildRequest(BaseModel):
    child_email: str

class LinkStudentRequest(BaseModel):
    student_email: str
