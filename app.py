import os

# Set environment variables for legacy Keras support
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
os.environ["TF_USE_LEGACY_KERAS"] = "1"

from flask import Flask, jsonify, request
from flask_cors import CORS
import numpy as np
import tensorflow as tf
from tensorflow.keras.preprocessing import image #type:ignore
from tensorflow.keras.utils import load_img, img_to_array #type:ignore
from tensorflow.keras.models import model_from_json, Model
from tensorflow.keras import backend as K

# Robust loading for older Keras models
try:
    # Try to use tf_keras (legacy Keras 2 support)
    import tf_keras
    from tf_keras.models import model_from_json
    print("Using tf_keras (Keras 2 legacy support) for model loading.")
    USE_LEGACY_KERAS = True
except ImportError as e:
    print(f"tf_keras import failed: {e}. Falling back to tensorflow.keras (Keras 3).")
    from tensorflow.keras.models import model_from_json
    USE_LEGACY_KERAS = False

app = Flask(__name__, static_url_path="/static")
CORS(app)

# Ensure the static/data directory exists
os.makedirs("static/data", exist_ok=True)

# Skin classes mapping
SKIN_CLASSES = {
    0: "Actinic Keratoses (Solar Keratoses) or intraepithelial Carcinoma (Bowen’s disease)",
    1: "Basal Cell Carcinoma",
    2: "Benign Keratosis",
    3: "Dermatofibroma",
    4: "Melanoma",
    5: "Melanocytic Nevi",
    6: "Vascular skin lesion",
}


# Load the model once when the application starts
def load_model():
    print("Loading model...")
    with open("modelnew.json", "r") as j_file:
        loaded_json_model = j_file.read()

    # If using tf_keras (Legacy), it handles "class_name": "Model" natively.
    # If using Keras 3, we might need to patch or register classes.
    
    global model_from_json
    
    # Attempt 1: Load as-is
    try:
        print("Attempting to load model architecture...")
        model = model_from_json(loaded_json_model)
    except Exception as e:
        print(f"Standard loading failed: {e}")
        
        # If we are in Keras 3 (tensorflow.keras) and it failed, try patching
        if not USE_LEGACY_KERAS:
            print("Trying Keras 3 compatibility patch...")
            import json
            config = json.loads(loaded_json_model)
            
            # Patch class name from "Model" (Keras 2) to "Functional" (Keras 3)
            current_class = config.get("class_name")
            if current_class == "Model":
                print("Patching class_name: Model -> Functional")
                config["class_name"] = "Functional"
            elif current_class == "Functional":
                # Maybe it is Functional but Keras 3 can't find it?
                # Sometimes Keras 3 expects 'Functional' to be registered or imported.
                pass
                
            patched_json = json.dumps(config)
            
            # Helper to register 'Functional' if needed (sometimes needed in some envs)
            from tensorflow.keras.models import Model as FunctionalModel
            # Attempt to load with custom_objects
            try:
                # Try loading with explicit custom object for 'Functional'
                # Note: In Keras 3, 'Functional' is the class name for Functional models
                custom_objects = {"Functional": FunctionalModel, "Model": FunctionalModel}
                model = model_from_json(patched_json, custom_objects=custom_objects)
                print("Patched model architecture loaded successfully with custom_objects.")
            except Exception as e2:
                print(f"Patched loading with custom_objects failed: {e2}")
                # Try one last time with original JSON but with custom objects
                try:
                     model = model_from_json(loaded_json_model, custom_objects=custom_objects)
                     print("Original JSON loaded with custom_objects.")
                except Exception as e3:
                     raise e3
        else:
            # If tf_keras failed, it's a deeper issue with the legacy library
            raise e

    print("Loading weights...")
    model.load_weights("modelnew.h5")
    print("Model ready.")
    return model


model = load_model()


@app.route("/")
def index():
    return "Skin Disease Classifier Backend"


@app.route("/uploaded", methods=["GET", "POST"])
def upload_file():
    if request.method == "POST":
        try:
            # Handle file upload
            f = request.files["file"]
            if not f:
                return jsonify({"error": "No file uploaded"}), 400

            # Save the file
            path = os.path.join("static\\data", f.filename)
            f.save(path)
            print(path)

            # Load and preprocess the image
            img = load_img(path, target_size=(224, 224))
            img_array = img_to_array(img)
            img_array = np.expand_dims(img_array, axis=0)
            img_array = img_array / 255.0  # Normalize to [0, 1]

            # Make prediction~
            prediction = model.predict(img_array)
            pred = np.argmax(prediction)
            disease = SKIN_CLASSES[pred]
            accuracy = float(prediction[0][pred]) * 100
            print(prediction)

            # Return the result
            return jsonify(
                {"predictions": disease, "acc": accuracy, "imageUrl": f.filename}
            )
        except Exception as e:
            print(e)
            return jsonify({"error": str(e)}), 500

    return jsonify({"error": "Invalid request method"}), 400


if __name__ == "__main__":
    app.run(debug=True)
