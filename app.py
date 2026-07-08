import os
from flask import Flask, render_template, request, jsonify
import pandas as pd
import joblib

app = Flask(__name__)

# Load ML model and features list at startup
try:
    model = joblib.load("crop_yield_model.pkl")
    feature_names = joblib.load("feature_names.pkl")
    print("Model and feature names loaded successfully.")
except Exception as e:
    print(f"Error loading model assets: {e}")
    model = None
    feature_names = []

# Dynamically parse areas and items supported by the model
# The baseline classes dropped during training (get_dummies drop_first=True)
# are Albania (Area) and Cassava (Item).
try:
    areas = ['Albania'] + sorted([col.replace('Area_', '') for col in feature_names if col.startswith('Area_')])
    items = ['Cassava'] + sorted([col.replace('Item_', '') for col in feature_names if col.startswith('Item_')])
except Exception as e:
    print(f"Error building unique category lists: {e}")
    areas = ["India", "Brazil", "China"]
    items = ["Rice, paddy", "Wheat", "Maize"]

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/features', methods=['GET'])
def get_features():
    return jsonify({
        'areas': areas,
        'items': items
    })

@app.route('/predict', methods=['POST'])
def predict():
    if not model or not feature_names:
        return jsonify({'error': 'Prediction model is not initialized properly.'}), 500

    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No input data provided.'}), 400

        area = data.get('area')
        item = data.get('item')
        year = data.get('year', 2020)
        rainfall = data.get('rainfall', 0.0)
        pesticides = data.get('pesticides', 0.0)
        temperature = data.get('temperature', 0.0)

        # Build feature vector initialized to 0
        input_data = {col: [0] for col in feature_names}
        input_df = pd.DataFrame(input_data)

        # Set numerical inputs
        input_df['Year'] = int(year)
        input_df['average_rain_fall_mm_per_year'] = float(rainfall)
        input_df['pesticides_tonnes'] = float(pesticides)
        input_df['avg_temp'] = float(temperature)

        # Set categorical inputs (one-hot encoding)
        area_col = f"Area_{area}"
        if area_col in input_df.columns:
            input_df[area_col] = 1

        item_col = f"Item_{item}"
        if item_col in input_df.columns:
            input_df[item_col] = 1

        # Perform prediction
        prediction = model.predict(input_df)
        predicted_value = float(prediction[0])

        return jsonify({
            'prediction': predicted_value,
            'success': True
        })

    except Exception as e:
        print(f"Error during model inference: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

if __name__ == '__main__':
    # Run the Flask app on default port 5000
    app.run(debug=True, host='127.0.0.1', port=5000)