import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface Submission {
  id: string;
  patient_name: string;
  age: number;
  sex: string;
  ejection_fraction: number;
  serum_creatinine: number;
  risk_level: string;
  mortality_risk: number;
  recommendations: string;
  created_at: string;
}

export default function HistoryPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    supabase
      .from("patient_submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => setSubmissions((data as Submission[]) ?? []));
  }, []);

  return (
    <main className="min-h-screen bg-background text-foreground p-6 max-w-3xl mx-auto space-y-4">
      <h1 className="text-xl font-semibold text-primary">Your Health History</h1>
      <p className="text-sm text-muted-foreground">View your past health assessments and predictions.</p>

      {submissions.length === 0 && (
        <p className="text-muted-foreground text-sm">No assessments yet.</p>
      )}

      {submissions.map((s) => (
        <div key={s.id} className="bg-card border-l-4 border-destructive rounded-lg p-4 space-y-1">
          <div className="flex justify-between">
            <span className="font-medium">{s.patient_name || "Patient"}</span>
            <span className="text-xs bg-destructive/20 text-destructive px-2 py-1 rounded-full">
              {s.risk_level} Risk ({s.mortality_risk.toFixed(1)}%)
            </span>
          </div>
          <div className="text-sm text-muted-foreground">
            Age: {s.age} · Sex: {s.sex} · EF: {s.ejection_fraction}% · Creatinine: {s.serum_creatinine}
          </div>
          <pre className="text-xs whitespace-pre-wrap text-muted-foreground mt-2">
            {s.recommendations}
          </pre>
        </div>
      ))}
    </main>
  );
}
