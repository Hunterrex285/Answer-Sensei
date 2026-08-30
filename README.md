# Answer Sensei

Answer Sensei is an AI-powered assessment analysis tool that extracts questions from question papers and handwritten answers from student answer sheets.

## Features

- Upload a question paper and student answer sheet.
- Support PDF documents.
- Extract questions and sub-questions using Gemini.
- Extract handwritten student answers.
- Detect question labels when visible on answer sheets.
- Handle answer fragments across multiple pages.
- Extract bounding boxes for handwritten answer regions.
- Return structured extraction results through a FastAPI API.
- Display extracted questions and answers in the frontend.

## Architecture

```text
Question Paper ─────┐
                    ├──> FastAPI Backend ──> Gemini
Answer Sheet ───────┘            │
                                 ▼
                         Structured Result
                                 │
                                 ▼
                         React Frontend
```

## Tech Stack

### Frontend

- React
- TypeScript
- TanStack Router
- Vite
- Tailwind CSS
- Bun
- Vercel

### Backend

- Python
- FastAPI
- Pydantic
- Google Gemini API
- PyMuPDF
- Uvicorn
- Render

## Project Structure

```text
Answer Sensei/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── routes/
│   │   ├── components/
│   │   ├── context/
│   │   ├── services/
│   │   └── types/
│   ├── package.json
│   ├── bun.lock
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   ├── api/
│   │   ├── core/
│   │   ├── schemas/
│   │   └── services/
│   ├── requirements.txt
│   └── .env
│
└── .gitignore
```

## How It Works

The question paper and answer sheet are processed independently.

### Question Extraction

Each question-paper page is converted into an image and sent to Gemini. The model extracts:

- Question label
- Complete question text
- Order
- Page number

Sub-questions are treated as separate questions.

Example:

```json
{
  "id": "q-1-1",
  "label": "Q1",
  "text": "Question text...",
  "order": 1,
  "page": 1
}
```

### Answer Extraction

Each answer-sheet page is analyzed by Gemini to extract:

- Question label, when visible
- Handwritten answer text
- Answer regions
- Continuation information

Example:

```json
{
  "id": "a-1-1",
  "question_label": "Q4",
  "text": "Student answer...",
  "regions": [
    {
      "page": 1,
      "box": {
        "x": 0.107,
        "y": 0.488,
        "width": 0.791,
        "height": 0.41
      }
    }
  ]
}
```

### Bounding Boxes

Gemini returns bounding boxes using a normalized 0–1000 coordinate system:

```text
[x_min, y_min, x_max, y_max]
```

These are converted into normalized frontend coordinates:

```json
{
  "x": 0.107,
  "y": 0.488,
  "width": 0.791,
  "height": 0.41
}
```

## Multi-Page Answers

Answers may span multiple pages. When an answer continues onto another page, the continuation can be represented as an answer fragment with no repeated question label.

For example:

```text
Page 1:
Q5(i)
[student work...]

Page 2:
[continued work...]
```

The current implementation does not specifically handle complex ordering such as:

```text
Q5 → Q8 → Q5 continued
```

## API

The primary extraction endpoint is:

```http
POST /api/extraction/
```

It accepts two multipart form-data files:

```text
question_paper
answer_sheet
```

Example:

```bash
curl -X POST \
  https://YOUR-BACKEND-URL/api/extraction/ \
  -F "question_paper=@question-paper.pdf" \
  -F "answer_sheet=@answer-sheet.pdf"
```

Example response:

```json
{
  "questions": [
    {
      "id": "q-1-1",
      "label": "Q1",
      "text": "Question text...",
      "order": 1,
      "page": 1
    }
  ],
  "answers": [
    {
      "id": "a-1-1",
      "question_label": "Q1",
      "text": "Student answer...",
      "regions": []
    }
  ]
}
```

## Running Locally

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The backend will normally be available at:

```text
http://localhost:8000
```

### Frontend

```bash
cd frontend
bun install
bun run dev
```

The frontend will be available at the URL printed by Vite.

## Environment Variables

### Backend

Create `backend/.env`:

```env
GEMINI_API_KEY=your_api_key
```

Do not commit this file.

### Frontend

For local development:

```env
VITE_API_URL=http://localhost:8000
```

For production:

```env
VITE_API_URL=https://YOUR-BACKEND-URL
```

The production value should be configured through Vercel environment variables.

## Deployment

The application is deployed as two services:

```text
                         GitHub
                           │
              ┌────────────┴────────────┐
              │                         │
          frontend/                  backend/
              │                         │
              ▼                         ▼
           Vercel                    Render
              │                         │
              └──── HTTPS API request ──►
```

### Frontend

The frontend is hosted on Vercel with:

```text
Root Directory: frontend
```

### Backend

The backend is hosted on Render with:

```text
Root Directory: backend
```

Build command:

```bash
pip install -r requirements.txt
```

Start command:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

The Gemini API key is configured as a Render environment variable.

## CORS

The backend must allow requests from the deployed Vercel frontend.

For local development, the local frontend origin should also be allowed:

```text
http://localhost:3000
https://YOUR-PROJECT.vercel.app
```

## Git

The project uses a single Git repository at the project root:

```text
Answer Sensei/
├── frontend/
└── backend/
```

Sensitive and generated files should be excluded from version control:

```text
.env
.venv/
node_modules/
dist/
.vite/
.tanstack/
.nitro/
.lovable/
tsconfig.tsbuildinfo
```

## Current Scope

The current implementation focuses on document extraction:

```text
Upload Documents
       │
       ▼
Convert PDF Pages
       │
       ▼
Extract Questions
       │
       ▼
Extract Answers
       │
       ▼
Identify Answer Regions
       │
       ▼
Return Structured Data
       │
       ▼
Display Results
```

Automated answer evaluation and grading are not currently implemented.

## Future Work

- Reliable question-answer matching across pages.
- Improved multi-page answer grouping.
- Answer correctness evaluation.
- Rubric-based grading.
- Partial-credit assessment.
- Extraction and matching confidence scores.
- Better handwritten mathematical notation handling.
- Diagram and figure support.
- Teacher review and correction.
- Persistent assessment storage.
- Grading analytics.
