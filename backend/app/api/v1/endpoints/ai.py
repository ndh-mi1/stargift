from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Request
from pydantic import BaseModel
from typing import List
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.ai_service import generate_celestial_letter, generate_gift_concierge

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
        user_id = None
        versions = generate_celestial_letter(
            db, request.occasion, request.sender, request.recipient, request.tone, request.user_draft or "", user_id
        )
        return {"versions": versions}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error generating message.")

class GiftConciergeRequest(BaseModel):
    occasion: str
    recipient: str
    budget: str
    vibe: str

@router.post("/gift-concierge", response_model=dict)
def ai_gift_concierge(
    req: GiftConciergeRequest,
    db: Session = Depends(get_db)
):
    """Generates gift concept, constellation and theme."""
    try:
        # We could extract user_id from auth if needed. For now, pass None.
        user_id = None
        
        result = generate_gift_concierge(
            db, req.occasion, req.recipient, req.budget, req.vibe, user_id
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error generating message.")
