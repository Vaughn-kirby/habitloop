import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import HabitTracker from "@/components/HabitTracker";

export default async function AppPage() {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const { data: habits } = await supabase
    .from("habits")
    .select("*")
    .order("created_at", { ascending: true });

  // Pull the last 60 days of logs in one go — enough to compute streaks
  // and render the 7-day strip without a query per habit.
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - 60);

  const { data: logs } = await supabase
    .from("habit_logs")
    .select("*")
    .gte("date", sinceDate.toISOString().slice(0, 10));

  return (
    <HabitTracker
      initialHabits={habits ?? []}
      initialLogs={logs ?? []}
      userEmail={user!.email ?? ""}
    />
  );
}
