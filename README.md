# Cylodea: AI-Driven Marketing Allocation Platform 🚀
**Data Storm 7.0 - Prototype Phase Submission | Team Cylodea**

Cylodea is an enterprise-level web application designed to optimize FMCG marketing budget allocation using Predictive Analytics and Explainable AI (XAI). It seamlessly bridges the gap between complex data science and actionable business insights.

## ✨ Key Features
* **Predictive Targeting:** Ranks and selects the Top 500 outlets in the Western Province based on machine learning (Random Forest) sales potential predictions.
* **Live Explainable AI (XAI):** Integrated with **Google Gemini 2.5 Flash** to provide real-time, mathematically grounded business insights for any selected outlet.
* **Interactive Geo-Spatial Map:** Visualizes target outlets using Leaflet and OpenStreetMap with dynamic Reverse Geocoding.
* **Advanced Analytics Dashboard:** Features live budget filtering and dynamic bar charts (Recharts) to track ROI.

## 🛠️ Technology Stack
* **Frontend:** React.js, Tailwind CSS, Recharts, React-Leaflet
* **Backend:** Python, Flask, Pandas
* **AI Engine:** Google GenAI SDK (Gemini 2.5 Flash)

## ⚙️ How to Run Locally

### 1. Backend Setup (Flask & AI)
1. Navigate to the backend directory: `cd backend`
2. Install dependencies: `pip install -r requirements.txt`
3. Create a `.env` file and add your Gemini API Key:
   ```env
   GEMINI_API_KEY="your_api_key_here"

4. Start the server: python app.py (Runs on http://localhost:5000)

2. Frontend Setup (React)
Navigate to the frontend directory: cd frontend

Install dependencies: npm install

Start the application: npm start (Runs on http://localhost:3000)