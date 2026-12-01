from services.rag_service import llm
from langchain_core.messages import HumanMessage

def route_request(state):
    """Semantically routes the request using the LLM."""
    user_msg = state["messages"][-1].content
    
    prompt = f"""
    Based on the user's request, identify the intended action.
    Request: "{user_msg}"
    
    Respond with exactly one of these words:
    - 'cover_letter' (if they want a cover letter)
    - 'screening' (if they want interview prep, questions, or screening answers)
    - 'resume' (if they want a resume or a general application)
    """
    
    # We use a simple call to the LLM to get the intent
    decision = llm.invoke([HumanMessage(content=prompt)]).content.lower()

    if "cover" in decision:
        return "cover_letter_generator"
    if "screening" in decision:
        return "screening_generator"
    
    return "resume_generator"