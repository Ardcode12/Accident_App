#!/usr/bin/env python3
"""
Accident Detection Script — Runs on Laptop
Reads video stream from mobile (IP Webcam), runs ML model, triggers alerts.

Supports multiple model formats (TFLite preferred over H5):
  1. accident_model_fp16.tflite  (FP16-quantized TFLite)
  2. accident_model_int8.tflite  (INT8-quantized TFLite)
  3. accident_model_standard.tflite (full-precision TFLite)
  4. best_model.h5 (Keras H5 file)

Classes: no_accident, normal_traffic, accident

Usage:
    python detector.py --stream http://<phone-ip>:8080/video --backend http://<laptop-ip>:8000
    python detector.py --test  (smoke test with dummy frame)
"""

import numpy as np
import os
import sys
import argparse
import json
import time
import threading
import requests

# Try to import TensorFlow or TFLite
try:
    import tensorflow as tf
    USE_TFLITE_RUNTIME = False
except ImportError:
    try:
        import tflite_runtime.interpreter as tflite
        USE_TFLITE_RUNTIME = True
    except ImportError:
        print("Error: Install tensorflow or tflite_runtime")
        sys.exit(1)

import cv2

# ─── Configuration ───
DEFAULT_STREAM_URL = "http://10.197.107.56:8080/video"  # IP Webcam default on hotspot
DEFAULT_BACKEND_URL = "http://localhost:8000"
CONFIDENCE_THRESHOLD = 0.7
COOLDOWN_SECONDS = 30
INFERENCE_INTERVAL = 0.3  # seconds between inferences

# Image size expected by the model
IMG_SIZE = (224, 224)

# 3-class model from Colab training
CLASS_NAMES = ['no_accident', 'normal_traffic', 'accident']

# Model directory — look in same dir as script first, fallback to backend/model/
_SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
_PARENT_MODEL_DIR = os.path.join(os.path.dirname(_SCRIPT_DIR), "model")
MODEL_DIR = _SCRIPT_DIR if os.path.exists(os.path.join(_SCRIPT_DIR, "accident_model_fp16.tflite")) or \
                           os.path.exists(os.path.join(_SCRIPT_DIR, "best_model.h5")) else _PARENT_MODEL_DIR


MODEL_PATHS = {
    'tflite_fp16': os.path.join(MODEL_DIR, 'accident_model_fp16.tflite'),
    'tflite_int8': os.path.join(MODEL_DIR, 'accident_model_int8.tflite'),
    'tflite_standard': os.path.join(MODEL_DIR, 'accident_model_standard.tflite'),
    'h5': os.path.join(MODEL_DIR, 'best_model.h5'),
}


class AccidentDetector:
    def __init__(self, model_type='auto'):
        """
        Load the best available model.
        model_type: 'auto', 'h5', 'tflite_fp16', 'tflite_int8', 'tflite_standard'
        """
        self.model = None
        self.interpreter = None
        self.model_type = model_type
        self._load_model()

    def _load_model(self):
        """Load the best available model (TFLite preferred over H5)."""
        print("Loading accident detection model...")

        if self.model_type == 'auto':
            # Priority: FP16 TFLite > INT8 TFLite > Standard TFLite > H5
            for mtype in ['tflite_fp16', 'tflite_int8', 'tflite_standard', 'h5']:
                if os.path.exists(MODEL_PATHS.get(mtype, '')):
                    self.model_type = mtype
                    break

        model_path = MODEL_PATHS.get(self.model_type)

        if not model_path or not os.path.exists(model_path):
            print(f"❌ Model not found!")
            print(f"   Please copy your Colab-trained model to: {MODEL_DIR}")
            print(f"   Expected files (in priority order):")
            for name, path in MODEL_PATHS.items():
                exists = "✅" if os.path.exists(path) else "❌"
                print(f"     {exists} {os.path.basename(path)}")
            sys.exit(1)

        if self.model_type == 'h5':
            self.model = tf.keras.models.load_model(model_path)
            print(f"✅ Loaded H5 model: {model_path}")
        else:
            # TFLite model
            if USE_TFLITE_RUNTIME:
                self.interpreter = tflite.Interpreter(model_path=model_path)
            else:
                self.interpreter = tf.lite.Interpreter(model_path=model_path)
            self.interpreter.allocate_tensors()
            self.input_details = self.interpreter.get_input_details()
            self.output_details = self.interpreter.get_output_details()
            print(f"✅ Loaded TFLite model ({self.model_type}): {model_path}")

        print(f"   Classes: {CLASS_NAMES}")
        print(f"   Input size: {IMG_SIZE}")

    def preprocess(self, frame):
        """Resize and normalize frame for model input."""
        img = cv2.resize(frame, IMG_SIZE)
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        img = img.astype(np.float32) / 255.0
        img = np.expand_dims(img, axis=0)
        return img

    def predict(self, frame):
        """Run inference on a single frame."""
        img = self.preprocess(frame)

        if self.model_type == 'h5':
            output = self.model.predict(img, verbose=0)[0]
        else:
            self.interpreter.set_tensor(self.input_details[0]['index'], img)
            self.interpreter.invoke()
            output = self.interpreter.get_tensor(self.output_details[0]['index'])[0]

        predicted_idx = np.argmax(output)
        return {
            "class": CLASS_NAMES[predicted_idx],
            "confidence": float(output[predicted_idx]),
            "all_probabilities": {
                CLASS_NAMES[i]: float(output[i]) for i in range(len(output))
            }
        }


class FrameGrabber:
    """Threaded frame grabber — always keeps the latest frame, discards old ones.
    Solves the OpenCV buffer lag issue with IP Webcam streams."""

    def __init__(self, stream_url):
        self.stream_url = stream_url
        self.cap = cv2.VideoCapture(stream_url)
        # Try to minimize internal buffer
        self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        self.frame = None
        self.ret = False
        self.lock = threading.Lock()
        self.stopped = False
        self.thread = threading.Thread(target=self._grab_loop, daemon=True)
        self.thread.start()

    def _grab_loop(self):
        """Continuously read frames, keeping only the latest."""
        while not self.stopped:
            ret, frame = self.cap.read()
            with self.lock:
                self.ret = ret
                self.frame = frame
            if not ret:
                time.sleep(0.1)  # Brief pause before retry on failure

    def read(self):
        """Return the latest frame (non-blocking)."""
        with self.lock:
            return self.ret, self.frame.copy() if self.frame is not None else None

    def isOpened(self):
        return self.cap.isOpened()

    def release(self):
        self.stopped = True
        self.thread.join(timeout=2)
        self.cap.release()

    def reconnect(self, stream_url=None):
        """Reconnect to a (possibly new) stream."""
        self.stopped = True
        self.thread.join(timeout=2)
        self.cap.release()
        if stream_url:
            self.stream_url = stream_url
        self.cap = cv2.VideoCapture(self.stream_url)
        self.cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
        self.stopped = False
        self.thread = threading.Thread(target=self._grab_loop, daemon=True)
        self.thread.start()


def get_latest_location(backend_url):
    """Fetch latest GPS location from backend (sent by mobile app)."""
    try:
        resp = requests.get(f"{backend_url}/api/location/latest", timeout=2)
        if resp.status_code == 200:
            data = resp.json()
            return data.get("lat"), data.get("lng")
    except Exception as e:
        print(f"  [GPS] Could not fetch location: {e}")
    return None, None


def trigger_alert(backend_url, confidence, lat, lng):
    """Send accident alert to backend → ESP and mobile drivers get notified."""
    try:
        payload = {
            "severity": "HIGH" if confidence > 0.85 else "MEDIUM",
            "message": f"Accident detected by ML (confidence: {confidence:.1%})",
            "ml_confidence": confidence,
            "location_lat": lat,
            "location_lng": lng
        }
        resp = requests.post(f"{backend_url}/api/esp/alert", json=payload, timeout=5)
        if resp.status_code == 200:
            data = resp.json()
            print(f"  ✅ ALERT SENT! Alert ID: {data.get('id')}, Accident ID: {data.get('accident_id')}")
            return True
        else:
            print(f"  ❌ Alert failed: {resp.status_code} - {resp.text}")
    except Exception as e:
        print(f"  ❌ Alert error: {e}")
    return False


def run_detection(stream_url, backend_url, model_type):
    """Main detection loop."""
    print("=" * 60)
    print("  ACCIDENT DETECTION SYSTEM")
    print("=" * 60)
    print(f"  Stream: {stream_url}")
    print(f"  Backend: {backend_url}")
    print(f"  Confidence threshold: {CONFIDENCE_THRESHOLD:.0%}")
    print(f"  Cooldown: {COOLDOWN_SECONDS}s")
    print("=" * 60)

    # Load model
    detector = AccidentDetector(model_type)

    # Connect to video stream using threaded grabber (eliminates buffer lag)
    print(f"\nConnecting to video stream: {stream_url}")
    grabber = FrameGrabber(stream_url)

    if not grabber.isOpened():
        print("❌ ERROR: Cannot connect to video stream!")
        print("  Make sure:")
        print("  1. IP Webcam app is running on your phone")
        print("  2. Phone and laptop are on the same WiFi network")
        print(f"  3. Stream URL is correct: {stream_url}")
        return

    # Wait briefly for the grabber thread to fetch the first frame
    time.sleep(1)

    print("✅ Connected to video stream (threaded grabber — zero buffer lag)!")
    print("\nStarting detection... (Press Ctrl+C to stop)\n")

    last_alert_time = 0
    frame_count = 0

    try:
        while True:
            ret, frame = grabber.read()
            if not ret or frame is None:
                print("⚠️ Lost video stream, reconnecting...")
                time.sleep(2)
                grabber.reconnect(stream_url)
                time.sleep(1)  # Wait for first frame
                continue

            frame_count += 1

            # Run prediction on the LATEST frame (no buffer lag)
            result = detector.predict(frame)
            pred_class = result["class"]
            confidence = result["confidence"]

            # Status line
            status_icon = "🔴" if pred_class == "accident" else "🟢" if pred_class == "no_accident" else "🔵"
            print(f"  {status_icon} Frame {frame_count:5d} | "
                  f"{pred_class:15s} ({confidence:6.1%}) | "
                  f"Probs: {json.dumps({k: f'{v:.1%}' for k, v in result['all_probabilities'].items()})}")

            # Check for accident
            if pred_class == "accident" and confidence >= CONFIDENCE_THRESHOLD:
                current_time = time.time()

                if current_time - last_alert_time > COOLDOWN_SECONDS:
                    print(f"\n  🚨🚨🚨 ACCIDENT DETECTED! Confidence: {confidence:.1%}")

                    # Get GPS location
                    lat, lng = get_latest_location(backend_url)

                    # Guard: do NOT send alert without a real GPS fix.
                    # lat/lng == None means the mobile app hasn't sent GPS yet.
                    # lat/lng == 0.0 means an invalid default — also blocked.
                    if not lat or not lng or (lat == 0.0 and lng == 0.0):
                        print(f"  ⛔ ALERT BLOCKED — No valid GPS location available. "
                              f"Make sure the mobile app is running and has GPS permission.")
                    else:
                        print(f"  📍 Location: ({lat}, {lng})")
                        # Trigger alert only when we have a real location
                        if trigger_alert(backend_url, confidence, lat, lng):
                            last_alert_time = current_time
                            print(f"  ⏱️ Cooldown: {COOLDOWN_SECONDS}s before next alert\n")
                else:
                    remaining = int(COOLDOWN_SECONDS - (current_time - last_alert_time))
                    print(f"  ⏱️ Cooldown active ({remaining}s remaining)")

            # Small delay to control inference rate
            time.sleep(INFERENCE_INTERVAL)

    except KeyboardInterrupt:
        print("\n\n🛑 Detection stopped by user")
    finally:
        grabber.release()
        print("Camera released. Goodbye!")


def smoke_test(model_type, backend_url):
    """Quick test: load model, process dummy frame, check backend connectivity."""
    print("=" * 60)
    print("  SMOKE TEST")
    print("=" * 60)

    # Test 1: Model loading
    print("\n1. Loading model...")
    try:
        detector = AccidentDetector(model_type)
        print("   ✅ Model loaded!")
    except Exception as e:
        print(f"   ❌ Model load failed: {e}")
        return

    # Test 2: Dummy prediction
    print("\n2. Running dummy prediction...")
    try:
        dummy_frame = np.random.randint(0, 255, (480, 640, 3), dtype=np.uint8)
        result = detector.predict(dummy_frame)
        print(f"   ✅ Prediction: {result['class']} ({result['confidence']:.1%})")
        print(f"   Probabilities: {json.dumps({k: f'{v:.1%}' for k, v in result['all_probabilities'].items()})}")
    except Exception as e:
        print(f"   ❌ Prediction failed: {e}")

    # Test 3: Backend connectivity
    print(f"\n3. Checking backend ({backend_url})...")
    try:
        resp = requests.get(f"{backend_url}/health", timeout=3)
        if resp.status_code == 200:
            print(f"   ✅ Backend is healthy!")
        else:
            print(f"   ⚠️ Backend returned: {resp.status_code}")
    except Exception as e:
        print(f"   ❌ Backend not reachable: {e}")

    # Test 4: Location endpoint
    print(f"\n4. Checking location endpoint...")
    try:
        resp = requests.get(f"{backend_url}/api/location/latest", timeout=3)
        if resp.status_code == 200:
            data = resp.json()
            print(f"   ✅ Latest location: ({data.get('lat')}, {data.get('lng')})")
        elif resp.status_code == 404:
            print(f"   ⚠️ No location data yet (mobile app hasn't sent GPS)")
        else:
            print(f"   ⚠️ Location endpoint returned: {resp.status_code}")
    except Exception as e:
        print(f"   ❌ Location endpoint error: {e}")

    print("\n" + "=" * 60)
    print("  SMOKE TEST COMPLETE")
    print("=" * 60)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Accident Detection ML Script")
    parser.add_argument("--stream", default=DEFAULT_STREAM_URL,
                        help=f"IP Webcam video stream URL (default: {DEFAULT_STREAM_URL})")
    parser.add_argument("--backend", default=DEFAULT_BACKEND_URL,
                        help=f"FastAPI backend URL (default: {DEFAULT_BACKEND_URL})")
    parser.add_argument("--model", default="auto",
                        choices=['auto', 'h5', 'tflite_fp16', 'tflite_int8', 'tflite_standard'],
                        help="Model type to use (default: auto)")
    parser.add_argument("--threshold", type=float, default=CONFIDENCE_THRESHOLD,
                        help=f"Confidence threshold (default: {CONFIDENCE_THRESHOLD})")
    parser.add_argument("--test", action="store_true",
                        help="Run smoke test only (no camera needed)")

    args = parser.parse_args()

    CONFIDENCE_THRESHOLD = args.threshold

    if args.test:
        smoke_test(args.model, args.backend)
    else:
        run_detection(args.stream, args.backend, args.model)
