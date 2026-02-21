# AI CFO — Startup Financial Dashboard

A comprehensive, AI-enhanced financial dashboard designed for startups to track survival scores, manage financial templates, and analyze startup health metrics.

## 🚀 Features

- **Survival Score Analysis**: Get instant feedback on your startup's financial runway and health.
- **Financial Templates**: Pre-built templates for:
  - Income Statements
  - Financial Projections
  - Revenue & COGS Tracking
  - Cash Flow Management
  - Unit Economics & Gauges
  - Fundraising Planning
- **AI-Powered Insights**: Integrated chat for real-time financial advice (powered by LLM).
- **Modern UI**: Sleek, glassmorphism-inspired design with dark mode support.
- **Data Persistence**: Integrated with Supabase for cloud storage.

## 🛠️ Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (Custom Design System), JavaScript (ES6+ Modules)
- **Backend/Database**: Supabase
- **Visualizations**: Custom Gauge components and dynamic templates.

## 📁 Repository Structure

- `index.html`: Main application entry point.
- `css/`: Stylesheets containing the design system and component styles.
- `js/`: Application logic, including:
  - `templates/`: Modular JS templates for different financial sections.
  - `supabase-config.js`: Configuration for cloud database.
  - `survival.js`: Logic for calculating startup survival metrics.
- `.env`: Environment variables (ensure you configure your Supabase keys here).

## 🔧 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd CFOx
   ```
2. **Configure Environment**:
   Update the `.env` file with your Supabase credentials:
   ```env
   SUPABASE_URL=your_url
   SUPABASE_ANON_KEY=your_key
   ```
3. **Run Locally**:
   Open `index.html` in your browser (recommend using a local server like Live Server or `python3 -m http.server`).

---
Developed as part of the CFOx Startup Financial OS.
