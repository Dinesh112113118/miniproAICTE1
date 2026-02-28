# AI Resume & Portfolio Builder

A full-scale AI Resume & Portfolio Builder web application built with Python (Flask) for the backend and HTML/CSS/JavaScript for the frontend. It uses a modern, SaaS-style UI and integrates with OpenAI's `gpt-4o-mini` API.

## Features
- **AI Resume Builder:** Generate ATS-friendly resumes.
- **AI Cover Letter Builder:** Create personalized cover letters tailored to specific job roles using your saved profile.
- **AI Portfolio Summary:** Create a professional portfolio summary showcasing your skills and goals.
- **PDF Export:** Download any generated document as a beautifully formatted PDF natively in the browser.
- **Copy to Clipboard:** One-click copy functionality.

## Project Structure
```text
/resume_builder
├── app.py                  # Main Flask backend application
├── requirements.txt        # Python dependencies
├── .env                    # Environment variables (OpenAI API key)
├── README.md               # Setup and running instructions
├── /templates
│     ├── base.html         # Base layout with navbar
│     ├── index.html        # Home / Resume generation page
│     ├── resume.html       # Resume display & export page
│     ├── cover_letter.html # Cover letter generation & export page
│     └── portfolio.html    # Portfolio generation & export page
└── /static
      ├── style.css         # Modern SaaS CSS styles
      └── script.js         # Frontend JavaScript logic 
```

## Setup & Running Instructions

**1. Navigate to the project directory**
Ensure your terminal is in the `resume_builder` folder.

**2. Install Dependencies**
```bash
pip install -r requirements.txt
```
*(Note for Windows users: `WeasyPrint` is used for PDF generation and might require GTK3 installed on your system if you encounter missing DLL errors. If it fails, the frontend still runs perfectly for generating text and copying to clipboard.)*

**3. Add your OpenAI API Key**
Open the `.env` file and replace `YOUR_OPENAI_API_KEY` with your actual OpenAI secret key:
```env
OPENAI_API_KEY=sk-proj-YourActualKeyHere...
```

**4. Run the Flask App**
```bash
python app.py
```

**5. Open in your Browser**
Open [http://127.0.0.1:5000](http://127.0.0.1:5000)

Enjoy building your professional AI documents!
