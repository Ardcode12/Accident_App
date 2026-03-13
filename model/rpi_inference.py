#!/usr/bin/env python3
# ============================================
# FILE: rpi_inference.py
# RUNS ON: Raspberry Pi 4
# ============================================

import numpy as np
import cv2
import time
import json
import tflite_runtime.interpreter as tflite

class AccidentDetector:
    def __init__(self, model_path, config_path):
        self.interpreter = tflite.Interpreter(model_path=model_path)
        self.interpreter.allocate_tensors()
        self.input_details = self.interpreter.get_input_details()
        self.output_details = self.interpreter.get_output_details()
        with open(config_path, 'r') as f:
            self.config = json.load(f)
        self.class_names = list(self.config['classes'].values())
        print(f"Model loaded. Classes: {self.class_names}")

    def preprocess(self, frame):
        img = cv2.resize(frame, (224, 224))
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        img = img.astype(np.float32) / 255.0
        img = np.expand_dims(img, axis=0)
        return img

    def predict(self, frame):
        img = self.preprocess(frame)
        self.interpreter.set_tensor(self.input_details[0]['index'], img)
        self.interpreter.invoke()
        output = self.interpreter.get_tensor(self.output_details[0]['index'])[0]
        predicted_idx = np.argmax(output)
        return {
            "class": self.class_names[predicted_idx],
            "confidence": float(output[predicted_idx]),
            "all_probabilities": {self.class_names[i]: float(output[i]) for i in range(len(output))}
        }

    def determine_severity(self, ml_result, sensor_data):
        if ml_result["class"] == "no_accident":
            if sensor_data["vibration_g"] > 3.0:
                return "MODERATE", 0.6
            return "NO_INCIDENT", ml_result["confidence"]
        if ml_result["class"] == "normal_traffic":
            return "TRAFFIC", ml_result["confidence"]
        if ml_result["class"] == "accident":
            vib = sensor_data["vibration_g"]
            sound = sensor_data["sound_db"]
            speed = sensor_data["speed_drop_percent"]
            gas = sensor_data["gas_ppm"]
            if vib > 8.0 or gas > 500 or (sound > 115 and speed > 85):
                return "SEVERE", max(ml_result["confidence"], 0.85)
            elif vib > 3.0 or sound > 95 or speed > 60:
                return "MODERATE", max(ml_result["confidence"], 0.70)
            else:
                return "MINOR", ml_result["confidence"]
        return "UNKNOWN", 0.0

if __name__ == "__main__":
    detector = AccidentDetector(
        model_path="/home/pi/models/accident_model_fp16.tflite",
        config_path="/home/pi/models/model_config.json"
    )
    camera = cv2.VideoCapture(0)
    print("Starting detection...")
    while True:
        ret, frame = camera.read()
        if not ret:
            continue
        result = detector.predict(frame)
        sensor_data = {"vibration_g": 0.2, "sound_db": 65.0, "speed_drop_percent": 10.0, "gas_ppm": 30}
        severity, confidence = detector.determine_severity(result, sensor_data)
        print(f"ML: {result['class']} ({result['confidence']:.0%}) | Severity: {severity} ({confidence:.0%})")
        time.sleep(0.5)
