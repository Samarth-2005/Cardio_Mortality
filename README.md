# CardioPredict AI — Heart Failure Mortality Prediction

Mini Project (VTU / BE — AI & ML) by Achal Kumari V, Samarth Soudri, and Tanishk Sanjeev Bavachi,
Bangalore Technological Institute, guided by Dr. G. Gayatri Tanuja.

An intelligent, data-driven system to analyse and predict heart-failure–related mortality using
clinical and demographic data. The project has three parts:

- **`ml/`** — model training pipeline (SVM + Keras neural network) on the
  UCI/Kaggle *Heart Failure Clinical Records* dataset.
- **`supabase/functions/predict-mortality/`** — a serverless edge function that scores a
  patient's risk and optionally generates lifestyle/medication recommendations via an LLM.
- **`frontend/`** — a React + TypeScript + Tailwind + shadcn/ui web app (login, patient
  intake form, risk dashboard, AI health chat, doctor consultation booking, history, and
  profile pages).

## Repository layout

```
cardio-mortality/
├── ml/
│   ├── train_model.py          # data prep, EDA, SVM + Keras DNN training
│   └── requirements.txt
├── supabase/
│   └── functions/
│       └── predict-mortality/
│           └── index.ts        # Deno edge function: risk scoring + recommendations
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css
│   │   └── pages/
│   │       ├── Index.tsx
│   │       ├── AuthPage.tsx
│   │       ├── AIHealthMonitorPage.tsx
│   │       ├── DoctorConsultationPage.tsx
│   │       ├── HistoryPage.tsx
│   │       ├── NotificationsPage.tsx
│   │       ├── ProfilePage.tsx
│   │       ├── AdminPage.tsx
│   │       └── NotFound.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── vite.config.ts
│   └── index.html
└── README.md
```

## Getting started

### 1. Machine learning model

```bash
cd ml
pip install -r requirements.txt
# place heart_failure_clinical_records_dataset.csv in this folder
python train_model.py
```

Dataset: [Heart Failure Clinical Records](https://archive.ics.uci.edu/dataset/519/heart+failure+clinical+records)
(299 patients, 12 clinical features + `DEATH_EVENT` label).

### 2. Edge function (Supabase)

```bash
cd supabase
supabase functions deploy predict-mortality
supabase secrets set LOVABLE_API_KEY=xxxx        # optional: for AI-generated recommendations
supabase secrets set ML_MODEL_ENDPOINT=https://...  # optional: external model hosting
supabase secrets set ML_MODEL_API_KEY=xxxx
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Create a `.env` file with:

```
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## How risk is scored

If an external ML model endpoint is configured, the edge function calls it. Otherwise it
falls back to a transparent, weighted rule-based score built from:

- Age, ejection fraction, serum creatinine, serum sodium, platelets, CPK
- Comorbidities: hypertension, diabetes, anaemia, smoking
- Protective effect of ACE inhibitors, beta blockers, ARBs, diuretics, statins

The score is clipped to 0–100% and bucketed into **Low / Moderate / High** risk.

## License

For academic use — Department of AI & ML, Bangalore Technological Institute (2025–2026).
