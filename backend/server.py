import os
from dotenv import load_dotenv

# 1. Load environment variables first
load_dotenv()

from fastapi import FastAPI
# --- ADD THIS LINE ---
from fastapi.middleware.cors import CORSMiddleware 
# ---------------------
from pydantic import BaseModel
from graph import build_graph
from services.rag_service import update_profile_vectors

# Initialize the graph
workflow = build_graph()

app = FastAPI()

# 2. Configure CORS so your Next.js app can talk to the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], # Next.js default port
    allow_credentials=True,
    allow_methods=["*"], # Allows GET, POST, etc.
    allow_headers=["*"], # Allows all headers
)

# Define request body structure
class ChatRequest(BaseModel):
    message: str
    job_description: str
    thread_id: str

@app.post("/chat")
async def chat(req: ChatRequest):
    inputs = {
        "messages": [("user", req.message)],
        "job_posting": req.job_description
    }
    config = {"configurable": {"thread_id": req.thread_id}}
    
    # Invoke the workflow
    result = workflow.invoke(inputs, config=config)
    
    # --- FIXED RESPONSE LOGIC ---
    # Determine what the user asked for to pick the correct state key
    user_msg = req.message.lower()
    content = None

    if "cover" in user_msg:
        content = result.get("cover_letter")
    elif any(w in user_msg for w in ["screen", "interview", "question"]):
        content = result.get("screening_answers")
    else:
        content = result.get("resume")

    # Fallback: If the specific key is empty, check all keys
    if not content:
        content = result.get("resume") or result.get("cover_letter") or result.get("screening_answers")

    # If LLM returned empty string because of no RAG data:
    if not content or content.strip() == "":
        content = ("I couldn't generate that. Please ensure you have 'Synced' your profile "
                   "in the Profile tab and pasted a Job Description.")

    return {
        "response": content, 
        "role": result.get("analysis", {}).get("role", "Assistant")
    }

@app.post("/profile/sync")
async def sync_profile(data: dict):
    try:
        # data will contain { "skills": [...], "experience": "..." }
        update_profile_vectors(data)
        return {"status": "success", "message": "Profile synced to vector database"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

# Run using: uvicorn server:app --reload
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)