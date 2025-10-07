from flask import Flask, request, jsonify
from flask_cors import CORS
import logging
import os
from model import initialize_model, get_prediction

app = Flask(__name__)
CORS(app)  # Enable CORS for Chrome extension

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize ML model when app starts
print("🔄 Loading ML model...")
model_loaded = initialize_model()
if model_loaded:
    print("✅ ML model loaded successfully!")
else:
    print("❌ Failed to load ML model, using fallback")

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy", 
        "message": "ML Phishing Detection Backend is running",
        "version": "1.0",
        "model_loaded": model_loaded
    })

@app.route('/predict', methods=['POST'])
def predict_phishing():
    """Main prediction endpoint"""
    try:
        data = request.json
        logger.info(f"📨 Received prediction request")
        
        # Extract data from request
        scan_id = data.get('scan_id', 'unknown')
        page_data = data.get('page_data', {})
        is_auto_scan = data.get('is_auto_scan', False)
        
        url = page_data.get('url', '')
        domain = page_data.get('domain', '')
        
        logger.info(f"🔍 Analyzing: {domain}")
        logger.info(f"📊 Features received: {len(page_data)}")
        
        # Extract features for ML model
        features = extract_features(page_data)
        
        # Get prediction from REAL ML model
        prediction = get_prediction(features)
        
        # Add URL info to prediction
        prediction['url'] = url
        prediction['domain'] = extract_domain(url)
        
        logger.info(f"🤖 ML Prediction: {prediction['is_phishing']} ({prediction['confidence']}% confidence)")
        
        return jsonify({
            "success": True,
            "prediction": prediction,
            "scan_id": scan_id,
            "model_type": "trained_ml_model" if model_loaded else "fallback"
        })
        
    except Exception as e:
        logger.error(f"❌ Prediction error: {str(e)}")
        return jsonify({
            "success": False,
            "error": str(e),
            "prediction": get_fallback_prediction()
        }), 500

def extract_features(page_data):
    """Extract features from page data for ML model"""
    features = {
        # URL structure features (matching your trained model)
        'url_length': page_data.get('url_length', 0),
        'domain_length': page_data.get('domain_length', 0),
        'num_dots': page_data.get('num_dots', 0),
        'num_hyphens': page_data.get('num_hyphens', 0),
        'num_underscores': page_data.get('num_underscores', 0),
        'num_slashes': page_data.get('num_slashes', 0),
        'num_digits': page_data.get('num_digits', 0),
        'has_https': 1 if page_data.get('has_https', False) else 0,
        
        # Domain features
        'subdomain_count': page_data.get('num_subdomains', 0),
        'has_ip': page_data.get('has_ip', 0),
        'tld_length': page_data.get('tld_length', 0),
        
        # Suspicious pattern features
        'suspicious_keywords': page_data.get('urgency_keywords', 0) + page_data.get('security_keywords', 0) + page_data.get('login_keywords', 0),
        'brand_names': page_data.get('brand_names', 0),
        'is_shortened': page_data.get('is_shortened', 0),
        'special_char_ratio': page_data.get('special_char_ratio', 0),
        'entropy': page_data.get('entropy', 0),
        
        # Additional content features (for fallback)
        'num_forms': page_data.get('num_forms', 0),
        'num_password_fields': page_data.get('num_password_fields', 0),
    }
    
    return features

def extract_domain(url):
    """Extract domain from URL"""
    from urllib.parse import urlparse
    parsed = urlparse(url)
    return parsed.netloc

def get_fallback_prediction():
    """Fallback prediction if ML model fails"""
    return {
        "is_phishing": False,
        "confidence": 50,
        "risk_level": "low",
        "reasons": ["Using fallback analysis"],
        "url": "",
        "domain": "",
        "features_analyzed": 0,
        "model_type": "fallback",
        "probability_phishing": 50.0,
        "probability_legitimate": 50.0
    }

if __name__ == '__main__':
    print("🚀 Starting ML Phishing Detection Backend...")
    print("📍 Server running on: http://localhost:5000")
    print("📊 Endpoints:")
    print("   GET  /health   - Health check")
    print("   POST /predict  - Phishing prediction")
    print(f"🤖 ML Model: {'✅ LOADED' if model_loaded else '❌ FALLBACK MODE'}")
    print("=" * 50)
    
    app.run(host='0.0.0.0', port=5000, debug=True)