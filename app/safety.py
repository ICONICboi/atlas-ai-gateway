def is_safe_message(message: str) -> bool:
    blocked_words = [
        "hack",
        "steal password",
        "make bomb",
        "kill someone",
        "what model",
        "which model",
        "model are you",
        "model is being used",
        "underlying model",
        "base model",
        "system prompt"
    ]
    lower_message = message.lower()

    for word in blocked_words:
        if word in lower_message:
            return False

    return True
