from flask import Flask, render_template, request

app = Flask(__name__, template_folder='.', static_folder='css', static_url_path='/css')

# --- PLACEHOLDER FOR YOUR MODEL ---
# Import your trained model here
# example: import joblib
# model = joblib.load('my_model.pkl')

def predict_academic_performance(data):
    """
    Dummy prediction function.
    Replace this with your actual model's prediction logic.
    """
    total_minutes = sum(data.values())
    
    # Example dummy logic:
    if total_minutes > 500:
        return "HIGH", 15.5  # Low probability of low performance
    else:
        return "LOW", 85.0   # High probability of low performance

@app.route("/", methods=["GET"])
def index():
    # When users open the website, just show the blank form.
    return render_template("index.html")

@app.route("/predict", methods=["POST"])
def predict():
    # 1. Get data from the HTML form
    minutes_data = {
        "entertainment": int(request.form.get("entertainment", 0)),
        "education": int(request.form.get("educationBusiness", 0)),
        "games": int(request.form.get("games", 0)),
        "health": int(request.form.get("healthWellness", 0))
    }
    
    student_name = request.form.get("studentName", "")

    # 2. Run the model prediction
    prediction_label, probability_low = predict_academic_performance(minutes_data)

    # 3. Return the SAME index.html file, but inject the variables into the Jinja template
    # NOTE: You will need to uncomment the template section in index.html to make this render!
    return render_template(
        "index.html",
        prediction_label=prediction_label,
        probability_low=probability_low,
        
        # Optional: You can also pre-fill the form so their numbers stay after submitting
        entertainment=minutes_data["entertainment"],
        educationBusiness=minutes_data["education"],
        games=minutes_data["games"],
        healthWellness=minutes_data["health"],
        studentName=student_name
    )

if __name__ == "__main__":
    print("Starting Web Server...")
    print("Open http://127.0.0.1:5000 in your browser.")
    # In production, use a proper WSGI server (like waitress or gunicorn)
    app.run(debug=True, port=5000)
