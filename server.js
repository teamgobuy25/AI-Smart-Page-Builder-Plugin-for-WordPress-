import express from 'express';
import cors from 'cors';
import { exec } from 'child_process';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY;

app.post('/api/blueprint/generate', async (req, res) => {
    const { prompt } = req.body;
    console.log(`\n🚀 Processing prompt via System Engine: "${prompt}"`);

    if (!prompt) return res.status(400).json({ error: 'Prompt is missing.' });
    if (!apiKey) {
        console.error("❌ ERROR: GEMINI_API_KEY environment string is empty!");
        return res.status(503).json({ error: 'API Key missing on server.' });
    }

    const targetPrompt = `You are a professional WordPress developer. Build a clean layout structure for: ${prompt}. Return a valid JSON object matching this structure exactly, with no conversational text: { "blocks": [ { "type": "core/heading", "attributes": { "content": "Headline" } }, { "type": "core/paragraph", "attributes": { "content": "Text" } } ] }`;

    // FIXED FIXED FIXED: Proper string interpolation with query parameter delimiter
    const targetUrl = `https://googleapis.com{apiKey}`;
    
    const payload = JSON.stringify({
        contents: [{ parts: [{ text: targetPrompt }] }],
        generationConfig: { responseMimeType: "application/json" }
    });

    const base64Payload = Buffer.from(payload).toString('base64');
    
    const curlCommand = `echo "${base64Payload}" | base64 -d | curl -s -X POST "${targetUrl}" \
        -H "Content-Type: application/json" \
        -H "Connection: close" \
        --no-keepalive \
        --data-binary @-`;

    exec(curlCommand, (error, stdout, stderr) => {
        if (error) {
            console.error("❌ CRITICAL NATIVE EXECUTION CRASH:", error);
            return returnFallback(res, `System execution error: ${error.message}`);
        }

        try {
            const data = JSON.parse(stdout);
            
            if (data.error) {
                console.error("❌ GOOGLE DISPATCH REFUSAL:", data.error.message);
                return returnFallback(res, `Google returned: ${data.error.message}`);
            }

            const rawJsonString = data.candidates[0].content.parts[0].text || "{}";
            console.log("📥 AI Raw JSON String Received Successfully!");
            
            res.json(JSON.parse(rawJsonString));

        } catch (parseError) {
            console.error("❌ PAYLOAD STRUCTURAL PARSE BREAK. Raw Output received:\n", stdout);
            return returnFallback(res, "The server received an unstructured layout formatting envelope.");
        }
    });
});

function returnFallback(res, alertMessage) {
    res.status(200).json({
        blocks: [
            { type: 'core/heading', attributes: { content: 'System Routing Layer Restructured' } },
            { type: 'core/paragraph', attributes: { content: `${alertMessage}. Please click the button to try again.` } }
        ]
    });
}

app.listen(PORT, () => console.log(`✅ System-Stabilized AI Blueprint API active on port ${PORT}`));
