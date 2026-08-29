"""
CardioPredict AI — Heart Failure Mortality Model Training
==========================================================

Trains and evaluates two models on the UCI Heart Failure Clinical Records dataset:
  1. A linear SVM classifier (baseline).
  2. A small feed-forward neural network (Keras) with dropout + early stopping.

Usage:
    python train_model.py --data heart_failure_clinical_records_dataset.csv
"""

import argparse
import pickle

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn import svm
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

from tensorflow.keras import callbacks
from tensorflow.keras.layers import Dense, Dropout
from tensorflow.keras.models import Sequential

RISK_COLS = [
    "age",
    "creatinine_phosphokinase",
    "ejection_fraction",
    "high_blood_pressure",
    "platelets",
    "serum_creatinine",
    "serum_sodium",
    "time",
]


def load_data(path: str) -> pd.DataFrame:
    data = pd.read_csv(path)
    print(data.info())
    print(data.describe())
    print("Missing values per column:\n", data.isnull().sum())
    return data


def explore(data: pd.DataFrame, out_dir: str = "."):
    """Quick EDA plots — saved to disk instead of shown interactively."""
    colors = ["#00FF00", "#FF0000"]

    ax = sns.countplot(x=data["DEATH_EVENT"], palette=colors)
    ax.bar_label(ax.containers[0])
    plt.title("Death Event Count")
    plt.savefig(f"{out_dir}/death_event_count.png", bbox_inches="tight")
    plt.close()

    plt.subplots(figsize=(10, 10))
    sns.heatmap(data.corr(), annot=True, cmap="coolwarm", fmt=".2f")
    plt.title("Feature Correlation Heatmap")
    plt.savefig(f"{out_dir}/correlation_heatmap.png", bbox_inches="tight")
    plt.close()

    for col in RISK_COLS:
        plt.figure(figsize=(8, 6))
        sns.boxplot(x=data["DEATH_EVENT"], y=data[col], data=data, palette=colors)
        sns.swarmplot(x=data["DEATH_EVENT"], y=data[col], color="black", alpha=0.4)
        plt.title(f"{col} by DEATH_EVENT")
        plt.savefig(f"{out_dir}/box_{col}.png", bbox_inches="tight")
        plt.close()


def prepare_features(data: pd.DataFrame):
    X = data.drop("DEATH_EVENT", axis=1)
    y = data["DEATH_EVENT"]

    scaler = StandardScaler()
    X_scaled = pd.DataFrame(scaler.fit_transform(X), columns=X.columns)

    return X_scaled, y, scaler


def train_svm(x_train, y_train, x_test, y_test):
    model = svm.SVC(kernel="linear", C=1.0, random_state=42, probability=True)
    model.fit(x_train, y_train)
    y_pred = model.predict(x_test)
    print("\n=== SVM classification report ===")
    print(classification_report(y_test, y_pred))
    print(confusion_matrix(y_test, y_pred))
    return model


def train_dnn(x_train, y_train, x_test, y_test, input_dim: int):
    early_stopping = callbacks.EarlyStopping(
        patience=20, restore_best_weights=True, min_delta=0.001
    )

    model = Sequential(
        [
            Dense(16, activation="relu", input_dim=input_dim),
            Dense(8, activation="relu"),
            Dropout(0.25),
            Dense(8, activation="relu"),
            Dropout(0.5),
            Dense(1, activation="sigmoid"),
        ]
    )
    model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
    model.summary()

    history = model.fit(
        x_train,
        y_train,
        epochs=100,
        batch_size=25,
        validation_split=0.2,
        callbacks=[early_stopping],
        verbose=2,
    )

    history_df = pd.DataFrame(history.history)
    plt.plot(history_df["loss"], label="training_loss")
    plt.plot(history_df["val_loss"], label="validation_loss")
    plt.legend()
    plt.title("DNN Loss")
    plt.savefig("dnn_loss.png", bbox_inches="tight")
    plt.close()

    plt.plot(history_df["accuracy"], label="training_accuracy")
    plt.plot(history_df["val_accuracy"], label="validation_accuracy")
    plt.legend()
    plt.title("DNN Accuracy")
    plt.savefig("dnn_accuracy.png", bbox_inches="tight")
    plt.close()

    y_pred = (model.predict(x_test) > 0.5).astype(int)
    print("\n=== DNN classification report ===")
    print(classification_report(y_test, y_pred))
    print(confusion_matrix(y_test, y_pred))
    return model


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--data",
        default="heart_failure_clinical_records_dataset.csv",
        help="Path to the heart failure clinical records CSV",
    )
    parser.add_argument("--skip-eda", action="store_true", help="Skip saving EDA plots")
    args = parser.parse_args()

    data = load_data(args.data)

    if not args.skip_eda:
        explore(data)

    X_scaled, y, scaler = prepare_features(data)
    x_train, x_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42
    )

    svm_model = train_svm(x_train, y_train, x_test, y_test)
    dnn_model = train_dnn(x_train, y_train, x_test, y_test, input_dim=X_scaled.shape[1])

    # Persist artifacts for the backend/edge function to reuse.
    with open("svm_model.pkl", "wb") as f:
        pickle.dump(svm_model, f)
    with open("scaler.pkl", "wb") as f:
        pickle.dump(scaler, f)
    dnn_model.save("dnn_model.keras")

    print("\nSaved: svm_model.pkl, scaler.pkl, dnn_model.keras")


if __name__ == "__main__":
    main()
