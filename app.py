from flask import Flask, request, jsonify, render_template
from google import genai
from google.genai import types

app = Flask(__name__)
client = genai.Client()  # reads GEMINI_API_KEY
MODEL = "gemini-3.5-flash"

def load_faq():
    with open("faq.txt", encoding="utf-8") as f:
        return f.read()

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    history = request.json.get("messages", [])[-9:]
    system = f"""You are the FAQ assistant for our college.
Answer ONLY using the information below. If the answer is
not there, say you don't know and ask the student to contact
the college office. Keep answers short and clear.

{load_faq()}"""
    contents = [
        types.Content(
            role="user" if m["role"] == "user" else "model",
            parts=[types.Part(text=m["content"])],
        )
        for m in history
    ]
    try:
        r = client.models.generate_content(
            model=MODEL,
            contents=contents,
            config=types.GenerateContentConfig(system_instruction=system),
        )
        return jsonify({"reply": r.text})
    except Exception as e:
        print("ERROR:", e)
        return jsonify({"reply": "Server error. Please try again."}), 500

if __name__ == "__main__":
    app.run(debug=True)