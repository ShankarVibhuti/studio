# RecoverRight: AI-Powered Workout Recovery Coach

RecoverRight is a modern web application built with Next.js that acts as a personal, AI-powered recovery coach. It takes the guesswork out of post-workout recovery by generating personalized plans tailored to your specific workout, physical feeling, and mental state, using Google's Gemini API.

![RecoverRight Dashboard](https://placehold.co/800x400.png)

## Features

- **Personalized Recovery Plans**: Get custom-tailored recovery plans after every workout. The AI considers the type, duration, and intensity of your workout, as well as your physical and mental state, to provide holistic advice.
- **AI-Suggested Future Workouts**: Based on your workout history, the app generates personalized future workout recommendations to help you build a balanced fitness routine and avoid plateaus.
- **Gamification & Achievements**: Stay motivated by earning badges for reaching milestones like completing your first workout, logging multiple sessions, or trying new types of activities.
- **Mental Wellness Integration**: The app goes beyond physical recovery by incorporating your post-workout mood to suggest tailored mental wellness activities like guided meditation or journaling.
- **User Authentication**: A simple but effective local authentication system allows for multiple users, keeping each user's data private and secure.
- **Dynamic Dashboard**: A clean and intuitive dashboard visualizes your workout history, tracks key stats, displays earned achievements, and presents your AI-generated workout suggestions.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN/UI](https://ui.shadcn.com/)
- **AI Integration**: [Google's Genkit](https://firebase.google.com/docs/genkit) & [Gemini API](https://deepmind.google/technologies/gemini/)
- **Form Management**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)
- **Data Storage**: Local JSON files (`users.json`, `workouts.json`) for lightweight, persistent data storage.

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

- Node.js (v18 or newer recommended)
- npm or yarn

### Installation

1. **Clone the repository:**
   ```sh
   git clone https://github.com/your_username/recover-right.git
   cd recover-right
   ```

2. **Install NPM packages:**
   ```sh
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root of your project and add your Gemini API key. You can get one from [Google AI Studio](https://aistudio.google.com/).
   ```env
   GEMINI_API_KEY=YOUR_API_KEY
   ```

4. **Run the development server:**
   ```sh
   npm run dev
   ```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result. You can start by creating a new account on the "Sign Up" page.
