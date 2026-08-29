import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface PredictionResult {
  mortalityRisk: number;
  riskLevel: string;
  recommendations: string;
}

const initialForm = {
  patientName: "",
  age: 65,
  sex: "female",
  ejectionFraction: 45,
  serumCreatinine: 1.1,
  serumSodium: 140,
  platelets: 260,
  creatininePhosphokinase: 250,
  highBloodPressure: false,
  diabetes: false,
  anaemia: false,
  smoking: false,
  medicines: "",
};

export default function Index() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("predict-mortality", {
        body: form,
      });
      if (fnError) throw fnError;
      setResult(data as PredictionResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground p-6 max-w-3xl mx-auto space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-primary">CardioPredict AI</h1>
        <p className="text-muted-foreground text-sm">
          Enter patient data for a heart failure mortality risk assessment.
        </p>
      </header>

      <section className="bg-card rounded-lg border border-border p-4 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Age (years)">
            <input
              type="number"
              className="input"
              value={form.age}
              onChange={(e) => update("age", Number(e.target.value))}
            />
          </Field>
          <Field label="Gender">
            <select
              className="input"
              value={form.sex}
              onChange={(e) => update("sex", e.target.value)}
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </Field>
          <Field label="Ejection Fraction (%)">
            <input
              type="number"
              className="input"
              value={form.ejectionFraction}
              onChange={(e) => update("ejectionFraction", Number(e.target.value))}
            />
          </Field>
          <Field label="Serum Creatinine (mg/dL)">
            <input
              type="number"
              step="0.1"
              className="input"
              value={form.serumCreatinine}
              onChange={(e) => update("serumCreatinine", Number(e.target.value))}
            />
          </Field>
          <Field label="Serum Sodium (mEq/L)">
            <input
              type="number"
              className="input"
              value={form.serumSodium}
              onChange={(e) => update("serumSodium", Number(e.target.value))}
            />
          </Field>
          <Field label="CPK Enzyme (mcg/L)">
            <input
              type="number"
              className="input"
              value={form.creatininePhosphokinase}
              onChange={(e) => update("creatininePhosphokinase", Number(e.target.value))}
            />
          </Field>
          <Field label="Platelets (kiloplatelets/mL)">
            <input
              type="number"
              className="input"
              value={form.platelets}
              onChange={(e) => update("platelets", Number(e.target.value))}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(
            [
              ["highBloodPressure", "Hypertension"],
              ["diabetes", "Diabetes"],
              ["anaemia", "Anaemia"],
              ["smoking", "Smoking"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form[key]}
                onChange={(e) => update(key, e.target.checked)}
              />
              {label}
            </label>
          ))}
        </div>

        <Field label="Current Medications">
          <textarea
            className="input"
            placeholder="e.g. ACE inhibitors, Beta blockers, Diuretics..."
            value={form.medicines}
            onChange={(e) => update("medicines", e.target.value)}
          />
        </Field>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-primary text-primary-foreground rounded-md py-2 font-medium disabled:opacity-50"
        >
          {loading ? "Predicting..." : "Predict Mortality Risk"}
        </button>

        {error && <p className="text-destructive text-sm">{error}</p>}
      </section>

      {result && (
        <section className="bg-card rounded-lg border border-border p-4 space-y-2">
          <h2 className="font-semibold">
            {result.riskLevel} Risk — {result.mortalityRisk.toFixed(1)}%
          </h2>
          <pre className="whitespace-pre-wrap text-sm text-muted-foreground">
            {result.recommendations}
          </pre>
        </section>
      )}
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm space-y-1">
      <span className="text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
