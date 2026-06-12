import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

// Pre-defined fallback analytical profiles for key Nigerian informal sectors
const TEMPLATE_PROFILES: Record<string, any> = {
  "alaba_food": {
    businessSummary: {
      businessType: "Food Vendor / Cooked Food Retailer",
      location: "Alaba Market, Ojo, Lagos",
      operationalBehavior: "Opens 7 days a week, operates high-turnover hot food kitchen. Sells mainly to market traders and visitors."
    },
    extractedSignals: {
      estimatedDailyRevenueMin: 35000,
      estimatedDailyRevenueMax: 50000,
      estimatedMonthlyRevenue: 1200000,
      transactionConsistency: "High",
      businessStability: "Established",
      digitalActivityLevel: "High",
      riskIndicators: [
        "Highly reliant on physical market traffic",
        "Perishable inventory with daily spoilage risks",
        "No backup power for food preservation systems"
      ]
    },
    digitalTrustProfile: {
      trustScore: 84,
      incomeStabilityScore: 88,
      transactionReliabilityScore: 92,
      businessLongevityScore: 80,
      operationalConsistencyScore: 95,
      finalClassification: "High Trust",
      explanation: "Driven by high-frequency, daily digital wallet and POS transactions. Consistent occupancy of a physical stall inside Alaba Market for over 3 years creates high stability. Daily cash turn ensures steady liquidity."
    },
    financingEligibility: {
      eligible: "YES",
      recommendedLoanRangeMin: 300000,
      recommendedLoanRangeMax: 600000,
      reason: "Excellent daily transaction velocity with negligible dormant days. Verified high-frequency digital POS records back up the stated ₦40k daily revenue."
    },
    productiveAssets: [
      {
        assetName: "200 Litre Commercial Solar Deep Chest Freezer",
        costMin: 380000,
        costMax: 450000,
        expectedImpact: "Eliminates daily inventory wastage of unsold raw food, cutting ingredient losses by 25% and enabling frozen ingredient preservation."
      },
      {
        assetName: "1.2kW Pure Sine Solar Inverter System",
        costMin: 220000,
        costMax: 280000,
        expectedImpact: "Replaces generator fuel costs entirely for lighting, fans, and digital terminal charges, saving ₦15,000 weekly."
      }
    ],
    economicImpact: {
      incomeChangeDescription: "Expected net monthly income increase of ₦45,000 due to combined power cost savings of ₦30k and spoilage reduced by ₦15k.",
      jobCreationPotential: "Enables hiring of 1 additional assistant kitchen hand to support food preparation during peak midday hours.",
      operationalImprovement: "Transitions the stall to 100% clean solar energy, providing continuous power for coolers, POS terminals, and customer convenience charging."
    },
    feedbackLoop: {
      after3Months: {
        trustScore: 91,
        eligibilityTier: "Tier 2 Preferred Micro-Enterprise",
        loanCapacityMin: 500000,
        loanCapacityMax: 900000
      },
      after6Months: {
        trustScore: 96,
        eligibilityTier: "Tier 3 Prime Gold Merchant",
        loanCapacityMin: 1000000,
        loanCapacityMax: 1800000
      }
    }
  },
  "balogun_tailor": {
    businessSummary: {
      businessType: "Bespoke Fashion Design & Tailoring Kiosk",
      location: "Balogun Market, Lagos Island",
      operationalBehavior: "Maintains high order volume with strong spikes during traditional festive seasons. Handles custom repairs and uniform batches."
    },
    extractedSignals: {
      estimatedDailyRevenueMin: 15000,
      estimatedDailyRevenueMax: 30000,
      estimatedMonthlyRevenue: 580000,
      transactionConsistency: "Medium",
      businessStability: "Growing",
      digitalActivityLevel: "Medium",
      riskIndicators: [
        "Vulnerable to erratic grid outages hindering machine operations",
        "Seasonality around religious holidays and school resumption",
        "Highly dependent on manual skill and personal health"
      ]
    },
    digitalTrustProfile: {
      trustScore: 71,
      incomeStabilityScore: 68,
      transactionReliabilityScore: 75,
      businessLongevityScore: 70,
      operationalConsistencyScore: 82,
      finalClassification: "Medium Trust",
      explanation: "Supported by solid direct transfer and mobile money incoming deposits. Lower score is caused by seasonal fluctuations and high power outage down-times which interrupt productivity."
    },
    financingEligibility: {
      eligible: "YES",
      recommendedLoanRangeMin: 150000,
      recommendedLoanRangeMax: 300000,
      reason: "Steady inflow from bank transfers and moderate-frequency digital transactions. High customer retention rate and low capital volatility."
    },
    productiveAssets: [
      {
        assetName: "Industrial Electronic Stitching & Embroidery Machine",
        costMin: 180000,
        costMax: 240000,
        expectedImpact: "Triples production speed compared to manual foot-pedal sewing machines, allowing higher volume fulfillment (school uniforms, custom native wear)."
      }
    ],
    economicImpact: {
      incomeChangeDescription: "Expected net monthly profit growth of ₦35,000 from increased production speed and high-margin embroidery services.",
      jobCreationPotential: "Requires 1 contracted apprentice seamstress to manage stitching workload during peak festive cycles.",
      operationalImprovement: "Enables standard commercial speed and premium stitch quality, leading to better pricing power with premium clients."
    },
    feedbackLoop: {
      after3Months: {
        trustScore: 79,
        eligibilityTier: "Tier 1 Verified Small Artisan",
        loanCapacityMin: 300000,
        loanCapacityMax: 450000
      },
      after6Months: {
        trustScore: 88,
        eligibilityTier: "Tier 2 Prime Artisan Partner",
        loanCapacityMin: 500000,
        loanCapacityMax: 800000
      }
    }
  },
  "computer_village": {
    businessSummary: {
      businessType: "Smartphone Repair & Software Flashing Station",
      location: "Computer Village, Ikeja, Lagos",
      operationalBehavior: "High foot-traffic tech-hub setup. Performs micro-soldering, diagnostics, and screens replacements on an on-demand basis."
    },
    extractedSignals: {
      estimatedDailyRevenueMin: 20000,
      estimatedDailyRevenueMax: 35000,
      estimatedMonthlyRevenue: 720000,
      transactionConsistency: "High",
      businessStability: "Established",
      digitalActivityLevel: "High",
      riskIndicators: [
        "Sparsely documented micro-component parts inventory",
        "Rent volatility in prime commercial tech plaza",
        "Extremely stiff price competition in immediate vicinity"
      ]
    },
    digitalTrustProfile: {
      trustScore: 78,
      incomeStabilityScore: 72,
      transactionReliabilityScore: 85,
      businessLongevityScore: 68,
      operationalConsistencyScore: 88,
      finalClassification: "Medium Trust",
      explanation: "Buoyed by strong digital literacy, heavy POS usage, and continuous daily transactions. Reduced longevity score offset by robust customer reviews and consistent workspace occupation."
    },
    financingEligibility: {
      eligible: "YES",
      recommendedLoanRangeMin: 200000,
      recommendedLoanRangeMax: 400000,
      reason: "Consistent smartphone-based digital transactions. Merchant demonstrates good technical capacity and stable cash generation."
    },
    productiveAssets: [
      {
        assetName: "Digital Hot Air Soldering Station & Diagnostic Oscilloscope Set",
        costMin: 150000,
        costMax: 190000,
        expectedImpact: "Enables advanced IC chip micro-soldering and exact motherboard repairs which command 3x higher margins than screen swaps."
      },
      {
        assetName: "Heavy Duty uninterruptible DC Power Supply Backup Unit (1KW/3 Hours)",
        costMin: 120000,
        costMax: 160000,
        expectedImpact: "Guarantees continuous soldering and flashing operations during sudden grid cuts, preventing bricked smartphones."
      }
    ],
    economicImpact: {
      incomeChangeDescription: "Expected net monthly revenue increase of ₦50,000 due to technical repair expansion and zero downtime during grid cuts.",
      jobCreationPotential: "Enables training and hiring of 1 junior vocational repair technician to handle routine diagnostic checks.",
      operationalImprovement: "Reduces device repair risk significantly and guarantees quick turnaround times for premium smartphone client tiers."
    },
    feedbackLoop: {
      after3Months: {
        trustScore: 85,
        eligibilityTier: "Tier 2 Certified Tech Merchant",
        loanCapacityMin: 400000,
        loanCapacityMax: 650000
      },
      after6Months: {
        trustScore: 92,
        eligibilityTier: "Tier 3 Prime Digital Service Station",
        loanCapacityMin: 700000,
        loanCapacityMax: 1200000
      }
    }
  }
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route to perform credit underwriting using Gemini Or intelligent fallback rules
  app.post("/api/underwrite", async (req, res) => {
    const { description, sector } = req.body;

    if (!description || description.trim().length === 0) {
      return res.status(400).json({ error: "Please enter a valid description of your business." });
    }

    const descLower = description.toLowerCase();

    // Check if we can initialize Gemini API in a secure, lazy manner
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
      try {
        const ai = new GoogleGenAI({
          apiKey: apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });

        // Use structured responseSchema for 100% compliant JSON underwriting format
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `Analyze the following Nigerian SME business description and perform alternative credit underwriting:
\n\n"${description}"\n\n
Provide estimated revenue numbers in Nigerian Naira (₦), appropriate productive assets (e.g., Solar Inverters, Chest Freezers, Sewing Machines, POS terminal upgrades, diagnostic tools, deliveries tricycles) suited for the business sector, clear scores, and simulated feedback indicators.`,
          config: {
            systemInstruction: "You are FINAC, a high-precision digital credit risk underwriting engine for informal, unbanked Micro, Small and Medium Enterprises (SMEs) in Nigeria. Analyze informal signals (operating schedule, POS transaction mention, inventory behavior, traffic flow, locations) and extract logical alternative credit parameters. Generate logical, realistic, and objective underwriting profiles in Nigerian Naira (₦). Never declare high scores unless the description shows solid signals (e.g. established status, POS usage, daily transactions).",
            responseMimeType: "application/json",
            temperature: 0.2, // low temperature for precise, predictable calculations
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                businessSummary: {
                  type: Type.OBJECT,
                  properties: {
                    businessType: { type: Type.STRING, description: "Normalized type of informal business." },
                    location: { type: Type.STRING, description: "Identified location or market in Nigeria (e.g. Balogun Lagos, Alaba Lagos, Yaba, Enugu, Kano, or general 'Lagos, Nigeria' if none specified)." },
                    operationalBehavior: { type: Type.STRING, description: "Brief summary of operational habits or scheduling consistency based on the text." }
                  },
                  required: ["businessType", "location", "operationalBehavior"]
                },
                extractedSignals: {
                  type: Type.OBJECT,
                  properties: {
                    estimatedDailyRevenueMin: { type: Type.INTEGER, description: "Estimated daily lower-bound revenue in Naira." },
                    estimatedDailyRevenueMax: { type: Type.INTEGER, description: "Estimated daily upper-bound revenue in Naira." },
                    estimatedMonthlyRevenue: { type: Type.INTEGER, description: "Calculated monthly revenue estimate in Naira (usually ~25-30x average daily revenue)." },
                    transactionConsistency: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                    businessStability: { type: Type.STRING, enum: ["New", "Growing", "Established"] },
                    digitalActivityLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                    riskIndicators: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "List 2 to 3 key operating or micro-environmental risk indicators based on context."
                    }
                  },
                  required: [
                    "estimatedDailyRevenueMin",
                    "estimatedDailyRevenueMax",
                    "estimatedMonthlyRevenue",
                    "transactionConsistency",
                    "businessStability",
                    "digitalActivityLevel",
                    "riskIndicators"
                  ]
                },
                digitalTrustProfile: {
                  type: Type.OBJECT,
                  properties: {
                    trustScore: { type: Type.INTEGER, description: "Overall index out of 100 based on signals." },
                    incomeStabilityScore: { type: Type.INTEGER, description: "Stability of the income stream out of 100." },
                    transactionReliabilityScore: { type: Type.INTEGER, description: "Quality of digital transaction records out of 100." },
                    businessLongevityScore: { type: Type.INTEGER, description: "Longevity and physical tenure score out of 100." },
                    operationalConsistencyScore: { type: Type.INTEGER, description: "Score of operating hours and opening consistency out of 100." },
                    finalClassification: { type: Type.STRING, enum: ["Low Trust", "Medium Trust", "High Trust"] },
                    explanation: { type: Type.STRING, description: "A detailed 2 to 3 sentence paragraph explaining what alternative factors drove this trust analysis." }
                  },
                  required: [
                    "trustScore",
                    "incomeStabilityScore",
                    "transactionReliabilityScore",
                    "businessLongevityScore",
                    "operationalConsistencyScore",
                    "finalClassification",
                    "explanation"
                  ]
                },
                financingEligibility: {
                  type: Type.OBJECT,
                  properties: {
                    eligible: { type: Type.STRING, enum: ["YES", "NO", "CONDITIONAL"] },
                    recommendedLoanRangeMin: { type: Type.INTEGER, description: "Recommended financing lower barrier in Naira." },
                    recommendedLoanRangeMax: { type: Type.INTEGER, description: "Recommended financing upper barrier in Naira." },
                    reason: { type: Type.STRING, description: "Specific justification for financing decision aligning with signals and revenues." }
                  },
                  required: ["eligible", "recommendedLoanRangeMin", "recommendedLoanRangeMax", "reason"]
                },
                productiveAssets: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      assetName: { type: Type.STRING, description: "Name of energy/operations alternative asset (e.g. solar backup, energy freezer, motor tricycles)." },
                      costMin: { type: Type.INTEGER, description: "Estimated cost lower limit in Naira." },
                      costMax: { type: Type.INTEGER, description: "Estimated cost upper limit in Naira." },
                      expectedImpact: { type: Type.STRING, description: "How this improves capacity or saves operating expenditure." }
                    },
                    required: ["assetName", "costMin", "costMax", "expectedImpact"]
                  }
                },
                economicImpact: {
                  type: Type.OBJECT,
                  properties: {
                    incomeChangeDescription: { type: Type.STRING, description: "Projected monthly profit changes." },
                    jobCreationPotential: { type: Type.STRING, description: "Direct and indirect local employment additions description." },
                    operationalImprovement: { type: Type.STRING, description: "Capacity resilience or resource efficiency improvement summary." }
                  },
                  required: ["incomeChangeDescription", "jobCreationPotential", "operationalImprovement"]
                },
                feedbackLoop: {
                  type: Type.OBJECT,
                  properties: {
                    after3Months: {
                      type: Type.OBJECT,
                      properties: {
                        trustScore: { type: Type.INTEGER, description: "Hypothetical upgraded trust index." },
                        eligibilityTier: { type: Type.STRING, description: "Upgraded credit category name." },
                        loanCapacityMin: { type: Type.INTEGER, description: "Expanded loan range minimum." },
                        loanCapacityMax: { type: Type.INTEGER, description: "Expanded loan range maximum." }
                      },
                      required: ["trustScore", "eligibilityTier", "loanCapacityMin", "loanCapacityMax"]
                    },
                    after6Months: {
                      type: Type.OBJECT,
                      properties: {
                        trustScore: { type: Type.INTEGER, description: "Hypothetical further upgraded trust index." },
                        eligibilityTier: { type: Type.STRING, description: "Prime credit category name." },
                        loanCapacityMin: { type: Type.INTEGER, description: "Advanced expanded loan range minimum." },
                        loanCapacityMax: { type: Type.INTEGER, description: "Advanced expanded loan range maximum." }
                      },
                      required: ["trustScore", "eligibilityTier", "loanCapacityMin", "loanCapacityMax"]
                    }
                  },
                  required: ["after3Months", "after6Months"]
                }
              },
              required: [
                "businessSummary",
                "extractedSignals",
                "digitalTrustProfile",
                "financingEligibility",
                "productiveAssets",
                "economicImpact",
                "feedbackLoop"
              ]
            }
          }
        });

        const textOutput = response.text;
        if (textOutput) {
          const parsed = JSON.parse(textOutput);
          return res.json({ success: true, data: parsed, isAiPowered: true });
        }
      } catch (geminiError: any) {
        console.error("Gemini API processing failed, calling fallback rules:", geminiError);
        // Fall through to standard deterministic system if actual API call fails
      }
    }

    // --- FALLBACK INTERACTIVE CREDIT ENGINE ---
    // In case API Key is unconfigured, provide ultra-realistic fallback experience
    console.log("Analyzing with FINAC Alternative Credit Rules Rule-engine...");

    // 1. Check template triggers to give identical matching fidelity or build custom dynamic underwriting reports
    let selectedProfile = TEMPLATE_PROFILES[sector];

    if (!selectedProfile) {
      if (descLower.includes("food") || descLower.includes("mama put") || descLower.includes("restaurant") || descLower.includes("cook") || descLower.includes("canteen")) {
        selectedProfile = { ...TEMPLATE_PROFILES["alaba_food"] };
      } else if (descLower.includes("tailor") || descLower.includes("fashion") || descLower.includes("sew") || descLower.includes("cloth") || descLower.includes("dress")) {
        selectedProfile = { ...TEMPLATE_PROFILES["balogun_tailor"] };
      } else if (descLower.includes("repair") || descLower.includes("computer") || descLower.includes("hardware") || descLower.includes("soldering") || descLower.includes("phone")) {
        selectedProfile = { ...TEMPLATE_PROFILES["computer_village"] };
      } else {
        // Build a beautifully customized credit report heuristically based on the user's description
        const isHighDensity = descLower.includes("pos") || descLower.includes("digital") || descLower.includes("daily") || descLower.includes("market") || descLower.includes("shop");
        const containsRevenueVal = descLower.match(/\d+/g);
        let dailyRevMin = 10000;
        let dailyRevMax = 20000;

        if (containsRevenueVal) {
          const val = parseInt(containsRevenueVal[0], 10);
          if (val > 1000 && val < 500000) {
            dailyRevMin = Math.round(val * 0.82);
            dailyRevMax = Math.round(val * 1.15);
          }
        }

        const calculatedMonthly = dailyRevMin * 26;
        const lowTrust = calculatedMonthly < 200000;
        const score = lowTrust ? 45 : (isHighDensity ? 75 : 62);

        selectedProfile = {
          businessSummary: {
            businessType: "Informal Micro-Enterprise / Retail Station",
            location: descLower.includes("lagos") ? "Lagos, Nigeria" : (descLower.includes("abuja") ? "Abuja, Nigeria" : "Nigeria (Alternative Network Location)"),
            operationalBehavior: "Maintains standard local shopfront operations with high cash reliance and basic micro-digital touchpoints."
          },
          extractedSignals: {
            estimatedDailyRevenueMin: dailyRevMin,
            estimatedDailyRevenueMax: dailyRevMax,
            estimatedMonthlyRevenue: calculatedMonthly,
            transactionConsistency: lowTrust ? "Low" : (isHighDensity ? "High" : "Medium"),
            businessStability: lowTrust ? "New" : "Growing",
            digitalActivityLevel: isHighDensity ? "High" : "Medium",
            riskIndicators: [
              "Vulnerable to inflationary pressures and supply cost volatility",
              "Informal ledger keeping weakens validation metrics",
              "Localized competitive density hampers pricing adjustments"
            ]
          },
          digitalTrustProfile: {
            trustScore: score,
            incomeStabilityScore: Math.round(score * 0.95),
            transactionReliabilityScore: Math.round(score * 1.05),
            businessLongevityScore: Math.round(score * 0.9),
            operationalConsistencyScore: Math.round(score * 1.1),
            finalClassification: score < 50 ? "Low Trust" : (score > 74 ? "High Trust" : "Medium Trust"),
            explanation: `Analysis exhibits ${isHighDensity ? "strong recurring" : "basic"} micro-transactions. Capital preservation and physical security are key operating anchors. Scoring reflects creditworthiness built on business persistency.`
          },
          financingEligibility: {
            eligible: score < 50 ? "CONDITIONAL" : "YES",
            recommendedLoanRangeMin: Math.round(calculatedMonthly * 0.3),
            recommendedLoanRangeMax: Math.round(calculatedMonthly * 0.6),
            reason: score < 50
              ? "Revenues require closer digital aggregation. Needs 30 additional days of transaction streaming via alternative POS terminal to unlock tier-1 capital."
              : "Demonstrates consistent daily or weekly incoming wallet turnover. Adequate debt service coverage ratio to comfortably clear productive micro-leases."
          },
          productiveAssets: [
            {
              assetName: "Standard Smart POS Terminal with Solar Charging Kit",
              costMin: 45000,
              costMax: 65000,
              expectedImpact: "Replaces slow cash systems with fast multi-bank payment networks and prints paper vouchers instantly to build high transaction records."
            },
            {
              assetName: "Clean Micro-Solar Station for Core Electronics",
              costMin: 120000,
              costMax: 180000,
              expectedImpact: "Eliminates small petrol generator usage (saving ₦10,000 in fuel weekly) and powers charging outlets, fans, and lightbulbs."
            }
          ],
          economicImpact: {
            incomeChangeDescription: `Anticipated net profit increase of ₦24,000 monthly due to the POS credit conversion rate and drastic reduction in fuel spending.`,
            jobCreationPotential: "Fosters expansion to include 1 full-time workspace apprentice or helper in the medium-term loop.",
            operationalImprovement: "Provides robust alternative verification metrics, elevating standard operations into high-consistency digital footprints."
          },
          feedbackLoop: {
            after3Months: {
              trustScore: Math.min(100, score + 8),
              eligibilityTier: "Tier 1 Advanced Merchant",
              loanCapacityMin: Math.round(calculatedMonthly * 0.5),
              loanCapacityMax: Math.round(calculatedMonthly * 0.9)
            },
            after6Months: {
              trustScore: Math.min(100, score + 16),
              eligibilityTier: "Tier 2 Preferred Enterprise Gold",
              loanCapacityMin: Math.round(calculatedMonthly * 0.82),
              loanCapacityMax: Math.round(calculatedMonthly * 1.5)
            }
          }
        };
      }
    }

    return res.json({ success: true, data: selectedProfile, isAiPowered: false, bannerMsg: !apiKey ? "Interactive Simulated Underwriting Engine (Setup Gemini Key for Real AI parsing)" : "" });
  });

  // Vite integration as middleware for client SPA routing
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on port ${PORT}`);
  });
}

startServer();
