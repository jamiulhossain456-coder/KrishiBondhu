# 🌱 KrishiBondhu (কৃষিবন্ধু)
### Smart Agriculture Platform for Farmers in Bangladesh

KrishiBondhu is a responsive, bilingual agritech frontend designed to support farmers and buyers in Bangladesh through digital agricultural tools, intelligent assistance, market insights, and simplified agricultural services.

The platform provides an interactive environment where farmers can explore crop health information, monitor estimated weather conditions, compare potential crop earnings, access agricultural loan demonstrations, and explore digital marketplaces.

Built with **Vite, React, and TypeScript**, KrishiBondhu runs entirely in the browser without requiring a backend server, database, or API key.

---

## ✨ Key Features

### 🌾 Farmer Dashboard
- Interactive 3D hero globe powered by Three.js.
- Agri-weather widget with locally generated, location-aware current conditions and five-day estimates.
- Interactive seasonal earnings and crop comparison graphs.
- Auto-sliding market hub rate marquee displaying sample regional market prices.
- Personalized farm dashboard with sample agricultural insights.

### 🩺 Crop Doctor
- Crop disease identification demonstration using local sample data.
- Sample disease diagnoses and treatment recommendations.
- Agricultural guidance and prevention information.
- Pesticide calculation and quick-order demonstration.

### 💰 Agricultural Finance
- Agricultural loan interface.
- Input credit demonstration.
- Sample loan application workflows.
- Local demo-based financial information.

### 📊 Quality Grading
- Crop quality grading interface.
- Agricultural product quality information.
- Farmer-oriented grading experience.

### 🛒 Digital Marketplace
- Crop marketplace for buyers and farmers.
- Live auction interface.
- Direct selling interface.
- Sample regional market prices and crop listings.

### 🤖 AI Assistant Interface
- Floating AI assistant interface integrated into selected farmer and buyer sections.
- Consistent assistant branding across the platform.

### 🌐 Bilingual Interface
- English and Bangla language support.
- Language switching throughout the interface.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI development |
| TypeScript | Type-safe application development |
| Vite | Development server and build tooling |
| Three.js | Interactive 3D globe |
| HTML5 | Application structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | Application logic |
| Browser localStorage | Local demo data and preferences |

---

## 🤖 AI Tools & Development Assistance

AI-powered development tools were used to assist with the development, implementation, debugging, and refinement of the project.

| AI Tool | Usage |
|---|---|
| Google Gemini | AI-assisted development, ideas, and problem-solving |
| ChatGPT (OpenAI) | Development guidance, code assistance, UI/UX ideas, and debugging support |
| GitHub Copilot | AI-assisted coding, code suggestions, and development productivity |

These tools supported the development process, while the project implementation and integration were carried out within the existing codebase.

---

## 📁 Project Structure

```text
KrishiBondhu/
│
├── public/
│   ├── Static images
│   └── 3D assets
│
├── src/
│   ├── components/
│   ├── data/
│   ├── lib/
│   ├── pages/
│   └── services/
│
├── package.json
├── package-lock.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20 or later
- npm
- Git (optional)

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

```bash
cd KrishiBondhu
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

---

## 📦 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server. |
| `npm run build` | Runs the TypeScript project build and creates the production bundle in `dist/`. |
| `npm run preview` | Previews the production build locally. |

**Note:** There is currently no lint script configured in `package.json`.

---

## 🏗️ Production Build

Generate a production-ready build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The generated production files are stored in the `dist/` directory.

---

## 💾 Data Storage & Privacy

KrishiBondhu currently operates as a browser-based frontend prototype.

- Weather estimates are generated locally in the browser and do not make network requests.
- User profiles and demo preferences are stored in browser `localStorage`.
- Applications, listings, and orders use browser-based demo state.
- Market prices and transaction information are illustrative sample data.
- No backend server or database is currently required.
- Payment processing and external auction services are not integrated.

**Important:** This project is a frontend demonstration and should not be considered a production-ready financial or transaction platform.

---

## 🔮 Future Improvements

Potential areas for future development include:

- Backend and database integration.
- Real-time agricultural market price integration.
- AI-powered crop disease detection.
- Live weather API integration.
- Secure authentication and role-based access control.
- Real agricultural loan application processing.
- Secure payment gateway integration.
- Real-time auction and transaction management.
- Improved AI-powered agricultural assistance.

---

## 📄 License

No license has been specified for this project yet.

A license should be added to the repository before permitting reuse, modification, or redistribution by others.

---

## 🙏 Acknowledgements

Special thanks to the developers and communities behind the technologies used in this project, including:

- React
- Vite
- TypeScript
- Three.js
- Google Gemini
- OpenAI ChatGPT
- GitHub Copilot

---

**KrishiBondhu (কৃষিবন্ধু)**

*Empowering Farmers. Connecting Markets. Growing Together.* 🌱