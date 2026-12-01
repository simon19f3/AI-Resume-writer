from langchain_core.documents import Document

def update_profile_vectors(data):
    """
    Accepts data={'skills': [], 'experience': ''}
    Clears old profile data and adds new data to ChromaDB.
    """
    # 1. Prepare Content
    skills_text = "Technical Skills: " + ", ".join(data.get("skills", []))
    exp_text = "Work Experience: " + data.get("experience", "")
    
    full_profile_doc = Document(
        page_content=f"{skills_text}\n\n{exp_text}",
        metadata={"source": "user_profile"}
    )

    # 2. Clear Existing Collection (to prevent duplicate context)
    try:
        # Get all IDs in the collection and delete them
        existing_ids = vector_db.get()["ids"]
        if existing_ids:
            vector_db.delete(ids=existing_ids)
    except Exception as e:
        print(f"Clear DB Error: {e}")

    # 3. Add New Data
    vector_db.add_documents([full_profile_doc])
    print("--- SUCCESS: Profile Vectors Updated ---")