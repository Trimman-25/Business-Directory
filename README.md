# Business Directory Dashboard

A full-stack web application that serves as a modern, interactive business directory. It fetches, stores, and visualizes real business listings across multiple cities and categories.

The project features a sleek, responsive React frontend connected to a fast and robust FastAPI backend, with a MySQL database acting as the single source of truth. The data is populated using custom Python web scrapers.

## 🚀 Setup Instructions

### 1. Database Setup (MySQL)
Ensure you have MySQL installed and running. Create the required database and tables:
```sql
CREATE DATABASE business_listings_db;
USE business_listings_db;

CREATE TABLE listing_master (
    id INT AUTO_INCREMENT PRIMARY KEY,
    business_name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    city VARCHAR(100),
    address TEXT,
    phone VARCHAR(50),
    source VARCHAR(100)
);
```
*(Update the MySQL credentials in `backend/main.py` if your local username/password differs from the defaults).*

### 2. Backend Setup (FastAPI)
Navigate to the `backend` directory and install the dependencies:
```bash
cd backend
pip install fastapi uvicorn mysql-connector-python playwright pandas beautifulsoup4 requests pydantic
```

Start the backend server:
```bash
uvicorn main:app --reload
```
The API will be available at `http://127.0.0.1:8000`.

### 3. Frontend Setup (React + Vite)
Open a new terminal window, navigate to the `frontend` directory, and install dependencies:
```bash
cd frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```
The application will be accessible at `http://localhost:5173`.

---

## 💻 Tech Stack Used

### Frontend
* **React 19:** For building a component-based, reactive user interface.
* **Vite:** Next-generation frontend tooling for lightning-fast hot module replacement (HMR) and builds.
* **Vanilla CSS:** Custom design system using CSS variables, flexbox/grid layouts, and glassmorphic elements for a premium look without heavy styling libraries.

### Backend
* **Python (FastAPI):** High-performance backend framework for creating RESTful API endpoints.
* **MySQL:** Relational database for structured, reliable storage of business records.

### Web Scraping (Data Generation)
* **Playwright:** Headless browser automation used to scrape dynamically loaded content (Justdial) while bypassing basic anti-bot protections.
* **BeautifulSoup & Requests:** Lightweight HTML parsing to extract listings from static directories (YellowPages).

---

## 🧗 Challenges Faced

1. **Bypassing Anti-Bot Systems During Scraping:**
   Extracting real data from directories like Justdial proved difficult due to their aggressive anti-scraping measures (CAPTCHAs, IP blocking, and dynamic HTML structures). This was overcome by using Playwright (a real JavaScript-capable browser) instead of simple HTTP requests, and implementing defensive coding practices like randomized polite delays and fallback CSS selectors.

2. **Responsive Data Visualization:**
   Designing custom charts from scratch using Vanilla CSS (like the `CityChart` and `CategoryPieChart`) required precise layout calculations. A notable challenge was ensuring that the dynamically calculated bar chart heights didn't clip or squish the labels on smaller screens or when the bar percentages were close to 100%. This was resolved using a combination of `calc()`, `flex-shrink: 0`, and strategic flexbox spacing.

3. **Complex Filtering & Pagination Synchronization:**
   Connecting frontend state (selected cities, categories, search queries, and page numbers) with the backend SQL queries required careful state management. Ensuring the UI instantly updated its table and charts based on these combined filters while maintaining fast database querying was a great learning experience in full-stack data flow.

---


