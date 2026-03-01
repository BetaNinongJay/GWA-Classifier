# Academic Performance Classifier (Vanilla HTML/CSS/JS)

This is a **no-React** version of your Web MVP. It matches the same core behavior:
- sliders for minutes by category
- demo classifier prediction (HIGH vs LOW)
- optional API mode (`POST /predict`)
- bar chart that updates live
- export JSON payload

## Files
- `index.html`
- `css/styles.css`
- `js/app.js` (UI + state + rendering)
- `js/model.js` (demo classifier + helpers)
- `js/api.js` (API call helper)

## Run locally
Because browsers restrict `fetch()` from `file://`, run it with a local server:

### Option A: Python
```bash
cd gwa-classifier-vanilla
python -m http.server 5500
```
Then open:
- http://localhost:5500

### Option B: VS Code
Use the "Live Server" extension.

## API contract (what the frontend sends)
`POST http://localhost:8000/predict`

Request JSON:
```json
{
  "entertainment_mins": 180,
  "education_business_mins": 60,
  "games_mins": 45,
  "health_wellness_mins": 20
}
```

Response JSON:
```json
{
  "p_low": 0.63,
  "label": "LOW",
  "model": "DecisionTree" 
}
```

Notes:
- `p_low` must be in `[0, 1]`
- enable CORS on your backend if you call it from a different origin/port
