from flask import Flask, jsonify
from flask_cors import CORS
import pandas as pd
import os
from dotenv import load_dotenv

# New Library for Google Gemini AI
from google import genai

app = Flask(__name__)
CORS(app)

load_dotenv()
GOOGLE_API_KEY = os.getenv("GEMINI_API_KEY")

# AI Client Initialization with error handling
try:
    client = genai.Client(api_key=GOOGLE_API_KEY)
    print(" AI Client Ready (Using New SDK!)")
except Exception as e:
    print(" AI Client Initialization Error:", e)

# Loading data
try:
    df_preds = pd.read_csv('Cylodea_Final_Predictions_R2.csv')
    df_alloc = pd.read_csv('Cylodea_Marketing_Allocation.csv')
    df_coords = pd.read_csv('outlet_coordinates.csv')
    df_alloc_map = pd.merge(df_alloc, df_coords, on='Outlet_ID', how='inner')
except Exception as e:
    print("Error loading files:", e)
    df_preds = pd.DataFrame()
    df_alloc_map = pd.DataFrame()

@app.route('/api/outlets', methods=['GET'])
def get_outlets():
    outlets = df_preds.head(100).to_dict(orient='records')
    return jsonify(outlets)

@app.route('/api/marketing', methods=['GET'])
def get_marketing():
    allocations = df_alloc_map.to_dict(orient='records')
    return jsonify(allocations)

@app.route('/api/explain/<outlet_id>', methods=['GET'])
def get_explanation(outlet_id):
    try:
        outlet_data = df_preds[df_preds['Outlet_ID'] == outlet_id]
        if outlet_data.empty: 
            return jsonify({"error": "Outlet not found"}), 404
            
        potential = outlet_data.iloc[0]['Final_Potential']
        budget_data = df_alloc_map[df_alloc_map['Outlet_ID'] == outlet_id]
        budget_text = f"Allocated a marketing budget of LKR {budget_data.iloc[0]['Allocated_Budget_LKR']}." if not budget_data.empty else "Not selected for the top 500 budget allocation."

        prompt = f"""
        You are an expert Data Analyst and Business Consultant for a FMCG company in Sri Lanka.
        Analyze the following outlet data and provide a highly professional, concise business insight on why this outlet is a good investment.
        
        Outlet ID: {outlet_id}
        Predicted Monthly Sales Potential: {potential} Liters
        Budget Status: {budget_text}
        
        Write a concise insight for an executive dashboard. Do not use markdown.
        """
        
        # SDK    
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt
        )
        
        return jsonify({"outlet_id": outlet_id, "explanation": response.text.strip()})
        
    except Exception as e:
        print("API Error:", e)
        return jsonify({"outlet_id": outlet_id, "explanation": "AI generation failed. Check Terminal for errors."})

if __name__ == '__main__':
    app.run(debug=True, port=5000)