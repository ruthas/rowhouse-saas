import { useRef, useState } from "react";
import { Layers, GitBranch, Users, MoveHorizontal } from "lucide-react";

type Task = {
  id: string;
  title: string;
  tag: string;
  tagColor: string;
  lane: 0 | 1 | 2;
  row: number;
};

const LANES = ["Backlog", "In progress", "Shipped"];

const INITIAL_TASKS: Task[] = [
  { id: "RH-104", title: "Redraw onboarding illustrations", tag: "Design", tagColor: "#ff8a3d", lane: 0, row: 0 },
  { id: "RH-101", title: "Client feedback on homepage copy", tag: "Copy", tagColor: "#4c7a52", lane: 0, row: 1 },
  { id: "RH-098", title: "Build the invoice template", tag: "Ops", tagColor: "#3d5aff", lane: 1, row: 0 },
  { id: "RH-102", title: "Animate the loading state", tag: "Dev", tagColor: "#3d5aff", lane: 1, row: 1 },
  { id: "RH-095", title: "Q3 brand refresh deck", tag: "Design", tagColor: "#ff8a3d", lane: 2, row: 0 },
];

function laneOf(x: number, boardRect: DOMRect) {
  const rel = (x - boardRect.left) / boardRect.width;
  if (rel < 0.34) return 0;
  if (rel < 0.68) return 1;
  return 2;
}

function TaskCard({
  task,
  boardRef,
  onDrop,
}: {
  task: Task;
  boardRef: React.RefObject<HTMLDivElement>;
  onDrop: (id: string, lane: 0 | 1 | 2) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const offset = useRef({ x: 0, y: 0 });

  const laneLeft = task.lane === 0 ? "2%" : task.lane === 1 ? "35.5%" : "69%";
  const top = 46 + task.row * 108;

  function onPointerDown(e: React.PointerEvent) {
    const card = (e.target as HTMLElement).closest(".rh-taskcard") as HTMLElement;
    const rect = card.getBoundingClientRect();
    offset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragging || !boardRef.current) return;
    const boardRect = boardRef.current.getBoundingClientRect();
    setPos({
      x: e.clientX - boardRect.left - offset.current.x,
      y: e.clientY - boardRect.top - offset.current.y,
    });
  }
  function onPointerUp(e: React.PointerEvent) {
    if (!dragging || !boardRef.current) return;
    const boardRect = boardRef.current.getBoundingClientRect();
    const lane = laneOf(e.clientX, boardRect);
    setDragging(false);
    setPos(null);
    onDrop(task.id, lane as 0 | 1 | 2);
  }

  const style: React.CSSProperties = pos
    ? { left: pos.x, top: pos.y, zIndex: 10, transition: "none", boxShadow: "0 20px 40px -12px rgba(20,27,46,0.35)" }
    : { left: laneLeft, top, transition: "left 0.3s ease, top 0.3s ease" };

  return (
    <div
      className="rh-taskcard"
      style={style}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <span className="rh-taskcard-id rh-mono">{task.id}</span>
      <div className="rh-taskcard-title">{task.title}</div>
      <span className="rh-taskcard-tag rh-mono" style={{ background: task.tagColor }}>
        {task.tag}
      </span>
    </div>
  );
}

function Board() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const boardRef = useRef<HTMLDivElement>(null);

  function handleDrop(id: string, lane: 0 | 1 | 2) {
    setTasks((prev) => {
      const rowsInLane = prev.filter((t) => t.lane === lane && t.id !== id).length;
      return prev.map((t) => (t.id === id ? { ...t, lane, row: rowsInLane } : t));
    });
  }

  return (
    <div className="rh-board" ref={boardRef}>
      <div className="rh-lane l1">
        <div className="rh-lane-label rh-mono">{LANES[0]}</div>
      </div>
      <div className="rh-lane l2">
        <div className="rh-lane-label rh-mono">{LANES[1]}</div>
      </div>
      <div className="rh-lane l3">
        <div className="rh-lane-label rh-mono">{LANES[2]}</div>
      </div>
      {tasks.map((t) => (
        <TaskCard key={t.id} task={t} boardRef={boardRef} onDrop={handleDrop} />
      ))}
      <div className="rh-drag-hint">
        <MoveHorizontal size={13} /> drag a card between lanes
      </div>
    </div>
  );
}

const FEATURES = [
  {
    icon: <Layers size={19} />,
    color: "#3d5aff",
    title: "Boards that don't fight you",
    desc: "Drag a task from Backlog to Shipped in one motion — no modal, no extra click to confirm.",
  },
  {
    icon: <GitBranch size={19} />,
    color: "#ff8a3d",
    title: "Version history, plain English",
    desc: "\"Amara moved this to In progress, 2 hours ago.\" No diffs to decode.",
  },
  {
    icon: <Users size={19} />,
    color: "#4c7a52",
    title: "Built for teams of 3–12",
    desc: "No seat tiers, no admin console. Pricing and permissions stay out of your way.",
  },
];

export default function App() {
  return (
    <div>
      <nav className="rh-nav">
        <div className="rh-logo">
          <span className="rh-logo-mark" />
          Rowhouse
        </div>
        <a className="rh-nav-cta" href="#start">
          Start free
        </a>
      </nav>

      <header className="rh-hero">
        <div>
          <span className="rh-eyebrow rh-mono">FOR TEAMS OF 3–12</span>
          <h1 className="rh-h1">
            Project management for <span className="accent">small creative teams.</span>
          </h1>
          <p className="rh-sub">
            Rowhouse skips the admin console, the seat tiers, and the setup calls. Make a
            board, drag your first task, and you're working — not configuring.
          </p>
          <div className="rh-actions">
            <a className="rh-btn-primary" href="#start">
              Start free
            </a>
            <a className="rh-btn-secondary" href="#features">
              See how it works
            </a>
          </div>
          <div className="rh-note">No credit card. 5 boards free, forever.</div>
        </div>
        <Board />
      </header>

      <section className="rh-section" id="features">
        <div className="rh-section-eyebrow rh-mono">WHY TEAMS SWITCH</div>
        <h2 className="rh-section-title">Three things Rowhouse gets out of your way</h2>
        <div className="rh-features">
          {FEATURES.map((f) => (
            <div className="rh-feature" key={f.title}>
              <div className="rh-feature-icon" style={{ background: f.color }}>
                {f.icon}
              </div>
              <h3 className="rh-feature-title">{f.title}</h3>
              <p className="rh-feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="rh-footer" id="start">
        <div className="rh-footer-inner">
          <h2 className="rh-footer-title">Make your first board in under a minute.</h2>
          <div className="rh-footer-actions">
            <a className="rh-btn-primary" href="#">
              Start free
            </a>
            <a
              className="rh-btn-secondary"
              style={{ borderColor: "rgba(240,244,255,0.25)", color: "#f0f4ff" }}
              href="#"
            >
              Book a walkthrough
            </a>
          </div>
          <div className="rh-footer-bottom rh-mono">© 2026 Rowhouse — a fictional product, built for portfolio purposes</div>
        </div>
      </footer>
    </div>
  );
}
