import pandas as pd
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import joblib
import os

def train():
    if not os.path.exists('models'): os.makedirs('models')
    
    # Generate Synthetic Data (5 features + Amount)
    X = np.random.randn(1000, 6) 
    y = np.random.randint(0, 2, 1000) # 0: Normal, 1: Fraud

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # Model 1: Logistic Regression (Classification)
    lr = LogisticRegression().fit(X_scaled, y)
    
    # Model 2: Isolation Forest (Anomaly)
    iso = IsolationForest(contamination=0.1).fit(X_scaled)

    joblib.dump(lr, 'models/lr_model.pkl')
    joblib.dump(iso, 'models/iso_forest.pkl')
    joblib.dump(scaler, 'models/scaler.pkl')
    print("✅ AI Models trained and saved in /models")

if __name__ == "__main__":
    train()