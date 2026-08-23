import os
from backend.config import WHISPER_MODEL, UPLOAD_DIR


# Load model once at module level (cached)
_model = None


def get_model():
    global _model
    if _model is None:
        try:
            import whisper  # lazy import — only when needed
        except ImportError:
            raise ImportError(
                "openai-whisper is not installed. Run: pip install openai-whisper"
            )
        _model = whisper.load_model(WHISPER_MODEL)
    return _model



def transcribe_audio(filename: str) -> str:
    """
    Transcribe an audio file using local Whisper model.
    Returns the full transcript text.
    """
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Audio file not found: {file_path}")

    model = get_model()
    result = model.transcribe(file_path, fp16=False)
    return result["text"].strip()
