from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import date
from uuid import UUID


class VideoBase(BaseModel):
    """Base video model with common attributes"""
    title: str
    description: Optional[str] = None
    thumbnail: Optional[str] = None
    videoUrl: str
    topics: List[str] = Field(default_factory=list)
    region: Optional[str] = None
    duration: Optional[str] = None


class VideoCreate(VideoBase):
    """Model for creating a new video"""
    uploadDate: Optional[date] = None


class VideoUpdate(BaseModel):
    """Model for updating an existing video"""
    title: Optional[str] = None
    description: Optional[str] = None
    thumbnail: Optional[str] = None
    videoUrl: Optional[str] = None
    topics: Optional[List[str]] = None
    region: Optional[str] = None
    duration: Optional[str] = None


class Video(VideoBase):
    """Complete video model with all database fields"""
    id: str
    uploadDate: date
    view: int = 0
    status: Optional[str] = None
    ai_analysis: Optional[dict] = None

    class Config:
        from_attributes = True


class VideoStats(BaseModel):
    """Model for video statistics"""
    total_videos: int
    total_views: int
    top_videos: List[Video]
    topic_stats: List[dict]
