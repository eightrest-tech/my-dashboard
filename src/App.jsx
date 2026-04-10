import { useState, useEffect } from "react";

const STORAGE_KEY = "command-center-data";

const defaultData = {
  todos: [
    { id: 1, text: "Set up Harvard email & portal", done: false, priority: "high" },
    { id: 2, text: "Research housing options in Cambridge", done: false, priority: "high" },
    { id: 3, text: "Review pre-matriculation coursework", done: false, priority: "medium" },
    { id: 4, text: "Update LinkedIn for MS/MBA", done: false, priority: "low" },
  ],
  goals: [
    { id: 1, label: "Web Dev Fundamentals", progress: 40 },
    { id: 2, label: "SE Asia Market Research", progress: 15 },
    { id: 3, label: "Fitness Consistency", progress: 70 },
  ],
};

const TARGET_DATE = new Date("2026-08-25T00:00:00");

function getCountdown() {
  const now = new Date();
  const diff = TARGET_DATE - now;
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0 };
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
  };
}

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

const priorityColor = {
  high: "#E8453C",
  medium: "#D4A017",
  low: "#5A8F6B",
};

export default function Dashboard() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : defaultData;
    } catch {
      return defaultData;
    }
  });
  const [countdown, setCountdown] = useState(getCountdown());
  const [newTodo, setNewTodo] = useState("");
  const [newPriority, setNewPriority] = useState("medium");
  const [time, setTime] = useState(new Date());
  const [activeTab, setActiveTab] = useState("tasks");

  useEffect(() => {
    const t = setInterval(() => {
      setCountdown(getCountdown());
      setTime(new Date());
    }, 30000);
    return () => clearInterval(t);
  }, []);

  const save = (d) => {
    setData(d);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch {}
  };

  const toggleTodo = (id) => {
    const todos = data.todos.map((t) =>
      t.id === id ? { ...t, done: !t.done } : t
    );
    save({ ...data, todos });
  };

  const addTodo = () => {
    if (!newTodo.trim()) return;
    const todos = [
      ...data.todos,
      { id: Date.now(), text: newTodo.trim(), done: false, priority: newPriority },
    ];
    save({ ...data, todos });
    setNewTodo("");
  };

  const deleteTodo = (id) => {
    save({ ...data, todos: data.todos.filter((t) => t.id !== id) });
  };

  const updateProgress = (id, delta) => {
    const goals = data.goals.map((g) =>
      g.id === id ? { ...g, progress: Math.max(0, Math.min(100, g.progress + delta)) } : g
    );
    save({ ...data, goals });
  };

  const pending = data.todos.filter((t) => !t.done).length;
  const completed = data.todos.filter((t) => t.done).length;

  return (
    <div style={styles.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@400;500;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input:focus, select:focus { outline: 2px solid #D4A017; outline-offset: -2px; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
      `}</style>

      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Command Center</h1>
          <p style={styles.subtitle}>
            {time.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <div style={styles.countdownWrap}>
          <span style={styles.countdownLabel}>HARVARD START</span>
          <div style={styles.countdownRow}>
            {[
              [countdown.days, "DAYS"],
              [countdown.hours, "HRS"],
              [countdown.minutes, "MIN"],
            ].map(([val, label], i) => (
              <div key={i} style={styles.countdownUnit}>
                <span style={styles.countdownNum}>{val}</span>
                <span style={styles.countdownSub}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div style={styles.statsBar}>
        <div style={styles.stat}>
          <span style={styles.statNum}>{pending}</span>
          <span style={styles.statLabel}>Pending</span>
        </div>
        <div style={{ ...styles.stat, borderLeft: "1px solid #2a2a2a", borderRight: "1px solid #2a2a2a" }}>
          <span style={{ ...styles.statNum, color: "#5A8F6B" }}>{completed}</span>
          <span style={styles.statLabel}>Done</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statNum}>
            {data.goals.length > 0
              ? Math.round(data.goals.reduce((s, g) => s + g.progress, 0) / data.goals.length)
              : 0}%
          </span>
          <span style={styles.statLabel}>Goal Avg</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        {["tasks", "goals", "schedule"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              ...styles.tab,
              borderBottom: activeTab === tab ? "2px solid #D4A017" : "2px solid transparent",
              color: activeTab === tab ? "#D4A017" : "#777",
            }}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={styles.content}>
        {activeTab === "tasks" && (
          <div>
            <div style={styles.addRow}>
              <input
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTodo()}
                placeholder="Add a task..."
                style={styles.input}
              />
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                style={styles.select}
              >
                <option value="high">High</option>
                <option value="medium">Med</option>
                <option value="low">Low</option>
              </select>
              <button onClick={addTodo} style={styles.addBtn}>+</button>
            </div>
            <div style={styles.todoList}>
              {data.todos
                .sort((a, b) => {
                  if (a.done !== b.done) return a.done ? 1 : -1;
                  const p = { high: 0, medium: 1, low: 2 };
                  return p[a.priority] - p[b.priority];
                })
                .map((todo) => (
                  <div
                    key={todo.id}
                    style={{
                      ...styles.todoItem,
                      opacity: todo.done ? 0.4 : 1,
                    }}
                  >
                    <div
                      onClick={() => toggleTodo(todo.id)}
                      style={{
                        ...styles.checkbox,
                        background: todo.done ? "#D4A017" : "transparent",
                        border: todo.done ? "none" : "2px solid #555",
                      }}
                    >
                      {todo.done && <span style={{ fontSize: 12, color: "#111" }}>✓</span>}
                    </div>
                    <div style={{ flex: 1 }}>
                      <span
                        style={{
                          ...styles.todoText,
                          textDecoration: todo.done ? "line-through" : "none",
                        }}
                      >
                        {todo.text}
                      </span>
                    </div>
                    <span
                      style={{
                        ...styles.priorityDot,
                        background: priorityColor[todo.priority],
                      }}
                    />
                    <button onClick={() => deleteTodo(todo.id)} style={styles.deleteBtn}>×</button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {activeTab === "goals" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {data.goals.map((goal) => (
              <div key={goal.id} style={styles.goalCard}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={styles.goalLabel}>{goal.label}</span>
                  <span style={{ color: "#D4A017", fontFamily: "'DM Serif Display', serif", fontSize: 18 }}>
                    {goal.progress}%
                  </span>
                </div>
                <div style={styles.progressTrack}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: `${goal.progress}%`,
                    }}
                  />
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button onClick={() => updateProgress(goal.id, -5)} style={styles.smallBtn}>−5</button>
                  <button onClick={() => updateProgress(goal.id, 5)} style={styles.smallBtn}>+5</button>
                  <button onClick={() => updateProgress(goal.id, 10)} style={styles.smallBtn}>+10</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "schedule" && (
          <div style={styles.scheduleWrap}>
            <div style={styles.scheduleGrid}>
              <div style={styles.scheduleCorner} />
              {WEEKDAYS.map((d) => (
                <div key={d} style={styles.scheduleDay}>{d}</div>
              ))}
              {HOURS.map((h) => (
                <>
                  <div key={`h-${h}`} style={styles.scheduleHour}>
                    {h > 12 ? h - 12 : h}{h >= 12 ? "PM" : "AM"}
                  </div>
                  {WEEKDAYS.map((d) => (
                    <div key={`${d}-${h}`} style={styles.scheduleCell} />
                  ))}
                </>
              ))}
            </div>
            <p style={{ color: "#555", fontSize: 13, marginTop: 12, fontStyle: "italic" }}>
              Phase 2: Add draggable schedule blocks
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  root: {
    fontFamily: "'DM Sans', sans-serif",
    background: "#111",
    color: "#E8E4DB",
    minHeight: "100vh",
    maxWidth: 520,
    margin: "0 auto",
    padding: "0 0 40px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: "28px 20px 20px",
    borderBottom: "1px solid #222",
  },
  title: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: 26,
    fontWeight: 400,
    color: "#E8E4DB",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: "#666",
    marginTop: 4,
  },
  countdownWrap: {
    textAlign: "right",
  },
  countdownLabel: {
    fontSize: 10,
    letterSpacing: 2,
    color: "#555",
    display: "block",
    marginBottom: 6,
  },
  countdownRow: {
    display: "flex",
    gap: 12,
  },
  countdownUnit: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  countdownNum: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: 22,
    color: "#D4A017",
  },
  countdownSub: {
    fontSize: 9,
    letterSpacing: 1,
    color: "#555",
  },
  statsBar: {
    display: "flex",
    borderBottom: "1px solid #1a1a1a",
  },
  stat: {
    flex: 1,
    textAlign: "center",
    padding: "16px 0",
  },
  statNum: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: 22,
    display: "block",
    color: "#E8E4DB",
  },
  statLabel: {
    fontSize: 10,
    letterSpacing: 1.5,
    color: "#555",
    textTransform: "uppercase",
  },
  tabs: {
    display: "flex",
    borderBottom: "1px solid #1a1a1a",
  },
  tab: {
    flex: 1,
    background: "none",
    border: "none",
    padding: "14px 0",
    cursor: "pointer",
    fontSize: 12,
    letterSpacing: 2,
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 700,
    transition: "color 0.2s",
  },
  content: {
    padding: "20px",
  },
  addRow: {
    display: "flex",
    gap: 8,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: 6,
    padding: "10px 12px",
    color: "#E8E4DB",
    fontSize: 14,
    fontFamily: "'DM Sans', sans-serif",
  },
  select: {
    background: "#1a1a1a",
    border: "1px solid #2a2a2a",
    borderRadius: 6,
    padding: "8px",
    color: "#E8E4DB",
    fontSize: 12,
    fontFamily: "'DM Sans', sans-serif",
  },
  addBtn: {
    background: "#D4A017",
    border: "none",
    borderRadius: 6,
    width: 40,
    color: "#111",
    fontSize: 20,
    fontWeight: 700,
    cursor: "pointer",
  },
  todoList: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  todoItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 14px",
    background: "#161616",
    borderRadius: 8,
    transition: "opacity 0.3s",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  },
  todoText: {
    fontSize: 14,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    flexShrink: 0,
  },
  deleteBtn: {
    background: "none",
    border: "none",
    color: "#444",
    fontSize: 18,
    cursor: "pointer",
    padding: "0 4px",
  },
  goalCard: {
    background: "#161616",
    borderRadius: 10,
    padding: 18,
  },
  goalLabel: {
    fontSize: 15,
    fontWeight: 500,
  },
  progressTrack: {
    height: 6,
    background: "#2a2a2a",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    background: "linear-gradient(90deg, #D4A017, #E8C547)",
    borderRadius: 3,
    transition: "width 0.4s ease",
  },
  smallBtn: {
    background: "#222",
    border: "none",
    borderRadius: 4,
    color: "#999",
    padding: "4px 10px",
    cursor: "pointer",
    fontSize: 12,
    fontFamily: "'DM Sans', sans-serif",
  },
  scheduleWrap: {
    overflowX: "auto",
  },
  scheduleGrid: {
    display: "grid",
    gridTemplateColumns: "50px repeat(7, 1fr)",
    gap: 1,
    minWidth: 500,
  },
  scheduleCorner: {
    background: "#111",
  },
  scheduleDay: {
    background: "#1a1a1a",
    padding: "8px 0",
    textAlign: "center",
    fontSize: 10,
    letterSpacing: 1.5,
    color: "#666",
    fontWeight: 700,
  },
  scheduleHour: {
    background: "#111",
    padding: "6px 4px",
    fontSize: 10,
    color: "#444",
    textAlign: "right",
    paddingRight: 8,
  },
  scheduleCell: {
    background: "#161616",
    minHeight: 28,
    borderRadius: 2,
    cursor: "pointer",
  },
};
      