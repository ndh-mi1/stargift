from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Request
from pydantic import BaseModel
from typing import List
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.ai_service import generate_celestial_letter

router = APIRouter()

class CelestialLetterRequest(BaseModel):
    occasion: str
    sender: str
    recipient: str
    tone: str
    user_draft: str = ""

@router.post("/write-message", response_model=dict)
def write_message(request: CelestialLetterRequest, req: Request, db: Session = Depends(get_db)):
    # Rate limiting could be implemented using req.client.host or a user token here
    try:
        versions = generate_celestial_letter(
            db=db,
            occasion=request.occasion,
            sender=request.sender,
            recipient=request.recipient,
            tone=request.tone,
            draft=request.user_draft
        )
        return {"versions": versions}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error generating message.")
