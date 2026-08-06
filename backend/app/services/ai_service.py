import os
import hashlib
import time
import json
from typing import List, Optional
import google.generativeai as genai
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.models.ai_generation import AIGeneration

from app.core.config import settings

# Set up Gemini client
if settings.gemini_api_key:
    genai.configure(api_key=settings.gemini_api_key)
    
# We use gemini-flash-latest for speed
model = genai.GenerativeModel('gemini-flash-latest') if settings.gemini_api_key else None

class CelestialLetterResponse(BaseModel):
    versions: list[str] = Field(description="List of exactly 3 distinct message versions")

class GiftConciergeResponse(BaseModel):
    constellation: str = Field(description="Suggested constellation name (e.g. Orion, Ursa Major)")
    theme_color: str = Field(description="Suggested theme color description (e.g. Deep Blue, Crimson)")
    concept: str = Field(description="Thematic concept (e.g. Eternal Love, Guiding Light)")
    explanation: str = Field(description="Explanation of why this fits the user's inputs, under 100 words.")

def _get_input_hash(purpose: str, payload: dict) -> str:
    """Generate a SHA-256 hash for caching."""
    data = json.dumps({"purpose": purpose, **payload}, sort_keys=True)
    return hashlib.sha256(data.encode('utf-8')).hexdigest()

def generate_celestial_letter(
    db: Session,
    occasion: str,
    sender: str,
    recipient: str,
    tone: str,
    draft: str,
    user_id: Optional[str] = None
) -> List[str]:
    """Generates 3 variations of a celestial letter, using Google Gemini."""
    if not model:
        return [draft] if draft else ["A star named in your honor."]

    # 1. Cache Check
    payload = {
        "occasion": occasion,
        "sender": sender,
        "recipient": recipient,
        "tone": tone,
        "draft": draft
    }
    input_hash = _get_input_hash("celestial_letter", payload)
    
    cached = db.query(AIGeneration).filter_by(input_hash=input_hash).first()
    if cached and not cached.is_flagged_output:
        return cached.output_data.get("versions", [])

    # 2. Prompt Construction
    system_instruction = (
        "You are a copywriting assistant for a private, symbolic star-naming registry.\n"
        "CRITICAL LEGAL CONSTRAINTS:\n"
        "1. NEVER claim the user owns a physical star or that the name is recognized by the IAU.\n"
        "2. Use symbolic language: 'dedicated to', 'named in honor of', 'shining as a symbol'.\n"
        "3. NEVER make up scientific facts.\n"
        "4. Keep each version under 200 characters.\n"
        "Provide exactly 3 distinct variants. Return as JSON array."
    )

    user_prompt = f"System Instructions:\n{system_instruction}\n\nUser Context:\nOccasion: {occasion}\nSender: {sender}\nRecipient: {recipient}\nTone: {tone}\nDraft Idea: {draft}"
    
    start_time = time.time()
    try:
        response = model.generate_content(
            user_prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json",
                response_schema=CelestialLetterResponse
            )
        )
        latency_ms = int((time.time() - start_time) * 1000)
        
        # Check safety ratings
        is_flagged = False
        if response.prompt_feedback.block_reason or any(c.finish_reason.name == 'SAFETY' for c in response.candidates):
            is_flagged = True
            
        result_json = json.loads(response.text) if response.text else {"versions": [draft] if draft else ["A star named in your honor."]}
        
        # 3. Save to Audit/Cache log
        ai_log = AIGeneration(
            user_id=user_id,
            purpose="celestial_letter",
            input_hash=input_hash,
            output_data=result_json,
            model_version="gemini-flash-latest",
            latency_ms=latency_ms,
            is_flagged_input=is_flagged,
            is_flagged_output=is_flagged
        )
        db.add(ai_log)
        db.commit()
        
        if is_flagged:
            raise ValueError("Input violates safety policies.")
            
        return result_json.get("versions", [])
        
    except Exception as e:
        print(f"Gemini Generation Error: {e}")
        # Fallback to defaults
        return [draft] if draft else ["A star named in your honor."]

def generate_gift_concierge(
    db: Session,
    occasion: str,
    recipient: str,
    budget: str,
    vibe: str,
    user_id: Optional[str] = None
) -> dict:
    """Generates a gift concept using Google Gemini based on occasion, recipient, etc."""
    fallback = {
        "constellation": "Orion",
        "theme_color": "Midnight Blue",
        "concept": "Eternal Journey",
        "explanation": "Orion is one of the most recognizable constellations, symbolizing strength and an eternal journey, perfect for any occasion."
    }
    
    if not model:
        return fallback

    # 1. Cache Check
    payload = {
        "occasion": occasion,
        "recipient": recipient,
        "budget": budget,
        "vibe": vibe
    }
    input_hash = _get_input_hash("gift_concierge", payload)
    
    cached = db.query(AIGeneration).filter_by(input_hash=input_hash).first()
    if cached and not cached.is_flagged_output:
        return cached.output_data

    # 2. Prompt Construction
    system_instruction = (
        "You are an AI Gift Concierge for a symbolic star-naming registry.\n"
        "Your job is to suggest a constellation, a theme color, and a symbolic concept based on the user's inputs.\n"
        "CRITICAL LEGAL CONSTRAINTS:\n"
        "1. Keep it symbolic. NEVER claim the user owns a physical star.\n"
        "2. Do not invent fake constellations. YOU MUST pick EXACTLY ONE constellation from this list: "
        "[Andromeda, Aquarius, Aquila, Aries, Auriga, Bootes, Cancer, Canis Major, Canis Minor, Capricornus, Cassiopeia, Centaurus, Cepheus, Cetus, Corona Borealis, Crux, Cygnus, Draco, Eridanus, Gemini, Hercules, Hydra, Leo, Libra, Lupus, Lyra, Ophiuchus, Orion, Pegasus, Perseus, Pisces, Sagittarius, Scorpius, Taurus, Ursa Major, Ursa Minor, Virgo].\n"
        "3. Keep the explanation concise, poetic, and under 100 words.\n"
        "Return as JSON matching the schema."
    )

    user_prompt = f"System Instructions:\n{system_instruction}\n\nUser Context:\nOccasion: {occasion}\nRecipient: {recipient}\nBudget: {budget}\nVibe/Style: {vibe}"
    
    start_time = time.time()
    try:
        response = model.generate_content(
            user_prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json",
                response_schema=GiftConciergeResponse
            )
        )
        latency_ms = int((time.time() - start_time) * 1000)
        
        is_flagged = False
        if response.prompt_feedback.block_reason or any(c.finish_reason.name == 'SAFETY' for c in response.candidates):
            is_flagged = True
            
        result_json = json.loads(response.text) if response.text else fallback
        
        # 3. Save to Audit/Cache log
        ai_log = AIGeneration(
            user_id=user_id,
            purpose="gift_concierge",
            input_hash=input_hash,
            output_data=result_json,
            model_version="gemini-flash-latest",
            latency_ms=latency_ms,
            is_flagged_input=is_flagged,
            is_flagged_output=is_flagged
        )
        db.add(ai_log)
        db.commit()
        
        if is_flagged:
            raise ValueError("Input violates safety policies.")
            
        return result_json
        
    except Exception as e:
        print(f"Gemini Gift Concierge Error: {e}")
        return fallback
