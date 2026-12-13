import asyncio
import os
import sys
from datetime import datetime, timezone

# Add server directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.config.settings import settings
from app.config.database import db_manager, get_documents_collection
from app.services.auth_service import auth_service
from app.rag.document_loader import document_loader

SAMPLE_DOCS = [
    {
        "filename": "admissions_guidelines_2026.txt",
        "name": "B.Tech & PG Admission Guidelines 2026",
        "description": "Comprehensive admission rules, branch seats, cutoffs, eligibility criteria, and required certificates for Academic Year 2026-2027.",
        "category": "Admissions"
    },
    {
        "filename": "fee_structure_2026_2027.txt",
        "name": "Annual Tuition & Institutional Fee Structure 2026-2027",
        "description": "Official tuition fees across all departments, one-time fees, exam fees, merit scholarships, and refund policies.",
        "category": "Fees"
    },
    {
        "filename": "hostel_rules_and_facilities.txt",
        "name": "Hostel Rules, Curfew Timings & Accommodation 2026",
        "description": "Hostel room charges, dining hall schedules, biometric curfew rules, out-pass procedures, and student amenities.",
        "category": "Hostel"
    },
    {
        "filename": "examination_and_grading_policy.txt",
        "name": "Academic Regulations, Attendance & Grading Policy",
        "description": "Mandatory 75% attendance policy, medical condonation, 10-point GPA scale, internal/external marks, and exam schedules.",
        "category": "Exams"
    },
    {
        "filename": "placements_and_internships_2026.txt",
        "name": "Placement Eligibility, Internship Guidelines & CDPC Policy",
        "description": "Eligibility CGPA criteria, One Student-One Job policy, summer internships, top recruiting companies, and average packages.",
        "category": "Placements"
    }
]

async def seed():
    print("\n=======================================================")
    print("           CampusAI Sample Data Ingestion Script       ")
    print("=======================================================\n")
    
    await db_manager.connect()
    await auth_service.ensure_default_accounts()
    print("[OK] Default student and admin accounts verified.")

    docs_col = get_documents_collection()
    sample_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sample_docs")

    for item in SAMPLE_DOCS:
        filepath = os.path.join(sample_dir, item["filename"])
        if not os.path.exists(filepath):
            print(f"[X] File not found: {filepath}")
            continue

        file_size = os.path.getsize(filepath)
        existing = await docs_col.find_one({"name": item["name"]})
        doc_id = existing["_id"] if existing else f"doc_{item['category'].lower()}_2026"

        now = datetime.now(timezone.utc)
        doc_record = {
            "_id": doc_id,
            "name": item["name"],
            "description": item["description"],
            "category": item["category"],
            "fileType": ".txt",
            "fileSize": file_size,
            "filePath": filepath,
            "status": "PROCESSING",
            "chunkCount": 0,
            "uploadedBy": "admin_default_id",
            "uploadedByName": "Campus Administrator",
            "version": 1,
            "createdAt": now,
            "updatedAt": now
        }

        if existing:
            await docs_col.update_one({"_id": doc_id}, {"$set": doc_record})
        else:
            await docs_col.insert_one(doc_record)

        # Process document through RAG pipeline (extract -> clean -> chunk -> embed -> index)
        print(f"Ingesting [{item['category']}]: {item['name']}...")
        result = await document_loader.process_document(
            document_id=doc_id,
            filepath=filepath,
            document_title=item["name"],
            category=item["category"]
        )

        if result.get("status") == "PROCESSED":
            print(f"  -> Successfully indexed with {result.get('chunks')} chunks.")
        else:
            print(f"  -> Ingestion failed: {result.get('error')}")

    print("\n=======================================================")
    print("All sample college documents ingested and vectorized!")
    print("Default Admin Login: admin@campusai.edu / Admin@123")
    print("Default Student Login: student@campusai.edu / Student@123")
    print("=======================================================\n")

if __name__ == "__main__":
    asyncio.run(seed())
