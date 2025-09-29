# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Running the App Locally

This project uses Google's Generative AI. To run the scam analysis features, you will need a Gemini API key.

1.  **Get a Gemini API Key:**
    *   Visit [Google AI Studio](https://aistudio.google.com/app/apikey) to generate your free API key.

2.  **Set up your environment:**
    *   Create a new file in the root of the project named `.env`.
    *   Add the following line to your new `.env` file, replacing `YOUR_API_KEY_HERE` with the key you generated:
        ```
        GEMINI_API_KEY=YOUR_API_KEY_HERE
        ```

3.  **Install dependencies and run:**
    *   Run `npm install` to install all required packages.
    *   Run `npm run dev` to start the development server. This will make the app available at `http://localhost:9002`.
    *   In a separate terminal, run `npm run genkit:dev` to start the AI flows. The AI backend runs on a separate port but is automatically accessed by the Next.js app.

## Building for Production

When you are ready to deploy your application to a hosting service like Firebase Hosting, you will need to create a production-optimized build.

*   Run `npm run build`

This command compiles the Next.js application into a set of optimized static files (HTML, CSS, JavaScript) and serverless functions. This `out` or `.next` directory is what you would deploy to your hosting provider. The `http://localhost:9002` URL is only for the development process and is not used for a deployed application.

    