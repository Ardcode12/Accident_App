"""
Testing Script for Colab-Trained 3-Class Accident Detection Model
Classes: 0_no_accident, 1_normal_traffic, 2_accident

Usage:
    python test_colab_model.py                    # Interactive menu
    python test_colab_model.py --image path.jpg  # Single image
    python test_colab_model.py --camera 0        # Live camera
"""

import numpy as np
import os
import sys
import argparse

# Try to import TensorFlow or TFLite
try:
    import tensorflow as tf
    USE_TFLITE = False
except ImportError:
    try:
        import tflite_runtime.interpreter as tflite
        USE_TFLITE = True
    except ImportError:
        print("Error: Install tensorflow or tflite_runtime")
        sys.exit(1)

try:
    import cv2
except ImportError:
    cv2 = None
    print("Warning: OpenCV not installed. Live camera disabled.")

from PIL import Image

# Configuration
IMG_SIZE = (224, 224)
CLASS_NAMES = ['no_accident', 'normal_traffic', 'accident']
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))

# Model paths - update these to match your Colab export
MODEL_PATHS = {
    'h5': os.path.join(SCRIPT_DIR, 'best_model.h5'),
    'tflite_fp16': os.path.join(SCRIPT_DIR, 'accident_model_fp16.tflite'),
    'tflite_int8': os.path.join(SCRIPT_DIR, 'accident_model_int8.tflite'),
    'tflite_standard': os.path.join(SCRIPT_DIR, 'accident_model_standard.tflite'),
}


class ColabModelTester:
    def __init__(self, model_type='auto'):
        """
        model_type: 'h5', 'tflite_fp16', 'tflite_int8', 'tflite_standard', or 'auto'
        """
        self.model = None
        self.interpreter = None
        self.model_type = model_type
        self.load_model()
    
    def load_model(self):
        """Load the best available model"""
        print("Loading Colab-trained model...")
        
        if self.model_type == 'auto':
            # Priority: FP16 TFLite > INT8 TFLite > Standard TFLite > H5
            # TFLite avoids Keras version compatibility issues
            for mtype in ['tflite_fp16', 'tflite_int8', 'tflite_standard', 'h5']:
                if os.path.exists(MODEL_PATHS.get(mtype, '')):
                    self.model_type = mtype
                    break
        
        model_path = MODEL_PATHS.get(self.model_type)
        
        if not model_path or not os.path.exists(model_path):
            print(f"❌ Model not found!")
            print(f"   Please copy your Colab-trained model to: {SCRIPT_DIR}")
            print(f"   Expected files: best_model.h5 or accident_model_fp16.tflite")
            sys.exit(1)
        
        if self.model_type == 'h5':
            self.model = tf.keras.models.load_model(model_path)
            print(f"✅ Loaded H5 model: {model_path}")
        else:
            # TFLite model
            if USE_TFLITE:
                self.interpreter = tflite.Interpreter(model_path=model_path)
            else:
                self.interpreter = tf.lite.Interpreter(model_path=model_path)
            self.interpreter.allocate_tensors()
            self.input_details = self.interpreter.get_input_details()
            self.output_details = self.interpreter.get_output_details()
            print(f"✅ Loaded TFLite model: {model_path}")
    
    def preprocess_image(self, image):
        """Preprocess image for model input"""
        if isinstance(image, str):
            # File path
            img = Image.open(image).resize(IMG_SIZE)
            if img.mode != 'RGB':
                img = img.convert('RGB')
            img_array = np.array(img)
        elif cv2 is not None and isinstance(image, np.ndarray):
            # CV2 frame (BGR)
            img_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            img_resized = cv2.resize(img_rgb, IMG_SIZE)
            img_array = img_resized
        else:
            raise ValueError("Invalid image input")
        
        # Normalize to [0, 1]
        img_array = img_array.astype(np.float32) / 255.0
        img_array = np.expand_dims(img_array, axis=0)
        return img_array
    
    def predict(self, image):
        """
        Predict class for an image
        Returns: (class_name, confidence, all_probabilities)
        """
        img_array = self.preprocess_image(image)
        
        if self.model_type == 'h5':
            predictions = self.model.predict(img_array, verbose=0)[0]
        else:
            self.interpreter.set_tensor(self.input_details[0]['index'], img_array)
            self.interpreter.invoke()
            predictions = self.interpreter.get_tensor(self.output_details[0]['index'])[0]
        
        class_idx = np.argmax(predictions)
        class_name = CLASS_NAMES[class_idx]
        confidence = float(predictions[class_idx])
        
        return class_name, confidence, predictions
    
    def test_image(self, image_path):
        """Test a single image with detailed output"""
        print("\n" + "=" * 60)
        print(f"📷 Testing: {os.path.basename(image_path)}")
        print("=" * 60)
        
        if not os.path.exists(image_path):
            print(f"❌ File not found: {image_path}")
            return
        
        class_name, confidence, probs = self.predict(image_path)
        
        print("\n📊 PREDICTION RESULTS:")
        print("-" * 40)
        for i, (name, prob) in enumerate(zip(CLASS_NAMES, probs)):
            bar = "█" * int(prob * 20)
            marker = " <<<" if i == np.argmax(probs) else ""
            print(f"  {name:15} {prob:6.2%} {bar}{marker}")
        
        print("-" * 40)
        print(f"\n🎯 RESULT: {class_name.upper()}")
        print(f"   Confidence: {confidence:.2%}")
        
        if class_name == 'accident':
            print("\n⚠️  ACCIDENT DETECTED!")
            print("🚨 Alert system would be triggered!")
        elif class_name == 'normal_traffic':
            print("\n🚗 Normal traffic flow detected")
        else:
            print("\n✅ No accident - Road appears clear")
        
        return class_name, confidence
    
    def run_live_camera(self, source=0):
        """Run live camera detection"""
        if cv2 is None:
            print("❌ OpenCV not installed. Cannot run live camera.")
            return
        
        print(f"\n📹 Starting live camera (source: {source})...")
        cap = cv2.VideoCapture(source)
        
        if not cap.isOpened():
            print("❌ Could not open camera")
            return
        
        print("✅ Camera connected. Press 'q' to quit.")
        
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            class_name, confidence, probs = self.predict(frame)
            
            # Display colors
            colors = {
                'no_accident': (0, 255, 0),      # Green
                'normal_traffic': (255, 165, 0), # Orange
                'accident': (0, 0, 255)          # Red
            }
            color = colors.get(class_name, (255, 255, 255))
            
            # Draw prediction on frame
            label = f"{class_name}: {confidence:.1%}"
            cv2.putText(frame, label, (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, color, 2)
            
            # Draw probability bars
            for i, (name, prob) in enumerate(zip(CLASS_NAMES, probs)):
                y = 60 + i * 25
                bar_width = int(prob * 200)
                cv2.rectangle(frame, (10, y), (10 + bar_width, y + 20), colors[name], -1)
                cv2.putText(frame, f"{name}: {prob:.1%}", (220, y + 15), 
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
            
            cv2.imshow('Colab Model - Accident Detection', frame)
            
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
        
        cap.release()
        cv2.destroyAllWindows()
    
    def test_folder(self, folder_path):
        """Test all images in a folder"""
        if not os.path.isdir(folder_path):
            print(f"❌ Folder not found: {folder_path}")
            return
        
        extensions = ('.jpg', '.jpeg', '.png', '.bmp')
        images = [f for f in os.listdir(folder_path) if f.lower().endswith(extensions)]
        
        if not images:
            print(f"❌ No images found in {folder_path}")
            return
        
        print(f"\n📁 Testing {len(images)} images from: {folder_path}")
        print("=" * 60)
        
        results = {'no_accident': 0, 'normal_traffic': 0, 'accident': 0}
        
        for img_name in images:
            img_path = os.path.join(folder_path, img_name)
            class_name, conf, _ = self.predict(img_path)
            results[class_name] += 1
            status = "🔴" if class_name == 'accident' else "🟢"
            print(f"  {status} {img_name:30} → {class_name} ({conf:.1%})")
        
        print("\n" + "=" * 60)
        print("📊 SUMMARY:")
        for name, count in results.items():
            print(f"   {name}: {count} images")


def main():
    parser = argparse.ArgumentParser(description="Test Colab-trained Accident Detection Model")
    parser.add_argument('--image', type=str, help="Path to single image")
    parser.add_argument('--folder', type=str, help="Path to folder of images")
    parser.add_argument('--camera', type=str, default=None, help="Camera source (0 or URL)")
    parser.add_argument('--model', type=str, default='auto', 
                       choices=['auto', 'h5', 'tflite_fp16', 'tflite_int8', 'tflite_standard'],
                       help="Model type to use")
    
    args = parser.parse_args()
    tester = ColabModelTester(model_type=args.model)
    
    if args.image:
        tester.test_image(args.image)
    elif args.folder:
        tester.test_folder(args.folder)
    elif args.camera is not None:
        source = int(args.camera) if args.camera.isdigit() else args.camera
        tester.run_live_camera(source)
    else:
        # Interactive menu
        while True:
            print("\n" + "=" * 60)
            print("🚗 COLAB MODEL TESTER - 3-Class Accident Detection")
            print("=" * 60)
            print("1. Test single image")
            print("2. Test folder of images")
            print("3. Live camera")
            print("4. Exit")
            print("=" * 60)
            
            choice = input("Enter choice (1-4): ").strip()
            
            if choice == '1':
                path = input("Enter image path: ").strip().strip('"\'')
                tester.test_image(path)
            elif choice == '2':
                path = input("Enter folder path: ").strip().strip('"\'')
                tester.test_folder(path)
            elif choice == '3':
                source = input("Camera source (0 or URL): ").strip()
                source = int(source) if source.isdigit() else source
                tester.run_live_camera(source)
            elif choice == '4':
                print("Goodbye!")
                break


if __name__ == "__main__":
    main()
