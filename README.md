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

## Deploying on Linux Mint

To deploy and run a production version of this application on Linux Mint, follow these steps.

### 1. Prerequisites
First, ensure you have Node.js and npm installed. You can check if they are installed by running:
```bash
node -v
npm -v
```
If they are not installed, you can install them using Node Version Manager (nvm), which is the recommended method:
```bash
# Install curl if you don't have it
sudo apt update
sudo apt install curl

# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# You may need to close and reopen your terminal. Then install Node.js (this will also install npm)
nvm install --lts
```

### 2. Configure Your Project
Just like running locally, you need to provide your Gemini API key.

*   Create a file named `.env` in the root of your project directory.
*   Add your API key to it:
    ```
    GEMINI_API_KEY=YOUR_API_KEY_HERE
    ```

### 3. Install Dependencies & Build
Navigate to your project directory in the terminal and run the following commands to install the necessary packages and create a production build.
```bash
npm install
npm run build
```

### 4. Run the Production Application
You need to run two processes in separate terminals: the Next.js production server and the Genkit AI flows.

*   **Terminal 1: Start the AI Flows**
    The Genkit `dev` command is also used for production serving of flows.
    ```bash
    npm run genkit:dev
    ```

*   **Terminal 2: Start the Next.js Production Server**
    This command starts the optimized Next.js server.
    ```bash
    npm run start
    ```

Your application will now be running in production mode. By default, it will be available at **`http://localhost:3000`**. You can access it from the browser on your Linux Mint machine.
