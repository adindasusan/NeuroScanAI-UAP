from pathlib import Path

import numpy as np
from ai_edge_litert.interpreter import Interpreter
from flask import Flask, jsonify, render_template, request
from PIL import Image, ImageOps

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 4 * 1024 * 1024  # maksimal 4 MB

IMG_SIZE = 224
CLASS_NAMES = ['glioma', 'meningioma', 'notumor', 'pituitary']
MODEL_PATH = Path(__file__).parent / 'model' / 'model.tflite'


def preprocess_image(file):
    img = Image.open(file).convert('L')
    img = ImageOps.pad(img, (IMG_SIZE, IMG_SIZE), method=Image.BILINEAR, color=0)
    img = img.convert('RGB')
    return np.expand_dims(np.array(img, dtype=np.float32), axis=0)


def run_model(x):
    interpreter = Interpreter(model_path=str(MODEL_PATH))
    interpreter.allocate_tensors()
    interpreter.set_tensor(interpreter.get_input_details()[0]['index'], x)
    interpreter.invoke()
    return interpreter.get_tensor(interpreter.get_output_details()[0]['index'])[0]


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/predict', methods=['POST'])
def predict():
    file = request.files.get('file')
    if file is None or file.filename == '':
        return jsonify(error='Tidak ada file yang diunggah.'), 400
    if not MODEL_PATH.exists():
        return jsonify(error='Model belum tersedia.'), 503
    try:
        x = preprocess_image(file)
    except (OSError, ValueError):
        return jsonify(error='File bukan gambar yang valid.'), 400

    probs = run_model(x)
    results = [{'label': name, 'probability': float(p)}
               for name, p in zip(CLASS_NAMES, probs)]
    results.sort(key=lambda r: r['probability'], reverse=True)
    return jsonify(results=results)


if __name__ == '__main__':
    app.run(debug=True)