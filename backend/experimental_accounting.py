"""Raw accounting-ratio experiment; deliberately does not guess dataset encoding."""
import math
import numpy as np

FEATURES = [
    "Net Income to Stockholder's Equity", "Net Income to Total Assets",
    "Retained Earnings to Total Assets", "Debt ratio %", "Net worth/Assets",
    "Equity to Liability", "Liability to Equity",
]

def calculate_features(net_income, total_assets, total_liabilities, equity, retained_earnings):
    numbers = [net_income, total_assets, total_liabilities, equity, retained_earnings]
    if not all(math.isfinite(n) for n in numbers):
        raise ValueError('All five accounting figures must be finite numbers.')
    if total_assets <= 0 or total_liabilities <= 0 or equity == 0:
        raise ValueError('Assets and liabilities must be positive; equity cannot be zero because the ratios divide by these values.')
    ratios = [net_income/equity, net_income/total_assets, retained_earnings/total_assets,
              total_liabilities/total_assets, equity/total_assets, equity/total_liabilities,
              total_liabilities/equity]
    if not all(math.isfinite(n) for n in ratios):
        raise ValueError('The calculated ratios exceed the supported numeric range.')
    return dict(zip(FEATURES, ratios))

THRESHOLD = 0.5


def classify(probability):
    """Binary verdict used throughout SHIELD: distressed at or above the 0.5 decision threshold."""
    return 'Financially Distressed' if probability >= THRESHOLD else 'Financially Healthy'


def model_input(features):
    """One float32 row in the training column order; the model was fitted on a bare float32 array."""
    return np.array([[features[name] for name in FEATURES]], dtype=np.float32)


def run_prediction(model, features):
    if getattr(model, 'n_features_in_', len(FEATURES)) != len(FEATURES):
        raise ValueError('The model must expect exactly the seven accounting features.')
    row = model_input(features)
    probability = float(model.predict_proba(row)[0][list(model.classes_).index(1)])
    if not math.isfinite(probability) or not 0 <= probability <= 1:
        raise ValueError('The model returned an invalid score.')
    return {'bankruptcy_score': probability, 'prediction': classify(probability),
            'threshold': THRESHOLD, 'features_sent': dict(zip(FEATURES, row[0].tolist())),
            'experimental': True, 'representation': 'Raw fractions; no scaling or clipping',
            'notice': 'Experimental response to raw ratios. Dataset encoding is unverified; this score is not a validated bankruptcy probability.'}
