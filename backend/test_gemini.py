from services.gemini_service import generate_ai_response

try:
    response = generate_ai_response(
        "Explain what a Python backend does in three simple sentences."
    )

    print("\nGEMINI CONNECTION SUCCESSFUL!")
    print("\nGemini response:\n")
    print(response)

except Exception as error:
    print("\nGEMINI CONNECTION FAILED!")
    print(error)