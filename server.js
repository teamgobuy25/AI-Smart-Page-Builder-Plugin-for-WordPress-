import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import { handleBlueprintGenerate } from './blueprint.js';
import path from 'path';

dotenv.config();


const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());

// Serve local assets
app.use('/assets', express.static(path.join(process.cwd(), 'assets')));


// Verify Gemini initialization credential on startup
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("[WARNING] GEMINI_API_KEY is currently empty in your environment context configuration.");
}


/* STAGE 2: PRODUCTION REALTIME SYSTEM LOGGING SYSTEM */
function log(type, message, data = null) {
  const time = new Date().toISOString();
  const prefix = `[${time}] [${type}]`;
  if (data) {
    console.log(prefix, message, JSON.stringify(data, null, 2));
  } else {
    console.log(prefix, message);
  }
}


/* STAGE 4: SERVER PRIMARY POST OFFICE ROUTING GATEWAY */
app.post("/api/blueprint/generate", handleBlueprintGenerate );


/* STAGE 6: SERVER ENGINE LIFECYCLE LISTEN CONFIGURATION ENGINE */
app.listen(PORT, '0.0.0.0', () => {
  log("START", `Server engine running uncompressed with multi-structure prompts on port ${PORT}`);
});