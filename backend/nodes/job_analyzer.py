
from services.rag_service import query_relevant_context

def job_analyzer(state):
    job_text = state.get("job_posting", "")
    
    # Search RAG
    context = query_relevant_context(job_text)
    
    # Fallback if context is empty
    if not context or len(context.strip()) < 10:
        # If no RAG data found, we might want to tell the user later 
        # or use a generic profile.
        pass 

    # Determine role category (Semantic classification)
    # ... (llm call to classify role) ...
    analysis_prompt = f"Analyze this job: {job_text}. Return only the job title and category (AI, Frontend, or Backend)."
    category = llm.invoke(analysis_prompt).content
    
    return {
        "focused_profile": context, # This goes to the generators
        "analysis": {"role": category} # or the classified role
    }