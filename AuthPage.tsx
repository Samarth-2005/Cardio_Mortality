import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const sendLoginLink = async () => {
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (!error) setSent(true);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="bg-card border border-border rounded-lg p-8 w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold text-primary text-center">CardioPredict AI</h1>
        <p className="text-sm text-muted-foreground text-center">
          Sign in to access your health data
        </p>
        <input
          type="email"
          placeholder="Enter your email"
          className="input w-full"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button
          onClick={sendLoginLink}
          className="w-full bg-primary text-primary-foreground rounded-md py-2 font-medium"
        >
          Send Login Link
        </button>
        {sent && (
          <p className="text-success text-sm text-center">Check your email for a magic link.</p>
        )}
      </div>
    </main>
  );
}
