"""Verify the deployed thesis RF: reproduce the 80:20 test confusion matrix and check SHAP additivity.

Loads the model exactly as the backend does (config path, float32 rows in training column order,
TreeExplainer on the final pipeline step) and rebuilds the test set from the original Excel file.
Usage (from SHIELD/): backend/venv/Scripts/python tools/verify_rf_model.py [path/to/dataset.xlsx]
"""
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import train_test_split

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'backend'))
from config import settings  # noqa: E402
from experimental_accounting import FEATURES, THRESHOLD  # noqa: E402

DATA = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / 'Modelling/bankruptcy_italian_companies_2023.xlsx'
EXPECTED = {'TP': 34, 'FN': 10, 'FP': 107, 'TN': 1213}

model = joblib.load(ROOT / 'backend' / settings.model_path)
print('model:', settings.model_path)

df = pd.read_excel(DATA)
df.columns = df.columns.str.strip()
df = df.drop(columns=['Company', 'Net Income Flag'])
y = df.pop('Bankrupt').astype(int)
_, X_test, _, y_test = train_test_split(df, y, test_size=0.2, stratify=y, random_state=42)
X = X_test[FEATURES].to_numpy(np.float32)

prob = model.predict_proba(X)[:, 1]
tn, fp, fn, tp = confusion_matrix(y_test, prob >= THRESHOLD, labels=[0, 1]).ravel()
got = {'TP': int(tp), 'FN': int(fn), 'FP': int(fp), 'TN': int(tn)}
print(f'test rows {len(y_test)} | threshold {THRESHOLD} | {got}')

explainer = shap.TreeExplainer(model[-1], feature_perturbation='tree_path_dependent')
rows = [0, 1, 2] + [int(i) for i in np.flatnonzero(y_test.to_numpy())[:2]]
out = explainer(X[rows], check_additivity=False)
base = out.base_values[:, 1]
print(f'SHAP base value (class 1): {base[0]:.6f}')
for i, r in enumerate(rows):
    total = base[i] + out.values[i, :, 1].sum()
    print(f'  row {r:4d}: base + sum(SHAP) = {total:.10f} | predicted = {prob[r]:.10f} | diff {abs(total - prob[r]):.1e}')

ok_cm = got == EXPECTED
ok_base = abs(base[0] - 0.333) < 0.01
ok_add = np.allclose(base + out.values[:, :, 1].sum(axis=1), prob[rows], atol=1e-9)
print('confusion matrix', 'OK' if ok_cm else f'MISMATCH, expected {EXPECTED}')
print('base value', 'OK' if ok_base else 'MISMATCH, expected about 0.333')
print('SHAP additivity', 'OK' if ok_add else 'MISMATCH')
sys.exit(0 if ok_cm and ok_base and ok_add else 1)
