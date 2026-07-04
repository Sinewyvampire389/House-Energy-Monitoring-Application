import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI lazily as per the Environment Variables guidelines
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please configure it in Settings > Secrets in AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// AI Energy Auditor API Endpoint
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { appliances, rates, logs, budget, region, regionConfig } = req.body;

    let currencySymbol = regionConfig?.currencySymbol || "$";
    let subUnitSymbol = regionConfig?.subUnitSymbol || "¢";
    let regionName = regionConfig?.name || "United States";
    let subUnit = regionConfig?.subUnitSymbol === "p" ? "pence" : regionConfig?.subUnitSymbol === "sh" ? "shillings" : "cents";

    if (!regionConfig) {
      if (region === "uk") {
        currencySymbol = "£";
        subUnit = "pence";
        subUnitSymbol = "p";
        regionName = "United Kingdom";
      } else if (region === "eu") {
        currencySymbol = "€";
        subUnit = "cents";
        subUnitSymbol = "c";
        regionName = "Europe";
      } else if (region === "au") {
        currencySymbol = "A$";
        subUnit = "cents";
        subUnitSymbol = "c";
        regionName = "Australia";
      } else if (region === "za") {
        currencySymbol = "R";
        subUnit = "cents";
        subUnitSymbol = "c";
        regionName = "South Africa";
      } else if (region === "ke") {
        currencySymbol = "KSh";
        subUnit = "shillings";
        subUnitSymbol = "sh";
        regionName = "Kenya";
      } else if (region === "zw") {
        currencySymbol = "ZiG";
        subUnit = "cents";
        subUnitSymbol = "c";
        regionName = "Zimbabwe";
      }
    }

    const formattedAppliances = (appliances || []).map((app: any) => 
      `- ${app.name}: Rating = ${app.watts} Watts, Qty = ${app.quantity || 1}, Usage = ${app.hoursPerDay} hours/day, Energy Star Certified = ${app.energyStar ? 'Yes' : 'No'}`
    ).join("\n");

    const formattedRates = rates 
      ? `Rate Structure: Flat Rate = ${rates.flatRate}${subUnitSymbol}/kWh, Time-of-Use Peak = ${rates.peakRate}${subUnitSymbol}/kWh (from ${rates.peakStart || '14:00'} to ${rates.peakEnd || '20:00'}), Off-Peak = ${rates.offPeakRate}${subUnitSymbol}/kWh`
      : `Rate Structure: Standard flat-rate of ${subUnitSymbol === 'p' ? '24.5p' : subUnitSymbol === 'c' && region === 'za' ? '315c' : subUnitSymbol === 'c' && region === 'zw' ? '250c' : subUnitSymbol === 'sh' ? '30sh' : '15¢'}/kWh`;

    const formattedLogs = (logs || []).slice(0, 10).map((log: any) => 
      `- Date: ${log.date}, Meter Reading / Consumption: ${log.kwh} kWh, Notes: ${log.notes || 'None'}`
    ).join("\n");

    const monthlyTargetBudget = budget || 150;

    const prompt = `
Analyze the following household energy consumption data and suggest highly-specific, action-oriented, and structured strategies to reduce electricity costs.

### REGION & LOCALIZATION
- Active Region: ${regionName}
- Currency Symbol: ${currencySymbol}
- Rate sub-unit name: ${subUnit} (Please format recommendations and calculations in this context)

### HOUSEHOLD PROFILE
- Target Monthly Budget: ${currencySymbol}${monthlyTargetBudget}

### RATE INFORMATION
${formattedRates}

### APPLIANCE INVENTORY
${formattedAppliances || "No appliances entered yet."}

### DAILY CONSUMPTION LOGS (RECENT)
${formattedLogs || "No daily logs entered yet."}

Based on this household profile (localized to ${regionName}), perform a comprehensive energy audit. Calculate approximate costs based on the rates, identify the primary cost culprits, recommend Time-Of-Use scheduling adjustments if appropriate, suggest Energy Star upgrade opportunities, and compile practical habit shifts.

CRITICAL: Return all financial values (estimatedMonthlyBill, potentialSavings, currentMonthlyCost, estimatedMonthlySavings) as raw numbers in the correct regional currency (${currencySymbol}). Do NOT output symbols like "$", "£", or "€" inside the numerical fields. Ensure any text descriptions or quick wins use the regional currency symbol (${currencySymbol}) and correct spelling variations (e.g. "colour" or "modifying behaviour" if region is 'uk', "thermostat scheduling" if 'us').

Provide the analysis strictly in JSON format as specified. Do not include markdown code block formatting like \`\`\`json outside of the raw output.
`;

    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedMonthlyBill: { 
              type: Type.NUMBER, 
              description: `Total estimated monthly cost in the regional currency (${currencySymbol}) based on the inputs.` 
            },
            potentialSavings: { 
              type: Type.NUMBER, 
              description: `Estimated monthly cost savings in the regional currency (${currencySymbol}) if the recommendations are followed.` 
            },
            efficiencyScore: { 
              type: Type.INTEGER, 
              description: "A rating of current energy efficiency from 0 (poor) to 100 (fully optimized)." 
            },
            criticalCulprits: {
              type: Type.ARRAY,
              description: "High-consumption appliances draining the most energy and cost.",
              items: {
                type: Type.OBJECT,
                properties: {
                  applianceName: { type: Type.STRING },
                  currentMonthlyCost: { type: Type.NUMBER, description: `Approximate monthly run cost in ${currencySymbol}.` },
                  reason: { type: Type.STRING, description: "Why this appliance uses so much energy." },
                  actionableQuickWin: { type: Type.STRING, description: `A simple, immediate thing to do to reduce its cost, utilizing the currency symbol ${currencySymbol}.` }
                },
                required: ["applianceName", "currentMonthlyCost", "reason", "actionableQuickWin"]
              }
            },
            touOptimizationTips: {
              type: Type.ARRAY,
              description: "Scheduling adjustments to run high-load appliances during cheaper off-peak hours.",
              items: {
                type: Type.OBJECT,
                properties: {
                  applianceName: { type: Type.STRING },
                  currentSchedule: { type: Type.STRING, description: "Typical usage window." },
                  recommendedSchedule: { type: Type.STRING, description: "Optimal hours or block to switch usage to." },
                  estimatedMonthlySavings: { type: Type.NUMBER, description: `Estimated monthly savings in ${currencySymbol} from this shift.` },
                  rationale: { type: Type.STRING, description: "Detailed cost benefit explanation." }
                },
                required: ["applianceName", "currentSchedule", "recommendedSchedule", "estimatedMonthlySavings", "rationale"]
              }
            },
            upgradeRecommendations: {
              type: Type.ARRAY,
              description: "Calculated ROI recommendations for upgrading to energy-efficient appliances.",
              items: {
                type: Type.OBJECT,
                properties: {
                  applianceName: { type: Type.STRING },
                  standardPowerWatts: { type: Type.NUMBER, description: "Typical standard power rating." },
                  efficientPowerWatts: { type: Type.NUMBER, description: "Efficient / Energy Star model power rating." },
                  estimatedPaybackMonths: { type: Type.NUMBER, description: "Estimated number of months to recoup investment via energy savings." },
                  longTermBenefit: { type: Type.STRING, description: "A statement of long-term efficiency benefits." }
                },
                required: ["applianceName", "standardPowerWatts", "efficientPowerWatts", "estimatedPaybackMonths", "longTermBenefit"]
              }
            },
            generalHabitsPlan: {
              type: Type.ARRAY,
              description: "Broader daily habits or lifestyle adjustments to cut down electricity waste.",
              items: {
                type: Type.STRING
              }
            }
          },
          required: [
            "estimatedMonthlyBill",
            "potentialSavings",
            "efficiencyScore",
            "criticalCulprits",
            "touOptimizationTips",
            "upgradeRecommendations",
            "generalHabitsPlan"
          ]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response received from Gemini.");
    }

    res.json(JSON.parse(text));
  } catch (error: any) {
    console.error("Gemini analysis error:", error);
    res.status(500).json({ 
      error: error.message || "An error occurred during energy profile analysis. Ensure your GEMINI_API_KEY is configured in Settings." 
    });
  }
});

// Setup Vite Dev server or Serve build assets
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

setupServer();
