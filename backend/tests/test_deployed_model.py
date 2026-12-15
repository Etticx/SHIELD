import unittest
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import train_test_split

import main
from config import Settings
from experimental_accounting import FEATURES, model_input


class DeployedModelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        path = Settings.model_fields['model_path'].default
        cls.model = joblib.load(Path(main.__file__).parent / path)

    def test_is_the_thesis_random_forest(self):
        forest = self.model[-1]
        self.assertEqual(type(forest).__name__, 'RandomForestClassifier')
        self.assertEqual((forest.n_estimators, forest.max_depth, forest.min_samples_split), (200, 6, 2))
        self.assertEqual(self.model[0].sampling_strategy, 0.5)

    def test_reproduces_held_out_results(self):
        # The model was trained on the dataset's own (rescaled) values, not raw accounting ratios.
        df = pd.read_csv(Path(main.__file__).parents[1] / 'data/preprocessed_dataset.csv', encoding='utf-8-sig')
        df.columns = df.columns.str.strip()
        _, X, _, y = train_test_split(df[FEATURES], df['Bankrupt'], test_size=0.2, random_state=42, stratify=df['Bankrupt'])
        pred = self.model.predict_proba(X.to_numpy(np.float32))[:, 1] >= main.THRESHOLD
        self.assertEqual(confusion_matrix(y, pred).ravel().tolist(), [1213, 107, 10, 34])

    def test_shap_is_additive_in_probability_units(self):
        import shap
        explainer = shap.TreeExplainer(self.model[-1], feature_perturbation='tree_path_dependent')
        features = dict(zip(FEATURES, [0.84, 0.81, 0.94, 0.11, 0.89, 0.03, 0.28]))
        out = explainer(model_input(features), check_additivity=False)
        prob = self.model.predict_proba(model_input(features))[0, 1]
        self.assertAlmostEqual(out.base_values[0, 1], 0.333, places=2)
        self.assertAlmostEqual(out.base_values[0, 1] + out.values[0, :, 1].sum(), prob, places=9)

    def test_binary_verdict(self):
        self.assertEqual(main.classify(0.4999), 'Financially Healthy')
        self.assertEqual(main.classify(0.5), 'Financially Distressed')


if __name__ == '__main__':
    unittest.main()
