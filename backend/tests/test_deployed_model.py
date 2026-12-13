import unittest
from pathlib import Path

import joblib
import pandas as pd
from sklearn.metrics import confusion_matrix
from sklearn.model_selection import train_test_split

import main
from config import Settings
from experimental_accounting import FEATURES


class DeployedModelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        path = Settings.model_fields['model_path'].default
        cls.model = joblib.load(Path(main.__file__).parent / path)

    def test_is_the_selected_random_forest_run(self):
        forest = self.model[-1]
        self.assertEqual(type(forest).__name__, 'RandomForestClassifier')
        self.assertEqual((forest.n_estimators, forest.max_depth), (200, 6))
        self.assertEqual(self.model[0].sampling_strategy, 0.5)

    def test_reproduces_held_out_results(self):
        # Dataset rows, not raw ratios: the model was trained on the dataset's rescaled values.
        df = pd.read_csv(Path(main.__file__).parents[1] / 'data/preprocessed_dataset.csv', encoding='utf-8-sig')
        df.columns = df.columns.str.strip()
        _, X, _, y = train_test_split(df[FEATURES], df['Bankrupt'], test_size=0.2, random_state=42, stratify=df['Bankrupt'])
        pred = self.model.predict_proba(X)[:, 1] >= main.HIGH_THRESHOLD
        self.assertEqual(confusion_matrix(y, pred).ravel().tolist(), [1213, 107, 10, 34])

    def test_band_edges(self):
        self.assertEqual(main.risk_band(0.3127)[0], 'Low Risk')
        self.assertEqual(main.risk_band(main.MEDIUM_THRESHOLD)[0], 'Medium Risk')
        self.assertEqual(main.risk_band(0.5)[0], 'High Risk')


if __name__ == '__main__':
    unittest.main()
