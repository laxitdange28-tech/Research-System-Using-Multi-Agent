# Research Studio frontend

This folder contains the HTML, Tailwind CSS, and JavaScript frontend. The FastAPI wrapper is in the project root as `app.py` and uses the existing research pipeline.

## Run locally

From the project root, install the web dependencies and start the server:

```bash
pip install -r requirements.txt
uvicorn app:app --reload
```

Open `http://localhost:8000`. Set `GROQ_API_KEY` and `TAVILY_API_KEY` in the root `.env` file (or environment) before requesting a report.

## Deploy on Render

The root `render.yaml` defines a Render web service. In Render, create a Blueprint from this repository and set `GROQ_API_KEY` and `TAVILY_API_KEY` in the service environment. Render will build from the root `requirements.txt` and start `app.py`. Keep API keys in Render's environment settings; do not commit them to the repository.
