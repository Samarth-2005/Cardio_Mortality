import { useState } from "react";

const MODES = [
  { id: "video", label: "Video Call", desc: "Face-to-face consultation via secure video" },
  { id: "phone", label: "Phone Call", desc: "Direct phone consultation" },
  { id: "message", label: "Message", desc: "Text-based consultation and follow-up" },
];

export default function DoctorConsultationPage() {
  const [mode, setMode] = useState("video");

  return (
    <main className="min-h-screen bg-background text-foreground p-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-xl font-semibold text-primary">Doctor Consultation</h1>
      <p className="text-sm text-muted-foreground">
        Book an appointment with our cardiology specialists.
      </p>

      <div className="grid grid-cols-3 gap-3">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`border rounded-lg p-4 text-center text-sm ${
              mode === m.id ? "border-primary" : "border-border"
            }`}
          >
            <div className="font-medium">{m.label}</div>
            <div className="text-muted-foreground text-xs mt-1">{m.desc}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <input className="input" placeholder="Full Name" />
        <input className="input" placeholder="your.email@example.com" />
        <input className="input col-span-2" placeholder="Phone Number" />
        <textarea
          className="input col-span-2"
          placeholder="Symptoms / Reason for Consultation"
        />
      </div>

      <button className="w-full bg-primary text-primary-foreground rounded-md py-2 font-medium">
        Book Consultation
      </button>
    </main>
  );
}
