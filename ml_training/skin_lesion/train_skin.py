"""
Skin Lesion Classification (Benign vs Malignant)
Dataset: https://www.kaggle.com/datasets/fanconic/skin-cancer-malignant-vs-benign
Classes: benign, malignant

Run: python train_skin.py
"""

import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.applications import EfficientNetB3
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping, ReduceLROnPlateau
import numpy as np
import matplotlib.pyplot as plt

IMG_SIZE = 224
BATCH_SIZE = 32
EPOCHS = 30
DATASET_DIR = "data/skin_lesion"
MODEL_SAVE = "../backend/models/skin_lesion_model.h5"

# Handle class imbalance
train_gen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=30,
    width_shift_range=0.2,
    height_shift_range=0.2,
    zoom_range=0.2,
    horizontal_flip=True,
    vertical_flip=True,
    brightness_range=[0.7, 1.3],
    channel_shift_range=20.0,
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
    f"{DATASET_DIR}/test",
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="binary",
    shuffle=False
)

# Compute class weights to handle imbalance
n_benign = len(train_data.classes[train_data.classes == 0])
n_malignant = len(train_data.classes[train_data.classes == 1])
total = n_benign + n_malignant
class_weights = {
    0: total / (2 * n_benign),
    1: total / (2 * n_malignant)
}
print(f"Class weights: {class_weights}")

base_model = EfficientNetB3(weights="imagenet", include_top=False, input_shape=(IMG_SIZE, IMG_SIZE, 3))
base_model.trainable = False

model = models.Sequential([
    base_model,
    layers.GlobalAveragePooling2D(),
    layers.BatchNormalization(),
    layers.Dense(256, activation="relu"),
    layers.Dropout(0.5),
    layers.Dense(128, activation="relu"),
    layers.Dropout(0.3),
    layers.Dense(1, activation="sigmoid")
])

model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
    loss="binary_crossentropy",
    metrics=["accuracy", tf.keras.metrics.AUC(name="auc"), tf.keras.metrics.Recall(name="recall")]
)
model.summary()

callbacks = [
    ModelCheckpoint(MODEL_SAVE, monitor="val_auc", save_best_only=True, mode="max", verbose=1),
    EarlyStopping(monitor="val_auc", patience=8, restore_best_weights=True),
    ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=3, min_lr=1e-7, verbose=1)
]

print("\n── Phase 1: Train head ──")
model.fit(train_data, validation_data=val_data, epochs=15, callbacks=callbacks, class_weight=class_weights)

print("\n── Phase 2: Fine-tune ──")
base_model.trainable = True
for layer in base_model.layers[:-30]:
    layer.trainable = False

model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
    loss="binary_crossentropy",
    metrics=["accuracy", tf.keras.metrics.AUC(name="auc"), tf.keras.metrics.Recall(name="recall")]
)
history = model.fit(
    train_data, validation_data=val_data,
    epochs=EPOCHS, callbacks=callbacks, class_weight=class_weights
)

print("\n── Test Evaluation ──")
results = model.evaluate(val_data)
print(f"Accuracy: {results[1]*100:.2f}% | AUC: {results[2]:.4f} | Recall: {results[3]:.4f}")

plt.figure(figsize=(12, 4))
plt.subplot(1, 2, 1)
plt.plot(history.history["accuracy"], label="Train"); plt.plot(history.history["val_accuracy"], label="Val")
plt.title("Skin Lesion Accuracy"); plt.legend()
plt.subplot(1, 2, 2)
plt.plot(history.history["auc"], label="Train AUC"); plt.plot(history.history["val_auc"], label="Val AUC")
plt.title("Skin Lesion AUC"); plt.legend()
plt.tight_layout(); plt.savefig("skin_training_curves.png")
print(f"Model saved: {MODEL_SAVE}")
