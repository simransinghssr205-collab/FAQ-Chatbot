from flask import Flask, render_template, request, jsonify
from faq_data import faqs

import nltk
import string

from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Download NLTK data
nltk.download('punkt')
nltk.download('punkt_tab')
nltk.download('stopwords')
app = Flask(__name__)

# Stop words
stop_words = set(stopwords.words('english'))

# Text preprocessing
def preprocess(text):
    text = text.lower()

    tokens = word_tokenize(text)

    tokens = [
        word for word in tokens
        if word not in stop_words
        and word not in string.punctuation
    ]

    return " ".join(tokens)

# FAQ questions
questions = list(faqs.keys())

processed_questions = [
    preprocess(question)
    for question in questions
]

# TF-IDF Vectorizer
vectorizer = TfidfVectorizer()

faq_vectors = vectorizer.fit_transform(
    processed_questions
)

# Find best answer
def get_answer(user_question):

    processed_user = preprocess(user_question)

    user_vector = vectorizer.transform(
        [processed_user]
    )

    similarities = cosine_similarity(
        user_vector,
        faq_vectors
    )

    best_match_index = similarities.argmax()

    similarity_score = similarities[0][best_match_index]

    if similarity_score > 0.30:
        return faqs[questions[best_match_index]]

    return (
        "Sorry, I couldn't understand your question. "
        "Please try asking something related to CodeAlpha internships."
    )

# Home Page
@app.route("/")
def home():
    return render_template("index.html")

# Chat API
@app.route("/chat", methods=["POST"])
def chat():

    data = request.get_json()

    user_message = data.get("message", "")

    response = get_answer(user_message)

    return jsonify({
        "reply": response
    })

# Run Application
if __name__ == "__main__":
    app.run(debug=True)