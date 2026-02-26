from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Text, Float, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum

from app.core.database import Base

class UserRole(str, enum.Enum):
    STUDENT = "student"
    PARENT = "parent"
    TEACHER = "teacher"
    ADMIN = "admin"

class RiskLevel(str, enum.Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(SQLEnum(UserRole), default=UserRole.STUDENT)
    age = Column(Integer, nullable=True)
    grade = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    assessments = relationship("Assessment", back_populates="user")
    children = relationship("ParentChild", foreign_keys="ParentChild.parent_id", back_populates="parent")
    parents = relationship("ParentChild", foreign_keys="ParentChild.child_id", back_populates="child")
    teacher_students = relationship("TeacherStudent", foreign_keys="TeacherStudent.teacher_id", back_populates="teacher")
    student_teachers = relationship("TeacherStudent", foreign_keys="TeacherStudent.student_id", back_populates="student")

class ParentChild(Base):
    __tablename__ = "parent_child"
    
    id = Column(Integer, primary_key=True, index=True)
    parent_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    child_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    parent = relationship("User", foreign_keys=[parent_id], back_populates="children")
    child = relationship("User", foreign_keys=[child_id], back_populates="parents")

class TeacherStudent(Base):
    __tablename__ = "teacher_student"
    
    id = Column(Integer, primary_key=True, index=True)
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    teacher = relationship("User", foreign_keys=[teacher_id], back_populates="teacher_students")
    student = relationship("User", foreign_keys=[student_id], back_populates="student_teachers")

class Assessment(Base):
    __tablename__ = "assessments"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Overall scores
    overall_score = Column(Float, default=0.0)
    risk_level = Column(SQLEnum(RiskLevel), default=RiskLevel.LOW)
    
    # Sub-scores
    phonological_score = Column(Float, default=0.0)
    reading_fluency_score = Column(Float, default=0.0)
    word_decoding_score = Column(Float, default=0.0)
    spelling_score = Column(Float, default=0.0)
    pronunciation_score = Column(Float, default=0.0)
    
    # Detailed metrics
    reading_speed_wpm = Column(Float, nullable=True)
    error_rate = Column(Float, nullable=True)
    pause_frequency = Column(Float, nullable=True)
    pronunciation_clarity = Column(Float, nullable=True)
    
    # Status
    is_complete = Column(Boolean, default=False)
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    # AI-generated report
    report_summary = Column(Text, nullable=True)
    recommendations = Column(Text, nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="assessments")
    module_results = relationship("ModuleResult", back_populates="assessment")

class ModuleResult(Base):
    __tablename__ = "module_results"
    
    id = Column(Integer, primary_key=True, index=True)
    assessment_id = Column(Integer, ForeignKey("assessments.id"), nullable=False)
    module_type = Column(String(50), nullable=False)  # phonological, reading, spelling, etc.
    
    # Results
    score = Column(Float, default=0.0)
    max_score = Column(Float, default=100.0)
    time_taken = Column(Integer, nullable=True)  # seconds
    
    # Raw data
    responses = Column(Text, nullable=True)  # JSON string of responses
    audio_file_path = Column(String(500), nullable=True)
    
    # Analysis
    analysis_data = Column(Text, nullable=True)  # JSON string of analysis
    
    created_at = Column(DateTime, default=datetime.utcnow)
    
    assessment = relationship("Assessment", back_populates="module_results")

class LearningActivity(Base):
    __tablename__ = "learning_activities"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    activity_type = Column(String(50), nullable=False)  # phonological, reading, spelling, etc.
    difficulty_level = Column(Integer, default=1)  # 1-5
    content = Column(Text, nullable=False)  # JSON string of activity content
    target_skill = Column(String(100), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class UserProgress(Base):
    __tablename__ = "user_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    activity_id = Column(Integer, ForeignKey("learning_activities.id"), nullable=False)
    score = Column(Float, default=0.0)
    completed = Column(Boolean, default=False)
    attempts = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class SupportTicket(Base):
    __tablename__ = "support_tickets"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False)
    subject = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String(50), default="open")  # open, in_progress, resolved
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
