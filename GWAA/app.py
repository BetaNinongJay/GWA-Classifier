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
    total_usage = sum(data.values())
    
    # Example dummy logic (assuming > 15 hours triggers low probability):
    if total_usage > 15.0:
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
    hours_data = {
        "entertainment": float(request.form.get("entertainment", 0)),
        "education": float(request.form.get("educationBusiness", 0)),
        "games": float(request.form.get("games", 0)),
        "health": float(request.form.get("healthWellness", 0))
    }
    
    student_name = request.form.get("studentName", "")

    # 2. Run the model prediction
    prediction_label, probability_low = predict_academic_performance(hours_data)

    # 3. Return the SAME index.html file, but inject the variables into the Jinja template
    # NOTE: You will need to uncomment the template section in index.html to make this render!
    return render_template(
        "index.html",
        prediction_label=prediction_label,
        probability_low=probability_low,
        
        # Optional: You can also pre-fill the form so their numbers stay after submitting
        entertainment=hours_data["entertainment"],
        educationBusiness=hours_data["education"],
        games=hours_data["games"],
        healthWellness=hours_data["health"],
        studentName=student_name
    )

if __name__ == "__main__":
    print("Starting Web Server...")
    print("Open http://127.0.0.1:5000 in your browser.")
    # In production, use a proper WSGI server (like waitress or gunicorn)
    app.run(debug=True, port=5000)
