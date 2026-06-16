"use client";

import { useState, useMemo } from "react";
import { createClient } from "@/lib/supabase-client";
import { useRouter } from "next/navigation";

type Habit = {
  id: string;
  title: string;
  created_at: string;
};

type Log = {
  id: string;
  habit_id: string;
  date: string; // YYYY-MM-DD
};

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function dateNDaysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

/** Last 7 calendar days, oldest first, as YYYY-MM-DD strings. */
function last7Days() {
  return Array.from({ length: 7 }, (_, i) => dateNDaysAgo(6 - i));
}

/** Current streak: consecutive completed days counting back from today.
 *  Today is allowed to be "not yet done" without breaking the streak. */
function computeStreak(loggedDates: Set<string>): number {
  let streak = 0;
  let cursor = new Date();

  // If today isn't logged yet, start counting from yesterday instead.
  if (!loggedDates.has(todayStr())) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (loggedDates.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function HabitTracker({
  initialHabits,
  initialLogs,
  userEmail,
}: {
  initialHabits: Habit[];
  initialLogs: Log[];
  userEmail: string;
}) {
  const [habits, setHabits] = useState<Habit[]>(initialHabits);
  const [logs, setLogs] = useState<Log[]>(initialLogs);
  const [newTitle, setNewTitle] = useState("");
  const [animatingKey, setAnimatingKey] = useState<string | null>(null);

  const supabase = createClient();
  const router = useRouter();
  const today = todayStr();
  const week = last7Days();

  // Map habit_id -> set of logged dates, for O(1) lookups while rendering.
  const logsByHabit = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const log of logs) {
      if (!map.has(log.habit_id)) map.set(log.habit_id, new Set());
      map.get(log.habit_id)!.add(log.date);
    }
    return map;
  }, [logs]);

  async function addHabit(e: React.FormEvent) {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    setNewTitle("");

    const tempId = `temp-${Date.now()}`;
    setHabits((prev) => [
      ...prev,
      { id: tempId, title, created_at: new Date().toISOString() },
    ]);

    const { data, error } = await supabase
      .from("habits")
      .insert({ title })
      .select()
      .single();

    if (error) {
      setHabits((prev) => prev.filter((h) => h.id !== tempId));
      return;
    }
    setHabits((prev) => prev.map((h) => (h.id === tempId ? data : h)));
  }

  async function toggleToday(habit: Habit) {
    const habitLogs = logsByHabit.get(habit.id) ?? new Set<string>();
    const isDoneToday = habitLogs.has(today);

    if (isDoneToday) {
      setLogs((prev) =>
        prev.filter((l) => !(l.habit_id === habit.id && l.date === today))
      );
      await supabase
        .from("habit_logs")
        .delete()
        .eq("habit_id", habit.id)
        .eq("date", today);
    } else {
      setAnimatingKey(`${habit.id}-${today}`);
      setTimeout(() => setAnimatingKey(null), 350);

      const tempId = `temp-${Date.now()}`;
      setLogs((prev) => [...prev, { id: tempId, habit_id: habit.id, date: today }]);

      const { data, error } = await supabase
        .from("habit_logs")
        .insert({ habit_id: habit.id, date: today })
        .select()
        .single();

      if (error) {
        setLogs((prev) => prev.filter((l) => l.id !== tempId));
        return;
      }
      setLogs((prev) => prev.map((l) => (l.id === tempId ? data : l)));
    }
  }

  async function deleteHabit(id: string) {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setLogs((prev) => prev.filter((l) => l.habit_id !== id));
    await supabase.from("habits").delete().eq("id", id);
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-bone px-6 py-10 md:px-0">
      <div className="mx-auto max-w-xl">
        <header className="mb-10 flex items-center justify-between">
          <span className="font-display text-xl font-medium text-charcoal">
            habit<span className="text-ember">loop</span>
          </span>
          <div className="flex items-center gap-4 text-sm text-slate">
            <span className="hidden sm:inline">{userEmail}</span>
            <button onClick={signOut} className="underline hover:text-charcoal">
              Sign out
            </button>
          </div>
        </header>

        <form onSubmit={addHabit} className="mb-8 flex gap-2">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="What habit are you building?"
            className="flex-1 rounded-lg border border-hairline bg-white px-4 py-3 text-charcoal placeholder:text-slate/50 focus:border-charcoal/40"
          />
          <button
            type="submit"
            className="rounded-lg bg-charcoal px-5 py-3 font-medium text-bone transition hover:bg-charcoal/85"
          >
            Add
          </button>
        </form>

        {habits.length === 0 && (
          <p className="py-12 text-center text-sm text-slate/60">
            No habits yet. Add the first one you want to build above.
          </p>
        )}

        <div className="space-y-3">
          {habits.map((habit) => {
            const habitLogs = logsByHabit.get(habit.id) ?? new Set<string>();
            const streak = computeStreak(habitLogs);
            const doneToday = habitLogs.has(today);

            return (
              <HabitRow
                key={habit.id}
                habit={habit}
                week={week}
                habitLogs={habitLogs}
                streak={streak}
                doneToday={doneToday}
                animating={animatingKey === `${habit.id}-${today}`}
                onToggleToday={() => toggleToday(habit)}
                onDelete={() => deleteHabit(habit.id)}
              />
            );
          })}
        </div>
      </div>
    </main>
  );
}

function HabitRow({
  habit,
  week,
  habitLogs,
  streak,
  doneToday,
  animating,
  onToggleToday,
  onDelete,
}: {
  habit: Habit;
  week: string[];
  habitLogs: Set<string>;
  streak: number;
  doneToday: boolean;
  animating: boolean;
  onToggleToday: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group rounded-xl border border-hairline bg-white px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <p className="text-sm font-medium text-charcoal">{habit.title}</p>
          {streak > 0 && (
            <p className="mt-1 flex items-center gap-1 text-xs text-ember">
              <span aria-hidden className={streak >= 3 ? "streak-flame" : ""}>
                🔥
              </span>
              {streak} day{streak === 1 ? "" : "s"}
            </p>
          )}
        </div>

        <div className="flex gap-1.5">
          {week.map((date) => {
            const filled = habitLogs.has(date);
            const isToday = date === week[week.length - 1];
            return (
              <span
                key={date}
                className={`h-3.5 w-3.5 rounded-[3px] ${
                  filled ? "bg-ember" : "bg-hairline"
                } ${
                  isToday && filled && animating ? "square-filling" : ""
                } ${isToday ? "ring-1 ring-charcoal/20 ring-offset-1" : ""}`}
              />
            );
          })}
        </div>

        <button
          onClick={onToggleToday}
          aria-pressed={doneToday}
          aria-label={doneToday ? "Mark today as not done" : "Mark today as done"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
            doneToday
              ? "border-pine bg-pinebg"
              : "border-slate/30 hover:border-charcoal"
          }`}
        >
          {doneToday && (
            <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
              <path
                d="M1 5.5L5 9.5L13 1"
                stroke="#2F6F4F"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>

        <button
          onClick={onDelete}
          aria-label="Delete habit"
          className="text-slate/40 opacity-0 transition group-hover:opacity-100 hover:text-ember"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M1 1L13 13M1 13L13 1"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
