# ml-backend/model.py
import joblib
import numpy as np
import pandas as pd
import logging
import os

logger = logging.getLogger(__name__)

class PhishingDetector:
    def __init__(self):
        self.model = None
        self.feature_columns = None
        self.is_loaded = False
        
    def load_model(self):
        """Load the trained model and feature columns"""
        try:
            model_path = "trained_model/phishing_model.pkl"
            feature_columns_path = "trained_model/feature_columns.pkl"
            
            if os.path.exists(model_path) and os.path.exists(feature_columns_path):
                self.model = joblib.load(model_path)
                self.feature_columns = joblib.load(feature_columns_path)
                self.is_loaded = True
                logger.info("✅ ML model loaded successfully")
                logger.info(f"   - Model type: {type(self.model).__name__}")
                logger.info(f"   - Features: {len(self.feature_columns)}")
                return True
            else:
                logger.error("❌ Model files not found")
                return False
                
        except Exception as e:
            logger.error(f"❌ Error loading model: {e}")
            return False
    
    def predict(self, features_dict):
        """Make prediction using the trained ML model"""
        if not self.is_loaded or self.model is None:
            logger.warning("ML model not loaded, using fallback")
            return self.fallback_prediction(features_dict)
        
        try:
            # Convert features dictionary to array in correct order
            features_array = self._prepare_features(features_dict)
            
            # Make prediction
            prediction = self.model.predict(features_array)[0]
            probability = self.model.predict_proba(features_array)[0]
            
            # Calculate confidence
            confidence = max(probability) * 100
            
            # Determine risk level
            risk_level = self._get_risk_level(prediction, confidence)
            
            # Generate reasons based on important features
            reasons = self._generate_reasons(features_dict, prediction)
            
            return {
                "is_phishing": bool(prediction),
                "confidence": round(confidence, 2),
                "risk_level": risk_level,
                "reasons": reasons,
                "probability_phishing": round(probability[1] * 100, 2),
                "probability_legitimate": round(probability[0] * 100, 2),
                "model_type": "trained_ml_model",
                "features_used": len(self.feature_columns)
            }
            
        except Exception as e:
            logger.error(f"Prediction error: {e}")
            return self.fallback_prediction(features_dict)
    
    def _prepare_features(self, features_dict):
        """Prepare features in correct order for the model"""
        features_list = []
        
        for column in self.feature_columns:
            if column in features_dict:
                features_list.append(features_dict[column])
            else:
                # If feature is missing, use default value
                logger.warning(f"Missing feature: {column}, using default 0")
                features_list.append(0)
        
        return np.array([features_list])
    
    def _get_risk_level(self, prediction, confidence):
        """Determine risk level based on prediction and confidence"""
        if prediction == 1:  # Phishing
            if confidence >= 80:
                return "high"
            elif confidence >= 60:
                return "medium"
            else:
                return "low"
        else:  # Legitimate
            if confidence >= 90:
                return "very_low"
            else:
                return "low"
    
    def _generate_reasons(self, features_dict, prediction):
        """Generate reasons based on feature values"""
        reasons = []
        
        if prediction == 1:  # Phishing
            # High risk indicators
            if features_dict.get('suspicious_keywords', 0) > 2:
                reasons.append("Multiple suspicious keywords detected")
            if features_dict.get('num_digits', 0) > 5:
                reasons.append("High number of digits in URL")
            if features_dict.get('url_length', 0) > 100:
                reasons.append("Unusually long URL")
            if features_dict.get('has_https', 0) == 0:
                reasons.append("No HTTPS encryption")
            if features_dict.get('brand_names', 0) > 0:
                reasons.append("Potential brand impersonation")
                
            if not reasons:
                reasons.append("ML model detected phishing patterns")
        else:  # Legitimate
            reasons.append("URL appears legitimate")
            if features_dict.get('has_https', 0) == 1:
                reasons.append("Secure HTTPS connection")
            if features_dict.get('url_length', 0) < 50:
                reasons.append("Normal URL length")
        
        return reasons
    
    def fallback_prediction(self, features_dict):
        """Fallback when ML model is not available"""
        logger.warning("Using fallback prediction")
        
        # Simple rule-based fallback
        risk_score = 0
        
        if features_dict.get('has_https', 0) == 0:
            risk_score += 30
        if features_dict.get('suspicious_keywords', 0) > 2:
            risk_score += 25
        if features_dict.get('num_password_fields', 0) > 0:
            risk_score += 20
            
        is_phishing = risk_score > 40
        confidence = risk_score if is_phishing else 100 - risk_score
        
        return {
            "is_phishing": is_phishing,
            "confidence": max(30, min(95, confidence)),
            "risk_level": "high" if risk_score > 60 else "medium" if risk_score > 40 else "low",
            "reasons": ["Using rule-based fallback analysis"],
            "model_type": "fallback",
            "features_used": 0
        }

# Global model instance
phishing_model = PhishingDetector()

def initialize_model():
    """Initialize the ML model on startup"""
    return phishing_model.load_model()

def get_prediction(features):
    """Get prediction from the model"""
    return phishing_model.predict(features)