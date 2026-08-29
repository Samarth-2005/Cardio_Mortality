import { useState } from "react";

export default function ProfilePage() {
  const [emailNotifications, setEmailNotifications] = useState(true);

  return (
    <main className="min-h-screen bg-background text-foreground p-6 max-w-xl mx-auto space-y-4">
      <h1 className="text-xl font-semibold text-primary">Profile Settings</h1>
      <p className="text-sm text-muted-foreground">Manage your account information and preferences.</p>

      <label className="block text-sm space-y-1">
        <span className="text-muted-foreground">Email Address</span>
        <input className="input" disabled value="you@example.com" />
        <span className="text-xs text-muted-foreground">Email cannot be changed</span>
      </label>

      <label className="block text-sm space-y-1">
        <span className="text-muted-foreground">Full Name</span>
        <input className="input" placeholder="Enter your full name" />
      </label>

      <label className="flex items-center justify-between text-sm">
        <span>
          Email Notifications
          <div className="text-xs text-muted-foreground">
            Receive notifications about high-risk assessments
          </div>
        </span>
        <input
          type="checkbox"
          checked={emailNotifications}
          onChange={(e) => setEmailNotifications(e.target.checked)}
        />
      </label>

      <button className="w-full bg-primary text-primary-foreground rounded-md py-2 font-medium">
        Save Changes
      </button>
    </main>
  );
}
