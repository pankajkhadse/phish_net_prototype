# ml-backend/data_processor.py
import pandas as pd
import os
from feature_extractor import load_and_preprocess_data, extract_features_from_dataset

def process_dataset():
    """Main function to process the dataset"""
    
    # File paths - UPDATE THESE TO MATCH YOUR FILES
    phishing_file = "data/phishing_urls.csv"
    legitimate_file = "data/legitimate_urls.csv"
    output_file = "data/processed_features.csv"
    
    print("🚀 Starting dataset processing...")
    
    # Check if files exist
    if not os.path.exists(phishing_file):
        print(f"❌ Phishing file not found: {phishing_file}")
        return
    if not os.path.exists(legitimate_file):
        print(f"❌ Legitimate file not found: {legitimate_file}")
        return
    
    # Load and preprocess data
    df = load_and_preprocess_data(phishing_file, legitimate_file)
    
    # Extract features
    features_df = extract_features_from_dataset(df)
    
    # Save processed features
    features_df.to_csv(output_file, index=False)
    
    print(f"✅ Processing complete!")
    print(f"   - Features saved to: {output_file}")
    print(f"   - Total features: {len(features_df.columns)}")
    print(f"   - Feature names: {list(features_df.columns)}")
    
    # Show sample of the data
    print(f"\n📋 Sample of processed data:")
    print(features_df.head())
    
    return features_df

if __name__ == "__main__":
    process_dataset()