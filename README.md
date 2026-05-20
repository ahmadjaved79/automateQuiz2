# AI-Powered Quiz & Examination Platform

A complete MERN stack application with an advanced UI/UX, AI question generation, and strict anti-cheating mechanisms.

## Features

- **Admin Dashboard**: Manage exams, create batches, track students, and generate full exams automatically using AI.
- **Student Dashboard**: Take exams in a secure fullscreen environment, earn XP and badges, and view past results.
- **Gamified Quiz Engine**: Framer Motion transitions, timer, tab-switching detection, and full-screen enforcement.
- **AI Integration**: Uses OpenRouter (Gemini / Llama / etc) to automatically generate questions based on topics and difficulty levels. Post-exam, the AI analyzes student results and provides personalized feedback.
- **Results & Analytics**: Detailed admin charts (Recharts) and animated student result pages (Confetti).

## Setup Instructions

### 1. Backend Setup

1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example` or simply use the generated `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ai-quiz-platform
   JWT_SECRET=super_secret_jwt_key_change_me_in_prod
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   ```
4. Start the backend server:
   ```bash
   npm start
   ```

### 2. Frontend Setup

1. Open another terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Framer Motion, Recharts, Lucide React, Canvas Confetti.
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, Bcrypt, Axios.
- **AI**: OpenRouter API.

## Notes
- To create an admin account, register a user and manually change their role to `"admin"` in the MongoDB database, or adapt the registration form logic (currently exposes the role selection for demo purposes).
