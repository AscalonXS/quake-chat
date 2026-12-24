
"""
evaluate_aftershock.py

Evaluate the QuakeChat aftershock ensemble:
1. HistGradientBoostingRegressor
2. MLPRegressor
3. 50/50 Ensemble
4. Median baseline
5. Zero baseline

Uses a chronological holdout and purges training samples
whose 7-day target windows overlap the test period.

Does NOT modify or overwrite the production model.
"""

import os
from pathlib import Path

import numpy as np
import pandas as pd

from sklearn.metrics import mean_absolute_error, mean_squared_error

import train_aftershock_ai as trainer


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)

CATALOG_PATH = ROOT / trainer.CATALOG_PATH
OUTPUT_PATH = ROOT / "aftershock_evaluation.csv"

TEST_RATIO = 0.20
MAX_TARGET_WINDOW = 7 * 86400  # 7 days in seconds


# --------------------------------------------------
# RECONSTRUCT EVENT TIMESTAMPS
# Must use the same filtering as build_all_sequences()
# --------------------------------------------------

def get_event_timestamps(df):

    df = df.copy()

    df["dt"] = pd.to_datetime(
        df["time_utc"],
        utc=True,
        errors="coerce"
    )

    df = (
        df.dropna(subset=["dt", "lat", "lon", "mag"])
        .sort_values("dt")
        .reset_index(drop=True)
    )

    epoch = pd.Timestamp("1970-01-01", tz="UTC")

    times_s = (
        (df["dt"] - epoch)
        .dt.total_seconds()
        .values
    )

    t_min = times_s[0] + 30 * 86400
    t_max = times_s[-1] - MAX_TARGET_WINDOW

    valid_idxs = np.where(
        (times_s >= t_min) &
        (times_s <= t_max)
    )[0]

    return times_s[valid_idxs]


# --------------------------------------------------
# METRICS
# --------------------------------------------------

def calculate_metrics(actual, predicted):

    predicted = np.maximum(predicted, 0)

    mae = mean_absolute_error(actual, predicted)

    rmse = np.sqrt(
        mean_squared_error(actual, predicted)
    )

    return mae, rmse


def calculate_skill(model_mae, baseline_mae):

    if baseline_mae == 0:
        return np.nan

    return 1 - (model_mae / baseline_mae)


# --------------------------------------------------
# MAIN EVALUATION
# --------------------------------------------------

def evaluate():

    print("=" * 65)
    print("       Q U A K E C H A T   A F T E R S H O C K")
    print("                 MODEL EVALUATION")
    print("=" * 65)

    # Load catalog
    print("\n[1/5] Loading earthquake catalog...")

    df = pd.read_csv(CATALOG_PATH)

    # Use the exact feature and target generation
    # from the original training implementation.
    X, Y = trainer.build_all_sequences(df)

    event_times = get_event_timestamps(df)

    if len(X) != len(event_times):
        raise ValueError(
            "Timestamp and training sequence counts do not match."
        )

    print(f"Total samples: {len(X):,}")
    print(f"Features: {X.shape[1]}")
    print(f"Prediction targets: {len(trainer.TARGETS)}")

    # Chronological split
    print("\n[2/5] Creating chronological train/test split...")

    split_idx = int(len(X) * (1 - TEST_RATIO))

    test_start = event_times[split_idx]

    # Remove training examples whose 7-day future
    # labels could overlap the test period.
    train_mask = (
        event_times[:split_idx]
        < test_start - MAX_TARGET_WINDOW
    )

    X_train = X[:split_idx][train_mask]
    Y_train = Y[:split_idx][train_mask]

    X_test = X[split_idx:]
    Y_test = Y[split_idx:]

    if len(X_train) == 0 or len(X_test) == 0:
        raise ValueError("Training or test set is empty.")

    print(f"Training samples: {len(X_train):,}")
    print(f"Purged samples: {split_idx - len(X_train):,}")
    print(f"Testing samples: {len(X_test):,}")

    print(
        "Test start:",
        pd.to_datetime(test_start, unit="s", utc=True)
    )

    # Store evaluation results
    results = []

    # Evaluate each target independently
    print("\n[3/5] Training and evaluating models...")

    for j, target in enumerate(trainer.TARGETS):

        print("\n" + "-" * 65)
        print(f"TARGET: {target}")
        print("-" * 65)

        # Actual counts (undo log1p)
        actual = np.expm1(Y_test[:, j])

        # Training counts for baseline
        train_counts = np.expm1(Y_train[:, j])

        # Train both models
        gbdt, mlp = trainer._make_pair()

        print("Training Gradient Boosting...")
        gbdt.fit(X_train, Y_train[:, j])

        print("Training Neural Network...")
        mlp.fit(X_train, Y_train[:, j])

        # Predict in logarithmic space
        pred_gbdt_log = gbdt.predict(X_test)
        pred_mlp_log = mlp.predict(X_test)

        pred_ensemble_log = (
            0.5 * pred_gbdt_log +
            0.5 * pred_mlp_log
        )

        # Convert predictions back to event counts
        def inverse_transform(pred):
            return np.maximum(
                0,
                np.expm1(np.clip(pred, 0, 20))
            )

        predictions = {
            "HistGradientBoosting": inverse_transform(
                pred_gbdt_log
            ),
            "MLPRegressor": inverse_transform(
                pred_mlp_log
            ),
            "Ensemble": inverse_transform(
                pred_ensemble_log
            ),
            "MedianBaseline": np.full(
                len(actual),
                np.median(train_counts)
            ),
            "ZeroBaseline": np.zeros(len(actual))
        }

        # Evaluate every approach
        for model_name, predicted in predictions.items():

            mae, rmse = calculate_metrics(
                actual,
                predicted
            )

            zero_mae = mean_absolute_error(
                actual,
                np.zeros(len(actual))
            )

            median_mae = mean_absolute_error(
                actual,
                np.full(
                    len(actual),
                    np.median(train_counts)
                )
            )

            results.append({
                "target": target,
                "model": model_name,
                "MAE": mae,
                "RMSE": rmse,
                "Skill_vs_Zero": calculate_skill(
                    mae, zero_mae
                ),
                "Skill_vs_Median": calculate_skill(
                    mae, median_mae
                ),
                "Mean_Actual_Count": np.mean(actual),
                "Zero_Actual_Rate": np.mean(actual == 0),
                "Test_Samples": len(actual),
                "Train_Samples": len(X_train)
            })

            print(
                f"{model_name:<25}"
                f" MAE: {mae:9.4f}"
                f" | RMSE: {rmse:9.4f}"
            )

        print(
            f"Actual mean count: {np.mean(actual):.4f}"
        )

        print(
            f"Zero-count rate: {np.mean(actual == 0) * 100:.2f}%"
        )

    # Save CSV
    print("\n[4/5] Saving evaluation results...")

    results_df = pd.DataFrame(results)

    results_df.to_csv(
        OUTPUT_PATH,
        index=False
    )

    # Display comparison
    print("\n[5/5] FINAL EVALUATION SUMMARY")

    for target in trainer.TARGETS:

        subset = results_df[
            results_df["target"] == target
        ]

        print(f"\n{target}")

        print(
            subset[
                ["model", "MAE", "RMSE",
                 "Skill_vs_Zero", "Skill_vs_Median"]
            ].to_string(index=False)
        )

    print("\n" + "=" * 65)
    print("EVALUATION COMPLETED")
    print(f"Results saved to: {OUTPUT_PATH}")
    print("=" * 65)


if __name__ == "__main__":
    evaluate()
