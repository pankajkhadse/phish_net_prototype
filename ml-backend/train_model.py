# ml-backend/train_model.py
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import joblib
import os

def train_phishing_model():
    """Train the phishing detection model"""
    
    print("🚀 Starting ML Model Training...")
    
    # Load processed features
    features_file = "data/processed_features.csv"
    
    if not os.path.exists(features_file):
        print(f"❌ Processed features file not found: {features_file}")
        print("   Run data_processor.py first!")
        return
    
    # Load the data
    df = pd.read_csv(features_file)
    print(f"📊 Loaded dataset: {len(df)} samples")
    
    # Prepare features and labels
    feature_columns = [
        'url_length', 'domain_length', 'num_dots', 'num_hyphens', 
        'num_underscores', 'num_slashes', 'num_digits', 'has_https',
        'subdomain_count', 'has_ip', 'tld_length', 'suspicious_keywords',
        'brand_names', 'is_shortened', 'special_char_ratio', 'entropy'
    ]
    
    # Check if all feature columns exist
    missing_columns = [col for col in feature_columns if col not in df.columns]
    if missing_columns:
        print(f"❌ Missing columns: {missing_columns}")
        print(f"✅ Available columns: {list(df.columns)}")
        return
    
    X = df[feature_columns]
    y = df['label']
    
    print(f"✅ Features shape: {X.shape}")
    print(f"✅ Labels shape: {y.shape}")
    
    # Split data into training and testing sets
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"📈 Data split:")
    print(f"   - Training samples: {len(X_train)}")
    print(f"   - Testing samples: {len(X_test)}")
    
    # Train Random Forest model
    print("🤖 Training Random Forest model...")
    
    model = RandomForestClassifier(
        n_estimators=100,      # Number of trees
        max_depth=15,          # Maximum depth of trees
        min_samples_split=5,   # Minimum samples to split a node
        min_samples_leaf=2,    # Minimum samples at a leaf node
        random_state=42,       # For reproducibility
        n_jobs=-1             # Use all CPU cores
    )
    
    model.fit(X_train, y_train)
    
    print("✅ Model training complete!")
    
    # Evaluate the model
    print("📊 Evaluating model performance...")
    
    # Predictions
    y_pred = model.predict(X_test)
    y_pred_proba = model.predict_proba(X_test)
    
    # Calculate metrics
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"🎯 Model Performance:")
    print(f"   - Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)")
    print(f"   - Training samples: {len(X_train)}")
    print(f"   - Testing samples: {len(X_test)}")
    
    # Detailed classification report
    print("\n📋 Detailed Report:")
    print(classification_report(y_test, y_pred, target_names=['Legitimate', 'Phishing']))
    
    # Feature importance
    print("\n🔍 Feature Importance (Top 10):")
    feature_importance = pd.DataFrame({
        'feature': feature_columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print(feature_importance.head(10))
    
    # Save the trained model
    model_dir = "trained_model"
    os.makedirs(model_dir, exist_ok=True)
    
    model_path = os.path.join(model_dir, "phishing_model.pkl")
    joblib.dump(model, model_path)
    
    print(f"💾 Model saved to: {model_path}")
    
    # Also save the feature columns for later use
    feature_columns_path = os.path.join(model_dir, "feature_columns.pkl")
    joblib.dump(feature_columns, feature_columns_path)
    
    print(f"💾 Feature columns saved to: {feature_columns_path}")
    
    # Test with some examples
    print("\n🧪 Testing with examples:")
    test_examples(X_test, y_test, model, feature_columns)
    
    return model, feature_columns

def test_examples(X_test, y_test, model, feature_columns):
    """Test the model with some examples"""
    
    # Get a few test samples
    sample_indices = np.random.choice(len(X_test), min(5, len(X_test)), replace=False)
    
    for i, idx in enumerate(sample_indices):
        features = X_test.iloc[idx]
        actual_label = y_test.iloc[idx]
        prediction = model.predict([features])[0]
        probability = model.predict_proba([features])[0]
        
        print(f"   Example {i+1}:")
        print(f"      Actual: {'Phishing' if actual_label == 1 else 'Legitimate'}")
        print(f"      Predicted: {'Phishing' if prediction == 1 else 'Legitimate'}")
        print(f"      Confidence: {max(probability):.2f}")
        print(f"      Correct: {'✅' if prediction == actual_label else '❌'}")

if __name__ == "__main__":
    train_phishing_model()