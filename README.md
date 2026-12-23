# 🧭 TripCraft — AI Travel Planner

Plan less, explore more. **TripCraft** is a full-stack travel planning web app that helps you organize upcoming trips, track budgets in INR, and generate personalized day-by-day itineraries powered by **Gemini AI**.

---

## ✨ Features

- 🔐 **Secure Authentication** — Register and log in with BCrypt-hashed passwords and stateless JWT authentication.
- 🤖 **AI Itinerary Generator** — Create tailored day-by-day plans (morning, afternoon, evening), estimated costs in INR, food/transport/stay estimates, and travel tips using Gemini AI.
- 🎨 **Customizable Itinerary View** — Switch font family, font size, layout (`Cards`, `Timeline`, `Compact`), and accent theme (`Emerald`, `Blue`, `Violet`).
- 💾 **Saved Itineraries** — Save generated itineraries to MongoDB and reopen or delete them anytime.
- 🧳 **Trip Manager & Dashboard** — Track planned trips, total travelers, and overall budget with quick-plan cards for popular destinations (Goa, Udaipur, Manali).

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, Lucide Icons, `react-markdown`, `remark-gfm`, Oxlint |
| **Backend** | Java 17, Spring Boot 4, Spring Security, Spring Data MongoDB, JJWT (0.12.6), RestClient |
| **Database** | MongoDB Atlas |
| **AI** | Google Gemini API |

---

## 📁 Project Structure

```text
tripcraft/
├── frontend/                  # React + Vite application
│   ├── src/
│   │   ├── components/
│   │   │   ├── AiTripPlanner.jsx
│   │   │   ├── AiTripPlanner.css
│   │   │   └── AuthPage.jsx
│   │   ├── lib/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── backend/                   # Spring Boot API
    ├── src/main/java/com/tripcraft/backend/
    │   ├── AuthController.java
    │   ├── AuthDtos.java
    │   ├── AppUser.java / AppUserRepository.java
    │   ├── HealthController.java
    │   ├── ItineraryController.java / ItineraryService.java
    │   ├── ItineraryRequest.java / ItineraryResponse.java
    │   ├── JwtAuthenticationFilter.java / JwtService.java
    │   ├── SavedItinerary.java / SavedItineraryController.java / SavedItineraryRepository.java
    │   ├── SecurityConfig.java
    │   └── Trip.java / TripController.java / TripRepository.java
    ├── src/main/resources/
    │   └── application.properties
    └── pom.xml
🔑 Environment VariablesSet these environment variables before running the backend:VariableDescriptionMONGODB_URIYour MongoDB / MongoDB Atlas connection stringGEMINI_API_KEYYour Google Gemini API keyJWT_SECRETA secret key for signing JWTs (minimum 32 UTF-8 bytes)UNSPLASH_ACCESS_KEY(Optional, upcoming) Unsplash Access Key for destination image carousels🚀 Getting Started1. Clone the repositoryBashgit clone [https://github.com/](https://github.com/)<your-username>/tripcraft.git
cd tripcraft
2. Run the BackendBashcd backend
Set your environment variables:PowerShell (Windows):PowerShell$env:MONGODB_URI="your_mongodb_uri"
$env:GEMINI_API_KEY="your_gemini_api_key"
$env:JWT_SECRET="your_32_byte_minimum_secret_key"
macOS / Linux:Bashexport MONGODB_URI="your_mongodb_uri"
export GEMINI_API_KEY="your_gemini_api_key"
export JWT_SECRET="your_32_byte_minimum_secret_key"
Start the Spring Boot server (runs on http://localhost:8080):Bash./mvnw spring-boot:run
(On Windows PowerShell/CMD, use .\mvnw.cmd spring-boot:run.)3. Run the FrontendOpen a second terminal:Bashcd frontend
npm install
npm run dev
The Vite dev server runs on http://localhost:5173 and proxies /api requests to http://localhost:8080.📡 API EndpointsHealth & AuthGET /api/health — Check backend statusPOST /api/auth/register — Create a new user accountPOST /api/auth/login — Authenticate and receive a JWTGET /api/auth/me — Get the current authenticated user's profileTrips (JWT Required)GET /api/trips — List all trips for the logged-in userPOST /api/trips — Create a new tripDELETE /api/trips/{id} — Delete a tripAI & Saved Itineraries (JWT Required)POST /api/ai/itinerary — Generate a day-by-day itinerary with Gemini AIGET /api/itineraries — List saved itineraries (newest first)POST /api/itineraries — Save an itineraryDELETE /api/itineraries/{id} — Delete a saved itinerary🗺️ Roadmap[ ] 🖼️ Destination image carousels powered by Unsplash API[ ] ✏️ Edit existing trips and add confirmation modals[ ] 📄 Export / print saved itineraries as PDF[ ] 🔒 Stricter DTO Bean Validation & /api/auth/me route protection[ ] 🧪 Expanded unit & integration tests📄 LicenseThis project is open source and available under the MIT License.
