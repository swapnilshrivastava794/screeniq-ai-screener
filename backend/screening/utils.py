import re
import json
from word2number import w2n


def normalise_score(raw: str) -> float:
    """
    AI kabhi '7.3' return karta hai, kabhi 'Seven' — dono handle karta hai.
    
    Decision: Backend pe normalize kiya, frontend pe nahi.
    Reason: DB mein hamesha clean numeric value honi chahiye.
    Frontend sirf render kare, data quality backend ki zimmedari hai.
    """
    if not raw:
        return 0.0

    text = str(raw).strip().lower()

    # Step 1: Direct float parse try karo
    try:
        val = float(text)
        return round(min(max(val, 1.0), 10.0), 1)
    except ValueError:
        pass

    # Step 2: Word to number try karo (e.g., "seven" → 7)
    try:
        val = float(w2n.word_to_num(text))
        return round(min(max(val, 1.0), 10.0), 1)
    except Exception:
        pass

    # Step 3: Regex se pehla number extract karo
    match = re.search(r'\d+\.?\d*', text)
    if match:
        val = float(match.group())
        return round(min(max(val, 1.0), 10.0), 1)

    # Last resort: 0.0 return karo
    return 0.0


def build_prompt(job_desc: str, resume: str) -> str:
    """
    Structured prompt jo:
    1. Dono fields (job_desc + resume) use karta hai
    2. JSON format mein reliable output deta hai
    3. Demographic bias avoid karne ko explicitly kehta hai
    4. Score 1-10 aur 3 concise reasons deta hai
    """
    return f"""
You are an expert technical recruiter. Evaluate how well the candidate's resume matches the job description.

## Job Description
{job_desc}

## Candidate Resume
{resume}

## Instructions
- Evaluate ONLY on skills, experience, and qualifications
- IGNORE candidate name, university name, location, or any demographic information
- Return ONLY valid JSON — no extra text, no markdown

Return this exact JSON format:
{{
  "score": <integer from 1 to 10>,
  "reasons": [
    "<concise reason 1 — what matches or lacks>",
    "<concise reason 2 — what matches or lacks>",
    "<concise reason 3 — what matches or lacks>"
  ]
}}

Score meaning: 1 = very poor fit, 10 = perfect fit.
""".strip()


def parse_ai_response(raw_content: str) -> dict:
    """
    AI response ko parse karke score aur reasons extract karta hai.
    Agar JSON invalid ho toh gracefully handle karta hai.
    """
    try:
        # JSON block dhundo (AI kabhi markdown wrap karta hai)
        json_match = re.search(r'\{.*\}', raw_content, re.DOTALL)
        if json_match:
            data = json.loads(json_match.group())
            score = normalise_score(str(data.get('score', 0)))
            reasons = data.get('reasons', [])
            if not isinstance(reasons, list):
                reasons = [str(reasons)]
            return {
                'score': score,
                'reasons': reasons[:3]  # sirf 3 reasons chahiye
            }
    except (json.JSONDecodeError, Exception):
        pass

    # Fallback: score raw string se nikalo
    return {
        'score': normalise_score(raw_content),
        'reasons': ['AI response could not be fully parsed.']
    }
