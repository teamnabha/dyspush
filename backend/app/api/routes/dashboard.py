from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Assessment, ParentChild, TeacherStudent, UserRole, RiskLevel
from app.models.schemas import (
    UserResponse, DashboardStats, AssessmentResponse,
    LinkChildRequest, LinkStudentRequest
)

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get dashboard statistics for current user"""
    user_id = current_user["user_id"]
    role = current_user["role"]
    
    # Determine which user IDs to include in stats
    if role == "admin":
        # Admin sees all assessments
        user_filter = True
    elif role == "teacher":
        # Teacher sees their students' assessments
        result = await db.execute(
            select(TeacherStudent.student_id).where(TeacherStudent.teacher_id == user_id)
        )
        student_ids = [r[0] for r in result.fetchall()]
        student_ids.append(user_id)
        user_filter = Assessment.user_id.in_(student_ids)
    elif role == "parent":
        # Parent sees their children's assessments
        result = await db.execute(
            select(ParentChild.child_id).where(ParentChild.parent_id == user_id)
        )
        child_ids = [r[0] for r in result.fetchall()]
        child_ids.append(user_id)
        user_filter = Assessment.user_id.in_(child_ids)
    else:
        # Student sees only their own
        user_filter = Assessment.user_id == user_id
    
    # Get total assessments
    if role == "admin":
        total_result = await db.execute(
            select(func.count(Assessment.id)).where(Assessment.is_complete == True)
        )
    else:
        total_result = await db.execute(
            select(func.count(Assessment.id))
            .where(Assessment.is_complete == True)
            .where(user_filter)
        )
    total_assessments = total_result.scalar() or 0
    
    # Get average score
    if role == "admin":
        avg_result = await db.execute(
            select(func.avg(Assessment.overall_score)).where(Assessment.is_complete == True)
        )
    else:
        avg_result = await db.execute(
            select(func.avg(Assessment.overall_score))
            .where(Assessment.is_complete == True)
            .where(user_filter)
        )
    average_score = round(avg_result.scalar() or 0, 2)
    
    # Get risk distribution
    risk_dist = {"low": 0, "moderate": 0, "high": 0}
    for level in RiskLevel:
        if role == "admin":
            count_result = await db.execute(
                select(func.count(Assessment.id))
                .where(Assessment.is_complete == True)
                .where(Assessment.risk_level == level)
            )
        else:
            count_result = await db.execute(
                select(func.count(Assessment.id))
                .where(Assessment.is_complete == True)
                .where(Assessment.risk_level == level)
                .where(user_filter)
            )
        risk_dist[level.value] = count_result.scalar() or 0
    
    # Get recent assessments
    if role == "admin":
        recent_result = await db.execute(
            select(Assessment)
            .where(Assessment.is_complete == True)
            .order_by(Assessment.completed_at.desc())
            .limit(5)
        )
    else:
        recent_result = await db.execute(
            select(Assessment)
            .where(Assessment.is_complete == True)
            .where(user_filter)
            .order_by(Assessment.completed_at.desc())
            .limit(5)
        )
    recent_assessments = recent_result.scalars().all()
    
    # Calculate improvement trend for student
    improvement_trend = None
    if role == "student":
        trend_result = await db.execute(
            select(Assessment)
            .where(Assessment.user_id == user_id)
            .where(Assessment.is_complete == True)
            .order_by(Assessment.completed_at.asc())
            .limit(10)
        )
        trend_assessments = trend_result.scalars().all()
        if len(trend_assessments) > 1:
            improvement_trend = [
                {
                    "date": a.completed_at.isoformat() if a.completed_at else None,
                    "score": a.overall_score
                }
                for a in trend_assessments
            ]
    
    return DashboardStats(
        total_assessments=total_assessments,
        average_score=average_score,
        risk_distribution=risk_dist,
        recent_assessments=[AssessmentResponse.model_validate(a) for a in recent_assessments],
        improvement_trend=improvement_trend
    )

@router.get("/children", response_model=List[UserResponse])
async def get_children(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get children linked to parent"""
    if current_user["role"] != "parent":
        raise HTTPException(status_code=403, detail="Only parents can access this")
    
    result = await db.execute(
        select(User)
        .join(ParentChild, ParentChild.child_id == User.id)
        .where(ParentChild.parent_id == current_user["user_id"])
    )
    children = result.scalars().all()
    
    return [UserResponse.model_validate(c) for c in children]

@router.post("/children/link")
async def link_child(
    request: LinkChildRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Link a child to parent account"""
    if current_user["role"] != "parent":
        raise HTTPException(status_code=403, detail="Only parents can link children")
    
    # Find child by email
    result = await db.execute(
        select(User).where(User.email == request.child_email)
    )
    child = result.scalar_one_or_none()
    
    if not child:
        raise HTTPException(status_code=404, detail="Child account not found")
    
    if child.role != UserRole.STUDENT:
        raise HTTPException(status_code=400, detail="Account is not a student account")
    
    # Check if already linked
    existing = await db.execute(
        select(ParentChild)
        .where(ParentChild.parent_id == current_user["user_id"])
        .where(ParentChild.child_id == child.id)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Child already linked")
    
    # Create link
    link = ParentChild(
        parent_id=current_user["user_id"],
        child_id=child.id
    )
    db.add(link)
    await db.commit()
    
    return {"message": "Child linked successfully"}

@router.get("/students", response_model=List[UserResponse])
async def get_students(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get students linked to teacher"""
    if current_user["role"] != "teacher":
        raise HTTPException(status_code=403, detail="Only teachers can access this")
    
    result = await db.execute(
        select(User)
        .join(TeacherStudent, TeacherStudent.student_id == User.id)
        .where(TeacherStudent.teacher_id == current_user["user_id"])
    )
    students = result.scalars().all()
    
    return [UserResponse.model_validate(s) for s in students]

@router.post("/students/link")
async def link_student(
    request: LinkStudentRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Link a student to teacher account"""
    if current_user["role"] != "teacher":
        raise HTTPException(status_code=403, detail="Only teachers can link students")
    
    # Find student by email
    result = await db.execute(
        select(User).where(User.email == request.student_email)
    )
    student = result.scalar_one_or_none()
    
    if not student:
        raise HTTPException(status_code=404, detail="Student account not found")
    
    if student.role != UserRole.STUDENT:
        raise HTTPException(status_code=400, detail="Account is not a student account")
    
    # Check if already linked
    existing = await db.execute(
        select(TeacherStudent)
        .where(TeacherStudent.teacher_id == current_user["user_id"])
        .where(TeacherStudent.student_id == student.id)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Student already linked")
    
    # Create link
    link = TeacherStudent(
        teacher_id=current_user["user_id"],
        student_id=student.id
    )
    db.add(link)
    await db.commit()
    
    return {"message": "Student linked successfully"}

@router.get("/users", response_model=List[UserResponse])
async def get_all_users(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get all users (admin only)"""
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.execute(select(User))
    users = result.scalars().all()
    
    return [UserResponse.model_validate(u) for u in users]

@router.get("/user/{user_id}/assessments", response_model=List[AssessmentResponse])
async def get_user_assessments(
    user_id: int,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get assessments for a specific user (for parents/teachers/admin)"""
    role = current_user["role"]
    
    # Authorization check
    if role == "admin":
        pass  # Admin can see all
    elif role == "parent":
        # Check if user is their child
        result = await db.execute(
            select(ParentChild)
            .where(ParentChild.parent_id == current_user["user_id"])
            .where(ParentChild.child_id == user_id)
        )
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=403, detail="Not authorized")
    elif role == "teacher":
        # Check if user is their student
        result = await db.execute(
            select(TeacherStudent)
            .where(TeacherStudent.teacher_id == current_user["user_id"])
            .where(TeacherStudent.student_id == user_id)
        )
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=403, detail="Not authorized")
    else:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    result = await db.execute(
        select(Assessment)
        .where(Assessment.user_id == user_id)
        .where(Assessment.is_complete == True)
        .order_by(Assessment.completed_at.desc())
    )
    assessments = result.scalars().all()
    
    return [AssessmentResponse.model_validate(a) for a in assessments]
