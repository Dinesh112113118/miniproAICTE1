import os
from flask import Flask, render_template, request, jsonify, make_response
from dotenv import load_dotenv
from openai import OpenAI
from weasyprint import HTML

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.secret_key = "super_secret_key"  # Needed for flash messages if we use them

# Initialize OpenAI Client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

@app.route("/")
def index():
    """Home page containing the input forms."""
    return render_template("index.html")

@app.route("/resume")
def resume():
    """Page to display the generated resume."""
    return render_template("resume.html")

@app.route("/cover_letter")
def cover_letter():
    """Page to display the generated cover letter."""
    return render_template("cover_letter.html")

@app.route("/portfolio", methods=["GET", "POST"])
def portfolio():
    """Page to display and generate portfolio."""
    return render_template("portfolio.html")

@app.route("/generate_resume", methods=["POST"])
def generate_resume():
    """Calls OpenAI API to generate a resume."""
    data = request.json
    
    prompt = f"""You are a professional career coach and resume writer.

Generate a clean, ATS-friendly resume using the structure:
1. Full Name (Heading)
2. Professional Summary (3-4 lines)
3. Skills (bullet points)
4. Education
5. Experience (achievement-based bullet points)
6. Projects (impact-focused)

Keep it concise, modern, and professional.
Only output formatted resume content. Use HTML tags for formatting (e.g. <h1> for Name, <h2> for sections, <ul> and <li> for lists). DO NOT output markdown.

User Details:
Name: {data.get('name', '')}
Education: {data.get('education', '')}
Skills: {data.get('skills', '')}
Experience: {data.get('experience', '')}
Projects: {data.get('projects', '')}"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            temperature=0.7,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        return jsonify({"success": True, "content": response.choices[0].message.content})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route("/generate_cover_letter", methods=["POST"])
def generate_cover_letter():
    """Calls OpenAI API to generate a cover letter."""
    data = request.json
    
    prompt = f"""You are an expert HR professional.

Write a personalized, compelling cover letter tailored for the role: {data.get('job_role', 'the current opening')}.

Use the candidate information:
Name: {data.get('name', '')}
Skills: {data.get('skills', '')}
Experience: {data.get('experience', '')}
Projects: {data.get('projects', '')}

Make it professional, confident, and under 400 words.
Only output formatted cover letter content using HTML tags for paragraphs (<p>). DO NOT output markdown."""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            temperature=0.7,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        return jsonify({"success": True, "content": response.choices[0].message.content})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route("/generate_portfolio", methods=["POST"])
def generate_portfolio():
    """Calls OpenAI API to generate a portfolio summary."""
    data = request.json
    
    prompt = f"""Create a professional portfolio summary for a student showcasing:
Skills, Projects, Career Goals.

Make it concise, modern, and impactful.
Only output formatted portfolio summary content using HTML tags (e.g. <h2>, <p>, <ul>, <li>). DO NOT output markdown.

User Details:
Name: {data.get('name', '')}
Skills: {data.get('skills', '')}
Projects: {data.get('projects', '')}"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            temperature=0.7,
            messages=[
                {"role": "user", "content": prompt}
            ]
        )
        return jsonify({"success": True, "content": response.choices[0].message.content})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route("/download_pdf", methods=["POST"])
def download_pdf():
    """Converts provided HTML content to a PDF and returns it."""
    try:
        html_content = request.json.get("html_content", "")
        if not html_content:
            return jsonify({"success": False, "error": "No HTML content provided"}), 400
            
        # Wrapping in a basic template to ensure styling applies
        full_html = f"""
        <html>
        <head>
            <style>
                body {{ font-family: 'Inter', sans-serif; color: #333; line-height: 1.6; padding: 40px; }}
                h1 {{ color: #1a202c; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }}
                h2 {{ color: #2d3748; margin-top: 20px; }}
                ul {{ margin-bottom: 15px; padding-left: 20px; }}
                li {{ margin-bottom: 5px; }}
            </style>
        </head>
        <body>
            {html_content}
        </body>
        </html>
        """
        
        pdf = HTML(string=full_html).write_pdf()
        
        response = make_response(pdf)
        response.headers['Content-Type'] = 'application/pdf'
        response.headers['Content-Disposition'] = 'attachment; filename=document.pdf'
        return response
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)
