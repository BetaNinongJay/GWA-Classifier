# Academic Performance Classifier (Python-Driven Web MVP)

This is a clean HTML/CSS template specifically designed for your backend classmates to integrate directly into a Python web framework (like Flask or Django). 

This perfectly implements the **"Python will use the website"** requirement:
- There is no separate Javascript running or making `fetch()` API calls.
- The website is just a static HTML template (`index.html`).
- The Python backend is responsible for catching the form submission, running the model, and returning the updated HTML.

## Files
- `index.html`: The frontend template.
- `css/styles.css`: All the styling rules.
- `app.py`: **A complete, working sample Flask application showing exactly how to use the website.**

## How it works (The Flow)

1. **User opens URL** -> Python serves the blank `index.html`.
2. **User fills out numbers & clicks 'Run Prediction'** -> The browser sends a traditional `POST` request to the Python backend with the form data.
3. **Python receives the data** -> Python extracts the minutes, runs the machine learning model, and gets a result.
4. **Python renders the HTML** -> Python injects the prediction logic back into `index.html` (using Jinja templates) and sends the final page back to the user.

## Running the Example Backend

You can test the integration immediately by running the provided `app.py` file!

1. Install Flask if you haven't already:
```bash
pip install flask
```

2. Run the application:
```bash
python app.py
```

3. Open your browser to http://127.0.0.1:5000 and test the form!

## Instructions for Backend Team

If you are using Django or your own Flask setup, here is what you need to do to the `index.html` file:

1. Look inside `index.html` for the form action: `<form action="/predict" method="POST">`. Change `/predict` to whatever route you want to use.
2. Look for the `<!-- When the backend returns a prediction... -->` comment near the bottom of `index.html`. 
3. Uncomment the block below it. It contains Jinja/Django template tags like `{{ prediction_label }}` and `{{ probability_low }}`.
4. When your Python `render_template` function runs, pass those two variables into the HTML so they appear on the screen!
