export default function NotificationsPage() {
  return (
    <main className="min-h-screen bg-background text-foreground p-6 max-w-2xl mx-auto space-y-4">
      <h1 className="text-xl font-semibold text-primary">Notifications</h1>
      <p className="text-sm text-muted-foreground">Stay updated with your health assessments.</p>
      <div className="bg-card border border-border rounded-lg p-10 text-center text-muted-foreground">
        No notifications yet.
      </div>
    </main>
  );
}
