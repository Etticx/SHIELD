"""Export a Modelling/ RF run for the backend: same fitted trees, plus feature names, re-saved under the pinned scikit-learn.
The runs were fitted on bare arrays, so the pipeline lacks the feature_names_in_ that run_prediction needs.
Usage: backend/venv/Scripts/python tools/export_rf_model.py <rf_P7_smote0.50.joblib> <output.joblib>"""
import sys
from pathlib import Path
import joblib, numpy as np, pandas as pd
from imblearn.over_sampling import SMOTE
from imblearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'backend'))
from experimental_accounting import FEATURES

model = joblib.load(sys.argv[1])
df = pd.read_csv(ROOT / 'data/preprocessed_dataset.csv', encoding='utf-8-sig', float_precision='round_trip')
df.columns = df.columns.str.strip()
_, X, _, y = train_test_split(df[FEATURES], df['Bankrupt'], test_size=0.2, random_state=42, stratify=df['Bankrupt'])
before = model.predict_proba(X.values)[:, 1]

forest = model[-1].set_params(n_jobs=1)  # the backend scores one row at a time; a thread pool only adds overhead
# SMOTE is skipped at predict time; a fresh one replaces the newer imbalanced-learn object the backend cannot introspect.
model = Pipeline([('smote', SMOTE(sampling_strategy=model[0].sampling_strategy, random_state=model[0].random_state)),
                  ('model', forest)])
for _, step in model.steps:
    step.feature_names_in_ = np.array(FEATURES, dtype=object)
joblib.dump(model, sys.argv[2], compress=3)

after = joblib.load(sys.argv[2]).predict_proba(X)[:, 1]
assert np.allclose(before, after, rtol=0, atol=1e-12), 'export changed the model scores'
pred = after >= 0.5
print('saved', sys.argv[2], '| test TP', (pred & (y == 1)).sum(), 'FN', (~pred & (y == 1)).sum(),
      'FP', (pred & (y == 0)).sum(), 'TN', (~pred & (y == 0)).sum())
