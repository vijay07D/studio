import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-image-for-deepfake.ts';
import '@/ai/flows/analyze-qr-code-content.ts';
import '@/ai/flows/explain-scam-detection.ts';
import '@/ai/flows/analyze-message-for-scam.ts';
import '@/ai/flows/analyze-video-for-deepfake.ts';
