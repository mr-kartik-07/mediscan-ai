"""
Chest X-Ray Pneumonia Detection
Dataset: https://www.kaggle.com/datasets/paultimothymooney/chest-xray-pneumonia
Classes: NORMAL, PNEUMONIA

Run: python train_chest.py
"""

import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import EfficientNetB3
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping, ReduceLROnPlateau
import matplotlib.pyplot as plt
import os

# ── Config ──────────────────────────────────────
IMG_SIZE = 224
BATCH_SIZE = 32
EPOCHS = 30
DATASET_DIR = "data/chest_xray"   # extract Kaggle dataset here
MODEL_SAVE = "../backend/models/chest_xray_model.h5"

# ── Data Augmentation ────────────────────────────
train_gen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=15,
    width_shift_range=0.1,
    height_shift_range=0.1,
    zoom_range=0.2,
    horizontal_flip=True,
    shear_range=0.1,
    fill_mode="nearest"
)
val_gen = ImageDataGenerator(rescale=1./255)

train_data = train_gen.flow_from_directory(
    f"{DATASET_DIR}/train",
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="binary"
)
val_data = val_gen.flow_from_directory(
    f"{DATASET_DIR}/val",
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="binary"
)
test_data = val_gen.flow_from_directory(
    f"{DATASET_DIR}/test",
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="binary",
    shuffle=False
)

# ── Model: EfficientNetB3 Transfer Learning ───────
base_model = EfficientNetB3(weights="imagenet", include_top=False, input_shape=(IMG_SIZE, IMG_SIZE, 3))
base_model.trainable = False   # freeze during initial training

model = models.Sequential([
    base_model,
    layers.GlobalAveragePooling2D(),
    layers.BatchNormalization(),
    layers.Dense(256, activation="relu"),
    layers.Dropout(0.4),
    layers.Dense(128, activation="relu"),
    layers.Dropout(0.3),
    layers.Dense(1, activation="sigmoid")   # binary: Normal vs Pneumonia
])

model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
    loss="binary_crossentropy",
    metrics=["accuracy", tf.keras.metrics.AUC(name="auc")]
)
model.summary()

# ── Callbacks ────────────────────────────────────
callbacks = [
    ModelCheckpoint(MODEL_SAVE, monitor="val_auc", save_best_only=True, mode="max", verbose=1),
    EarlyStopping(monitor="val_auc", patience=7, restore_best_weights=True, mode="max"),
    ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=3, min_lr=1e-7, verbose=1)
]

# ── Phase 1: Train head only ─────────────────────
print("\n── Phase 1: Training classification head ──")
history1 = model.fit(
    train_data,
    validation_data=val_data,
    epochs=15,
    callbacks=callbacks
)

# ── Phase 2: Fine-tune top 30 layers ─────────────
print("\n── Phase 2: Fine-tuning top layers ──")
base_model.trainable = True
for layer in base_model.layers[:-30]:
    layer.trainable = False

model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
    loss="binary_crossentropy",
    metrics=["accuracy", tf.keras.metrics.AUC(name="auc")]
)
history2 = model.fit(
    train_data,
    validation_data=val_data,
    epochs=EPOCHS,
    callbacks=callbacks
)

# ── Evaluate ─────────────────────────────────────
print("\n── Test Set Evaluation ──")
results = model.evaluate(test_data)
print(f"Test Loss: {results[0]:.4f} | Test Accuracy: {results[1]*100:.2f}% | AUC: {results[2]:.4f}")

# ── Plot ─────────────────────────────────────────
plt.figure(figsize=(12, 4))
plt.subplot(1, 2, 1)
plt.plot(history2.history["accuracy"], label="Train Acc")
plt.plot(history2.history["val_accuracy"], label="Val Acc")
plt.title("Chest X-Ray Accuracy")
plt.legend()

plt.subplot(1, 2, 2)
plt.plot(history2.history["auc"], label="Train AUC")
plt.plot(history2.history["val_auc"], label="Val AUC")
plt.title("Chest X-Ray AUC")
plt.legend()

plt.tight_layout()
plt.savefig("chest_training_curves.png")
plt.show()
print(f"\nModel saved to: {MODEL_SAVE}")
