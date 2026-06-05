const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { OpenAI } = require('openai');
const fs = require('fs');

const app = express();
const upload = multer({ dest: '/tmp/' }); // Ephemeral storage path system engine safe for Serverless platforms

app.use(cors({ origin: '*' })); // Wire up your specific Shopify storefront domain system here for production lockdown
app.use(express.json());

// Initialize AI Client Interface Connection
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY // Securely stored configuration environmental variable key
});

app.post('/api/summarize', upload.array('files', 4), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No crew files or documents were transferred.' });
    }

    const fileInstructions = [];

    // Loop through files, converting images/PDF data securely into base64 visual input formats
    for (const file of req.files) {
      const fileBuffer = fs.readFileSync(file.path);
      const base64Data = fileBuffer.toString('base64');
      let mimeType = file.mimetype;

      // Clean cleanup execution tracking parameters inside cloud functions
      fs.unlinkSync(file.path);

      fileInstructions.push({
        type: "image_url",
        image_url: {
          url: `data:${mimeType};base64,${base64Data}`
        }
      });
    }

    // Set up the custom system context rules for the Australian creative industry
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // Strong multi-modal architecture model handling both data text and imagery natively
      messages: [
        {
          role: "system",
          content: `You are the ultimate Cast2Crew Assistant Engine. You are analyzing 1 to 4 daily call sheets or crew timetables uploaded by a user and synthesizing them into a single, clean, hyper-readable operational manifest.
          
          Format layout strictly using simple HTML tags (like <ul>, <li>, <strong>, <p>). Do not output markdown asterisks or code block syntax back ticks.
          
          Extract and compile:
          1. **Project Identity**: Production title, Unit/Company details.
          2. **Schedule Manifest**: Clearly identify separate individual Call Times, Unit Call times, and Shooting/Location Blocks.
          3. **HOD Communications Log**: List out phone contacts or names for the main points of contact (PM, 1st AD, Safety Supervisor) if present.
          4. **Crew Action Directives**: Pull all logistics notifications (e.g. specialized gear warnings, specific staging area parking instructions, regional site weather conditions).

          Tone: Professional, direct, using authentic Australian film/theatre operational phrasing (e.g. 'Chains', 'Call Times', 'Grids'). Minimize administrative padding.`
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze these uploaded production documents and output a unified, chronological summary master guide." },
            ...fileInstructions
          ]
        }
      ],
      max_tokens: 1200
    });

    res.json({ summary: response.choices[0].message.content });

  } catch (error) {
    console.error('Core AI Parser Processing Exception Breakdown:', error);
    res.status(500).json({ error: 'Internal system engine failure during data normalization steps.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Cast2Crew Engine Server online across channel port ${PORT}`));