# ml-backend/feature_extractor.py
import pandas as pd
import numpy as np
import re
from urllib.parse import urlparse
import tldextract
import math
from collections import Counter

class URLFeatureExtractor:
    def __init__(self):
        # Suspicious keywords often found in phishing URLs
        self.suspicious_keywords = [
            'login', 'verify', 'secure', 'account', 'bank', 'password',
            'confirm', 'update', 'signin', 'validation', 'authenticate'
        ]
        
        # Brand names that phishers often impersonate
        self.brand_names = [
            'paypal', 'facebook', 'google', 'amazon', 'microsoft', 'apple',
            'netflix', 'instagram', 'twitter', 'whatsapp', 'linkedin'
        ]
        
        # URL shortening services
        self.shortening_services = [
            'bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly', 'is.gd',
            'buff.ly', 'adf.ly', 'bitly.com', 'shorturl.at'
        ]
    
    def extract_features(self, url):
        """Extract all 16 features from a URL"""
        try:
            features = {}
            
            # Basic URL features
            features.update(self._extract_basic_features(url))
            
            # Domain features
            features.update(self._extract_domain_features(url))
            
            # Suspicious pattern features
            features.update(self._extract_suspicious_patterns(url))
            
            return features
            
        except Exception as e:
            print(f"Error extracting features from {url}: {e}")
            return self._get_default_features()
    
    def _extract_basic_features(self, url):
        """Extract basic URL structure features"""
        features = {}
        
        # URL length
        features['url_length'] = len(url)
        
        # Parse URL
        parsed = urlparse(url)
        domain = parsed.netloc
        
        # Domain length
        features['domain_length'] = len(domain)
        
        # Character counts
        features['num_dots'] = url.count('.')
        features['num_hyphens'] = url.count('-')
        features['num_underscores'] = url.count('_')
        features['num_slashes'] = url.count('/')
        features['num_digits'] = sum(c.isdigit() for c in url)
        
        # HTTPS check
        features['has_https'] = 1 if parsed.scheme == 'https' else 0
        
        return features
    
    def _extract_domain_features(self, url):
        """Extract domain-related features"""
        features = {}
        
        # Extract domain components using tldextract
        extracted = tldextract.extract(url)
        subdomain = extracted.subdomain
        domain = extracted.domain
        suffix = extracted.suffix
        
        # Subdomain count
        features['subdomain_count'] = len(subdomain.split('.')) if subdomain else 0
        
        # Check if domain is IP address
        features['has_ip'] = 1 if re.match(r'^\d+\.\d+\.\d+\.\d+$', extracted.domain) else 0
        
        # TLD length
        features['tld_length'] = len(suffix) if suffix else 0
        
        return features
    
    def _extract_suspicious_patterns(self, url):
        """Extract suspicious pattern features"""
        features = {}
        url_lower = url.lower()
        
        # Suspicious keywords count
        features['suspicious_keywords'] = sum(
            1 for keyword in self.suspicious_keywords if keyword in url_lower
        )
        
        # Brand names count
        features['brand_names'] = sum(
            1 for brand in self.brand_names if brand in url_lower
        )
        
        # Check if shortened URL
        features['is_shortened'] = 1 if any(
            service in url_lower for service in self.shortening_services
        ) else 0
        
        # Special character ratio
        total_chars = len(url)
        special_chars = sum(1 for c in url if not c.isalnum() and c not in ['.', '-', '_', '/', ':'])
        features['special_char_ratio'] = special_chars / total_chars if total_chars > 0 else 0
        
        # URL entropy (measure of randomness)
        features['entropy'] = self._calculate_entropy(url)
        
        return features
    
    def _calculate_entropy(self, text):
        """Calculate Shannon entropy of the URL"""
        if not text:
            return 0
        
        # Count character frequencies
        char_count = Counter(text)
        text_length = len(text)
        
        # Calculate entropy
        entropy = 0
        for count in char_count.values():
            p = count / text_length
            entropy -= p * math.log2(p)
        
        return entropy
    
    def _get_default_features(self):
        """Return default features in case of error"""
        return {
            'url_length': 0,
            'domain_length': 0,
            'num_dots': 0,
            'num_hyphens': 0,
            'num_underscores': 0,
            'num_slashes': 0,
            'num_digits': 0,
            'has_https': 0,
            'subdomain_count': 0,
            'has_ip': 0,
            'tld_length': 0,
            'suspicious_keywords': 0,
            'brand_names': 0,
            'is_shortened': 0,
            'special_char_ratio': 0,
            'entropy': 0
        }

def load_and_preprocess_data(phishing_file, legitimate_file):
    """Load and preprocess the dataset"""
    
    # Load phishing URLs
    phishing_df = pd.read_csv(phishing_file)
    phishing_df['label'] = 1  # Phishing = 1
    
    # Load legitimate URLs
    legitimate_df = pd.read_csv(legitimate_file)
    legitimate_df['label'] = 0  # Legitimate = 0
    
    # Combine datasets
    combined_df = pd.concat([phishing_df, legitimate_df], ignore_index=True)
    
    # Clean the data
    combined_df = clean_dataset(combined_df)
    
    print(f"📊 Dataset loaded:")
    print(f"   - Phishing URLs: {len(phishing_df)}")
    print(f"   - Legitimate URLs: {len(legitimate_df)}")
    print(f"   - Total URLs: {len(combined_df)}")
    
    return combined_df

def clean_dataset(df):
    """Clean the dataset"""
    
    # Remove duplicates
    df = df.drop_duplicates(subset=['url'])
    
    # Remove rows with missing URLs
    df = df.dropna(subset=['url'])
    
    # Ensure URLs are strings
    df['url'] = df['url'].astype(str)
    
    # Remove empty URLs
    df = df[df['url'].str.strip() != '']
    
    print(f"✅ After cleaning: {len(df)} URLs remaining")
    
    return df

def extract_features_from_dataset(df):
    """Extract features from all URLs in the dataset"""
    
    extractor = URLFeatureExtractor()
    features_list = []
    
    print("🔍 Extracting features from URLs...")
    
    for index, row in df.iterrows():
        url = row['url']
        label = row['label']
        
        # Extract features
        features = extractor.extract_features(url)
        features['label'] = label
        features['url'] = url  # Keep original URL for reference
        
        features_list.append(features)
        
        # Progress indicator
        if (index + 1) % 100 == 0:
            print(f"   Processed {index + 1}/{len(df)} URLs")
    
    # Create features DataFrame
    features_df = pd.DataFrame(features_list)
    
    print(f"✅ Feature extraction complete:")
    print(f"   - Features extracted: {len(features_df.columns) - 2}")  # -2 for url and label
    print(f"   - Total samples: {len(features_df)}")
    
    return features_df

if __name__ == "__main__":
    # Test the feature extractor
    extractor = URLFeatureExtractor()
    
    # Test with example URLs
    test_urls = [
        "https://www.google.com",
        "http://fake-paypal-login-verify.com",
        "https://bit.ly/3abc123"
    ]
    
    print("🧪 Testing feature extraction:")
    for url in test_urls:
        features = extractor.extract_features(url)
        print(f"\nURL: {url}")
        print(f"Features: {features}")