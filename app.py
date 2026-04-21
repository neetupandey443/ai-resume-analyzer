from flask import Flask, request, jsonify
from flask_cors import CORS
import PyPDF2
from groq import Groq
import json
import re

app = Flask(__name__)
CORS(app)

# ⚠️ apni API key yaha daalo
client = Groq(api_key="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")


# 📄 PDF TEXT EXTRACT
def extract_text(file):
    reader = PyPDF2.PdfReader(file)
    text = ""

    for page in reader.pages:
        content = page.extract_text()
        if content:
            text += content

    return text


# 🚀 MAIN API
@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        file = request.files.get("resume")
        job_role_input = request.form.get("job_role", "General Role")

        if not file:
            return jsonify({"error": "No file uploaded"}), 400

        resume_text = extract_text(file)

        if not resume_text.strip():
            return jsonify({"error": "Empty resume"}), 400

        # 🔥 FINAL FIXED PROMPT (IMPORTANT)
        prompt = f"""
You are a professional resume analyzer.

Analyze the resume for the job role: {job_role_input}

Return ONLY valid JSON. Do NOT write anything else.

Format:
{{
  "score": 0,
  "match_score": 0,
  "strengths": [],
  "weaknesses": [],
  "missing_skills": [],
  "job_role": "{job_role_input}",
  "suggestions": []
}}

Give meaningful and real points based on resume.

Resume:
{resume_text}
"""

        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2
        )

        result = response.choices[0].message.content.strip()

        print("\nAI RESPONSE:\n", result)  # debug

        # 🔥 CLEAN RESPONSE
        result = re.sub(r"```json|```", "", result).strip()

        # 🔥 EXTRACT JSON ONLY
        match = re.search(r"\{.*\}", result, re.DOTALL)
        if match:
            result = match.group()

        # 🔥 PARSE JSON
        try:
            data = json.loads(result)
        except:
            data = {
                "score": 65,
                "match_score": 60,
                "strengths": ["Could not parse response"],
                "weaknesses": [],
                "missing_skills": [],
                "job_role": job_role_input,
                "suggestions": ["Please try again"]
            }

        return jsonify(data)

    except Exception as e:
        print("ERROR:", e)
        return jsonify({"error": "Server error"}), 500


if __name__ == "__main__":
    app.run(debug=True)