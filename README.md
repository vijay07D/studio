# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Running the App Locally

This project uses Google's Generative AI. To run the scam analysis features, you will need a Gemini API key.

1.  **Get a Gemini API Key:**
    *   Visit [Google AI Studio](https://aistudio.google.com/app/apikey) to generate your free API key.

2.  **Set up your environment:**
    *   Create a new file in the root of the project named `.env`.
    *   Copy the contents of `.env.example` into your new `.env` file.
    *   Paste your API key into the `.env` file as the value for `GEMINI_API_KEY`.

3.  **Install dependencies and run:**
    *   Run `npm install` to install all required packages.
    *   Run `npm run dev` to start the development server. This will make the app available at `http://localhost:9002`.
    *   In a separate terminal, run `npm run genkit:dev` to start the AI flows.
