# AI Research Assistant

An AI-powered research assistant that helps users explore topics, gather information from web sources, and generate structured research reports.

## Features

- Research on user-provided topics.
- Automatic correction of topic spelling errors.
- Web-based information retrieval.
- Retrieval-Augmented Generation (RAG).
- Research reports with citations and references.
- Interactive question answering based on research.

## Tech Stack

- **Frontend:** React, Vite
- **Backend:** Python, FastAPI
- **AI:** Gemini API
- **Search:** Tavily

## Project Structure

```text
AI-Research-Assistant/
├── backend/
├── public/
├── src/
├── index.html
├── package.json
└── README.md
```

## Getting Started

**Frontend**
```bash
npm install
npm run dev
```

**Backend**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Configure the required API keys before running the application.

## License

This project is developed for educational and learning purposes.
