from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from pipeline import research_pipeline


PROJECT_ROOT = Path(__file__).resolve().parent
FRONTEND_ROOT = PROJECT_ROOT / "frontend"
app = FastAPI(title="Research Studio", description="AI assisted research reports")
app.mount("/static", StaticFiles(directory=FRONTEND_ROOT / "static"), name="static")


class ResearchRequest(BaseModel):
    topic: str = Field(min_length=3, max_length=500)


@app.get("/")
def home():
    return FileResponse(FRONTEND_ROOT / "index.html")


@app.post("/api/research")
def research(request: ResearchRequest):
    topic = request.topic.strip()
    if len(topic) < 3:
        raise HTTPException(status_code=422, detail="Please enter a topic with at least 3 characters.")
    try:
        result = research_pipeline(topic)
        return {
            "topic": topic,
            "report": result.get("report", ""),
            "feedback": result.get("feedback", ""),
        }
    except Exception as exc:
        # Keep implementation and credentials out of the browser response.
        print(f"Research request failed: {type(exc).__name__}: {exc}")
        raise HTTPException(
            status_code=502,
            detail="Research could not be completed. Check the Render logs and confirm GROQ_API_KEY and TAVILY_API_KEY are set.",
        ) from exc
