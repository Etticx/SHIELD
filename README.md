<div align="center">

<img src="frontend/public/landing/hawk.png" width="96" alt="SHIELD hawk logo">

# SHIELD

**Every loan decision deserves a clear reason.**

SHIELD scores an SME for financial distress from 7 ratios, shows what drove the score, and drafts advice the loan officer can use.

[See it](#see-it) · [How it works](#how-it-works) · [Results](#results) · [Quick start](#quick-start) · [API](#api)

<img src="docs/images/landing.png" width="820" alt="SHIELD landing page: Every credit decision deserves a clear reason, above a dotted drawing of a random forest">

</div>

## See it

Enter seven ratios, or pick a demo company, and get a verdict with its reasons on one screen.

<img src="docs/images/result.png" width="820" alt="SHIELD result for a sample company: 75.94%, Financially Distressed, with each ratio's effect on the score">

- **A verdict:** Financially Healthy or Financially Distressed, with the model's score
- **The reasons:** SHAP shows how far each ratio pushed the score up or down
- **Advice:** an LLM explains the result in plain English, with rule-based text as a backup
- **A record:** every evaluation is logged and can be exported as a PDF report
- **Your own dashboard:** loan volume, distressed share and recent evaluations

## How it works

1. **Learn from real companies.** The [Taiwanese Bankruptcy Prediction dataset](https://archive.ics.uci.edu/dataset/572/taiwanese+bankruptcy+prediction) has 6,819 companies. It stands in for Malaysian SMEs, because no public Malaysian dataset was found.
2. **Keep what an SME can report.** The features were ranked by Information Gain, and the top 20 were checked against the MFRS and MPERS reporting standards. Seven remained.
3. **Balance and train.** Distressed companies are rare, so SMOTE adds synthetic examples before a Random Forest is trained.
4. **Explain each score.** SHAP splits the score into one contribution per ratio, and the LLM writes its advice from those numbers.

## Results

On 1,364 companies held out from training:

| | |
|---|---|
| Distressed companies caught | **34 of 44 (77.3%)** |
| Healthy companies wrongly flagged | 107 of 1,320 (8.1%) |

The model favours catching distress over avoiding false alarms, so about 1 in 4 flagged companies is truly distressed. The same held-out set was used to choose the final model, so expect 77.3% to be slightly optimistic.

> The score ranks risk. It is not a calibrated probability of default, even where the app labels it that way.

## Quick start

You need [Python](https://www.python.org/downloads/) 3.11 or 3.12, [Node.js](https://nodejs.org) 18.17 or newer, [Docker Desktop](https://www.docker.com/products/docker-desktop) and [Git](https://git-scm.com/downloads). The commands below are for Windows Command Prompt.

**1. Get the code and start the database.**

```bat
git clone https://github.com/Etticx/SHIELD.git
cd SHIELD
docker compose up -d
```

**2. Start the backend.**

```bat
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Open `backend\.env` and set the database address:

```ini
DATABASE_URL=postgresql+asyncpg://shield:shield@localhost:5400/shield_db
```

Then run it:

```bat
python run.py
```

**3. Start the frontend** in a second terminal, from the `SHIELD` folder.

```bat
cd frontend
npm install
npm run dev
```

**4. Open http://localhost:5000** and sign in with `analyst` / `junebank1`. Pick a demo profile to try it without your own numbers.

> On macOS or Linux, use `source venv/bin/activate` and `cp` instead of `copy`. The [full setup guide](SETUP_AND_RUN.txt) has a macOS walkthrough and fixes for common errors.

## Settings

All optional, in `backend/.env`:

| Setting | What it does | If empty |
|---|---|---|
| `DATABASE_URL` | Saves evaluations for Logs and Dashboard | Scoring works, but nothing is saved |
| `GROQ_API_KEY` | Turns on LLM advice, with a key from [Groq](https://console.groq.com) | Uses rule-based advice |
| `API_KEY` | Protects the scoring and logs endpoints | They stay open |

If you set `API_KEY`, put the same value in `frontend/.env.local` as `NEXT_PUBLIC_SHIELD_API_KEY`.

## API

The backend runs at `http://localhost:8000`, with interactive docs at [`/docs`](http://localhost:8000/docs).

| Method | Endpoint | What it does |
|---|---|---|
| `GET` | `/health` | Shows whether the model, SHAP and LLM are ready |
| `POST` | `/ratios-predict` | Scores 7 ratios and returns the verdict, SHAP values and advice |
| `GET` | `/logs` | Lists past evaluations, newest first |

<details>
<summary>Example request</summary>

Each ratio is a dataset-scaled value from 0 to 1, not a raw accounting ratio.

```json
{
  "meta": {
    "company_name": "Contoh Trading Sdn Bhd",
    "ssm_number": "0000000-X",
    "loan_amount": 450000,
    "evaluator": "analyst"
  },
  "financials": {
    "net_income_to_stockholders_equity": 0.832,
    "net_income_to_total_assets": 0.6855,
    "retained_earnings_to_total_assets": 0.8875,
    "debt_ratio_percent": 0.1084,
    "net_worth_assets": 0.8916,
    "equity_to_liability": 0.0348,
    "liability_to_equity": 0.2786
  }
}
```

It returns `"classification": "Financially Distressed"` with a `probability` of about 0.76.

</details>

## Under the hood

| Part | Built with |
|---|---|
| Model | scikit-learn Random Forest, SMOTE, SHAP |
| Backend | FastAPI, SQLAlchemy, PostgreSQL |
| Frontend | Next.js, React, TypeScript, Tailwind CSS, Recharts |
| Advice | Groq, running `openai/gpt-oss-120b` |

```
backend/     API, scoring, SHAP and advice
frontend/    Landing page and web app
model/       Trained models
data/        Dataset and train/test splits
notebooks/   Model experiments
reports/     Results and analysis
```

Run the backend tests from `backend`, with the virtual environment active:

```bat
python -m unittest discover -s tests
```

## About

A final-year project by Alif Asyraf, Intelligent Systems Engineering, Universiti Teknologi MARA.

For academic use only, not for real lending decisions. JuneBank is a fictional bank. The demo login is part of the source code, so don't put this online or enter real company data as it is.
