from flask import Flask, request, jsonify
from flask_cors import CORS
import random

app = Flask(__name__)
CORS(app) 

# Simulated user profile database
USER_PROFILES = {
    "Aarav Sharma": {"avg_amt": 2000, "home_lat": 19.0760, "home_lon": 72.8777},
    "Vikram Reddy": {"avg_amt": 5000, "home_lat": 12.9716, "home_lon": 77.5946}
}

def calculate_risk(txn_data):
    user = txn_data.get('user', 'Unknown')
    amount = txn_data.get('amount', 0)
    lat = txn_data.get('location', {}).get('lat', 0)
    lon = txn_data.get('location', {}).get('lon', 0)
    txn_type = txn_data.get('txn_type', 'online')
    
    risk_score = 0
    explanation = []
    
    profile = USER_PROFILES.get(user)
    if profile:
        if amount > profile['avg_amt'] * 10:
            risk_score += 40
            explanation.append("Amount 10x higher than average")
        elif amount > profile['avg_amt'] * 3:
            risk_score += 20
            explanation.append("High amount for this user")
            
    if profile:
        dist = ((lat - profile['home_lat'])**2 + (lon - profile['home_lon'])**2)**0.5
        if dist > 0.5:
            risk_score += 30
            explanation.append("Unusual location mismatch")
    
    if txn_type == "online" and not profile:                
        risk_score += 20
        explanation.append("Online purchase by unrecognized user")

    final_score = min(risk_score + random.uniform(0, 10), 100)
    is_fraud = final_score > 60
    
    return round(final_score, 2), is_fraud, explanation

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        score, is_fraud, reason = calculate_risk(data)
        return jsonify({
            "risk_score": score,
            "is_fraud": is_fraud,
            "reasons": reason
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5001, debug=True)