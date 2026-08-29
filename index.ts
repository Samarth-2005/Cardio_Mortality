// Supabase Edge Function: predict-mortality
// Scores a heart-failure patient's mortality risk and (optionally) generates
// personalized exercise/diet/medication guidance via an LLM.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PatientData {
  patientName: string;
  age: number;
  sex: string;
  ejectionFraction: number;
  serumCreatinine: number;
  serumSodium: number;
  platelets: number;
  creatininePhosphokinase: number;
  highBloodPressure: boolean;
  diabetes: boolean;
  anaemia: boolean;
  smoking: boolean;
  medicines?: string;
}

function computeRuleBasedRisk(patientData: PatientData): number {
  let riskScore = 0;

  // Age factor (older = higher risk)
  riskScore += (patientData.age / 100) * 20;

  // Ejection fraction (lower = higher risk)
  riskScore += (100 - patientData.ejectionFraction) * 0.5;

  // Serum creatinine (higher = higher risk)
  riskScore += patientData.serumCreatinine * 10;

  // Serum sodium (abnormal = higher risk)
  const sodiumDiff = Math.abs(patientData.serumSodium - 137);
  riskScore += sodiumDiff * 2;

  // Platelets (abnormal = higher risk)
  if (patientData.platelets < 150 || patientData.platelets > 400) {
    riskScore += 10;
  }

  // CPK levels
  if (patientData.creatininePhosphokinase > 200) {
    riskScore += 5;
  }

  // Comorbidities
  if (patientData.highBloodPressure) riskScore += 8;
  if (patientData.diabetes) riskScore += 10;
  if (patientData.anaemia) riskScore += 7;
  if (patientData.smoking) riskScore += 12;

  // Protective medications
  if (patientData.medicines) {
    const meds = patientData.medicines.toLowerCase();
    if (meds.includes("ace inhibitor") || meds.includes("enalapril") || meds.includes("lisinopril"))
      riskScore -= 5;
    if (meds.includes("beta blocker") || meds.includes("metoprolol") || meds.includes("carvedilol"))
      riskScore -= 5;
    if (meds.includes("arb") || meds.includes("losartan") || meds.includes("valsartan"))
      riskScore -= 4;
    if (meds.includes("diuretic") || meds.includes("furosemide")) riskScore -= 3;
    if (meds.includes("statin") || meds.includes("atorvastatin")) riskScore -= 3;
  }

  // Normalize to 0-100 range
  return Math.max(0, Math.min(100, riskScore));
}

function riskLevelFor(mortalityRisk: number): string {
  if (mortalityRisk < 30) return "Low";
  if (mortalityRisk < 60) return "Moderate";
  return "High";
}

function fallbackRecommendations(patientData: PatientData, riskLevel: string): string {
  const meds = patientData.medicines?.toLowerCase() ?? "";

  return `General Recommendations for ${riskLevel} Risk:

EXERCISES:
- Walking: 20-30 minutes daily at a moderate pace
- Light cardio: swimming or cycling 3x per week
- Strength training: light weights 2x per week
${riskLevel === "High" ? "\u26a0\ufe0f Consult a doctor before starting any exercise program" : ""}

YOGA:
- Pranayama (breathing exercises)
- Shavasana (relaxation pose)
- Gentle stretches
- Avoid intense inversions

MEDICATIONS TO DISCUSS WITH YOUR DOCTOR:
${!meds.includes("ace inhibitor") ? "- ACE Inhibitors (e.g., Enalapril, Lisinopril)\n" : ""}${
    !meds.includes("beta blocker") ? "- Beta Blockers (e.g., Metoprolol, Carvedilol)\n" : ""
  }- Diuretics if fluid retention is present

DIET:
- Low sodium (< 2000 mg daily)
- Heart-healthy fats (olive oil, fish)
- Whole grains and fiber
- Limit processed foods
- Control portion sizes

HEALTHY FOODS:
- Leafy greens (spinach, kale)
- Fatty fish (salmon, mackerel)
- Berries and fruits
- Nuts and seeds
- Legumes

\u26a0\ufe0f CONSULT A DOCTOR IMMEDIATELY IF:
- Chest pain or pressure
- Severe shortness of breath
- Rapid weight gain
- Swelling in legs/ankles
- Dizziness or fainting`;
}

async function generateAIRecommendations(
  patientData: PatientData,
  mortalityRisk: number,
  riskLevel: string,
): Promise<string> {
  const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!lovableApiKey) return "";

  const prompt = `Risk Level: ${riskLevel} (${mortalityRisk.toFixed(1)}%)
Age: ${patientData.age}, Sex: ${patientData.sex}
Ejection Fraction: ${patientData.ejectionFraction}%
Serum Creatinine: ${patientData.serumCreatinine}
High BP: ${patientData.highBloodPressure}, Diabetes: ${patientData.diabetes}
Smoking: ${patientData.smoking}, Anaemia: ${patientData.anaemia}
Current Medications: ${patientData.medicines || "None"}

Provide:
1. Specific exercises and physical activities (with duration and frequency)
2. Yoga poses beneficial for heart health
3. Medication recommendations (if current list is incomplete)
4. Detailed dietary recommendations
5. Healthy foods to include
6. When to consult a doctor urgently

Be specific and actionable.`;

  try {
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: "You are a medical AI providing specific, actionable health recommendations.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (aiResponse.ok) {
      const aiData = await aiResponse.json();
      return aiData.choices?.[0]?.message?.content ?? "";
    }
    console.error("AI recommendation error:", await aiResponse.text());
  } catch (err) {
    console.error("Error calling AI recommendation service:", err);
  }
  return "";
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(authHeader.replace("Bearer ", ""));
    if (authError || !user) throw new Error("Unauthorized");

    const patientData: PatientData = await req.json();

    const mlModelEndpoint = Deno.env.get("ML_MODEL_ENDPOINT");
    const mlModelApiKey = Deno.env.get("ML_MODEL_API_KEY");

    let mortalityRisk = 0;

    if (mlModelEndpoint && mlModelApiKey) {
      try {
        console.log("Calling external ML model...");
        const mlResponse = await fetch(mlModelEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${mlModelApiKey}`,
          },
          body: JSON.stringify(patientData),
        });

        if (mlResponse.ok) {
          const mlResult = await mlResponse.json();
          mortalityRisk = mlResult.mortalityRisk ?? mlResult.risk_score ?? 0;
        } else {
          console.error("ML model error:", await mlResponse.text());
        }
      } catch (mlError) {
        console.error("Error calling ML model, falling back to rule-based score:", mlError);
      }
    }

    if (!mortalityRisk) {
      mortalityRisk = computeRuleBasedRisk(patientData);
    }

    const riskLevel = riskLevelFor(mortalityRisk);

    let recommendations = await generateAIRecommendations(patientData, mortalityRisk, riskLevel);
    if (!recommendations) {
      recommendations = fallbackRecommendations(patientData, riskLevel);
    }

    const { error: insertError } = await supabase.from("patient_submissions").insert({
      user_id: user.id,
      patient_name: patientData.patientName,
      age: patientData.age,
      sex: patientData.sex,
      ejection_fraction: patientData.ejectionFraction,
      serum_creatinine: patientData.serumCreatinine,
      serum_sodium: patientData.serumSodium,
      platelets: patientData.platelets,
      creatinine_phosphokinase: patientData.creatininePhosphokinase,
      high_blood_pressure: patientData.highBloodPressure,
      diabetes: patientData.diabetes,
      anaemia: patientData.anaemia,
      smoking: patientData.smoking,
      medicines: patientData.medicines,
      mortality_risk: mortalityRisk,
      risk_level: riskLevel,
      recommendations,
    });

    if (insertError) console.error("Database insert error:", insertError);

    return new Response(JSON.stringify({ mortalityRisk, riskLevel, recommendations }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Prediction error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
