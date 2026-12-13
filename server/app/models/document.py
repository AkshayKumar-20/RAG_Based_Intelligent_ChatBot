from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime

DocumentStatus = Literal["UPLOADED", "PROCESSING", "PROCESSED", "FAILED"]

DocumentCategory = Literal[
    "Admissions",
    "Courses",
    "Departments",
    "Fees",
    "Exams",
    "Academic Calendar",
    "Hostel",
    "Library",
    "Placements",
    "Scholarships",
    "Policies",
    "Events",
    "Notices",
    "FAQs",
    "General"
]

class DocumentMetadataUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[DocumentCategory] = None

class DocumentResponse(BaseModel):
    id: str
    name: str
    description: Optional[str] = ""
    category: str = "General"
    fileType: str
    fileSize: int
    filePath: Optional[str] = None
    status: DocumentStatus = "UPLOADED"
    errorMessage: Optional[str] = None
    chunkCount: int = 0
    uploadedBy: str
    uploadedByName: Optional[str] = None
    version: int = 1
    createdAt: datetime
    updatedAt: datetime
