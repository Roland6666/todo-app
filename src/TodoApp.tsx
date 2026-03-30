import { useState, useRef, useEffect } from "react";

export type FilterMode = "all" | "complete" | "incomplete";

interface Todo {
  id: number;
  title: string;
  complete: boolean;
}

const STORAGE_KEY = "todo-app-todos";

function loadTodos(): Todo[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

type CelebrationState =
  | { kind: "none" }
  | { kind: "celebrating"; todoId: number }
  | { kind: "rewinding" };

interface ConfettiPiece {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  rotation: number;
  drift: number;
}

const CONFETTI_COUNT = 60;
const COLORS = [
  "#ff6ec7", "#a855f7", "#6366f1", "#22d3ee",
  "#4ade80", "#facc15", "#fb923c", "#ef4444",
];

function generatePieces(): ConfettiPiece[] {
  return Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 1.5,
    duration: 1.5 + Math.random() * 2,
    size: 6 + Math.random() * 8,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    rotation: Math.random() * 360,
    drift: -50 + Math.random() * 100,
  }));
}

export function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>(loadTodos);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [celebration, setCelebration] = useState<CelebrationState>({ kind: "none" });
  const confettiPieces = useRef<ConfettiPiece[]>([]);
  const nextId = useRef(
    todos.length > 0 ? Math.max(...todos.map((t) => t.id)) + 1 : 1
  );
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const clearToastTimer = () => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  };

  const addTodo = () => {
    const title = inputValue.trim();
    if (!title) return;
    setTodos((prev) => [
      ...prev,
      { id: nextId.current++, title, complete: false },
    ]);
    setInputValue("");
  };

  const toggleTodo = (id: number) => {
    const todo = todos.find((t) => t.id === id);
    const willComplete = todo ? !todo.complete : false;

    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, complete: !t.complete } : t))
    );

    if (willComplete) {
      clearToastTimer();
      confettiPieces.current = generatePieces();
      setCelebration({ kind: "celebrating", todoId: id });
      toastTimerRef.current = setTimeout(() => {
        setCelebration((prev) =>
          prev.kind === "celebrating" ? { kind: "none" } : prev
        );
      }, 5000);
    } else {
      clearToastTimer();
      setCelebration({ kind: "none" });
    }
  };

  const undoComplete = () => {
    if (celebration.kind !== "celebrating") return;
    const { todoId } = celebration;
    setTodos((prev) =>
      prev.map((t) => (t.id === todoId ? { ...t, complete: false } : t))
    );
    clearToastTimer();
    setCelebration({ kind: "rewinding" });
  };

  const dismissToast = () => {
    clearToastTimer();
    setCelebration((prev) =>
      prev.kind === "celebrating" ? { kind: "none" } : prev
    );
  };

  useEffect(() => {
    if (celebration.kind !== "rewinding") return;
    const timer = setTimeout(() => setCelebration({ kind: "none" }), 3000);
    return () => clearTimeout(timer);
  }, [celebration.kind]);

  useEffect(() => {
    return () => clearToastTimer();
  }, []);

  const requestDelete = (id: number) => {
    setDeletingId(id);
  };

  const confirmDelete = () => {
    if (deletingId === null) return;
    setTodos((prev) => prev.filter((t) => t.id !== deletingId));
    setDeletingId(null);
  };

  const cancelDelete = () => {
    setDeletingId(null);
  };

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditText(todo.title);
  };

  const commitEdit = () => {
    if (editingId === null) return;
    const newTitle = editText.trim();
    if (newTitle) {
      setTodos((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, title: newTitle } : t))
      );
    }
    setEditingId(null);
    setEditText("");
  };

  const incompleteTodos = todos.filter((t) => !t.complete);
  const completedTodos = todos.filter((t) => t.complete);

  const showMainList = filter === "all" || filter === "incomplete";
  const showCompletedList = filter === "all" || filter === "complete";

  const renderTodoItem = (todo: Todo) => (
    <li
      key={todo.id}
      data-testid="todo-item"
      className="psyche-item flex items-center gap-3 px-4 py-3.5"
    >
      <input
        type="checkbox"
        checked={todo.complete}
        onChange={() => toggleTodo(todo.id)}
        aria-label={`Mark "${todo.title}" as ${todo.complete ? "incomplete" : "complete"}`}
        className="psyche-checkbox h-5 w-5 shrink-0 cursor-pointer"
      />

      {editingId === todo.id ? (
        <input
          type="text"
          aria-label="Edit todo"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={(e) => e.key === "Enter" && commitEdit()}
          autoFocus
          className="psyche-input flex-1 rounded-md px-2 py-1 text-base"
        />
      ) : (
        <span
          className={`flex-1 cursor-default break-words text-base ${
            todo.complete
              ? "text-purple-400/50 line-through"
              : "text-purple-100"
          }`}
          onDoubleClick={() => startEditing(todo)}
        >
          {todo.title}
        </span>
      )}

      <button
        onClick={() => requestDelete(todo.id)}
        aria-label={`Delete "${todo.title}"`}
        className="psyche-delete shrink-0 border-none bg-transparent px-1 text-xl leading-none text-purple-400/40 transition-all"
      >
        ×
      </button>
    </li>
  );

  const filterOptions: { label: string; value: FilterMode }[] = [
    { label: "All", value: "all" },
    { label: "Active", value: "incomplete" },
    { label: "Completed", value: "complete" },
  ];

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="psyche-title mb-8 text-center text-5xl font-bold tracking-wider">
        TODOS
      </h1>

      <div className="mb-6 flex gap-3">
        <input
          type="text"
          placeholder="What needs to be done?"
          aria-label="New todo"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTodo()}
          className="psyche-input flex-1 rounded-xl px-5 py-3.5 text-base"
        />
        <button
          onClick={addTodo}
          className="psyche-btn rounded-xl px-7 py-3.5 text-base font-bold text-white"
        >
          Add
        </button>
      </div>

      {showMainList && (
        <ul
          className="psyche-card overflow-hidden rounded-2xl"
          role="list"
          data-testid="main-list"
        >
          {incompleteTodos.map((todo) => renderTodoItem(todo))}
        </ul>
      )}

      {showCompletedList && completedTodos.length > 0 && (
        <>
          <h2 className="mb-3 mt-10 text-sm font-bold uppercase tracking-[0.2em] text-purple-400/60">
            Completed
          </h2>
          <ul
            className="psyche-card overflow-hidden rounded-2xl opacity-80"
            role="list"
            data-testid="completed-list"
          >
            {completedTodos.map((todo) => renderTodoItem(todo))}
          </ul>
        </>
      )}

      {deletingId !== null && (
        <div
          className="psyche-dialog-overlay fixed inset-0 z-10 flex items-center justify-center"
          role="dialog"
          aria-label="Confirm deletion"
        >
          <div className="psyche-dialog w-[90%] max-w-sm rounded-2xl p-8 text-center">
            <p className="mb-6 text-base text-purple-200">
              Are you sure you want to delete this todo?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={confirmDelete}
                className="psyche-confirm-btn rounded-lg px-6 py-2.5 text-sm font-bold text-white"
              >
                Confirm
              </button>
              <button
                onClick={cancelDelete}
                className="psyche-cancel-btn rounded-lg px-6 py-2.5 text-sm font-semibold text-purple-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {todos.length > 0 && (
        <div
          className="mt-4 flex items-center gap-2 py-2"
          role="group"
          aria-label="Filter todos"
        >
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              className={`psyche-filter rounded-lg border px-3.5 py-1.5 text-sm font-semibold ${
                filter === opt.value
                  ? "psyche-filter-active border-pink-400"
                  : "border-purple-500/20 text-purple-400/60"
              }`}
              onClick={() => setFilter(opt.value)}
            >
              {opt.label}
            </button>
          ))}
          <span className="ml-auto text-sm text-purple-400/50">
            {incompleteTodos.length} item
            {incompleteTodos.length === 1 ? "" : "s"} left
          </span>
        </div>
      )}

      {celebration.kind === "celebrating" && (
        <ConfettiEffect pieces={confettiPieces.current} reverse={false} />
      )}
      {celebration.kind === "rewinding" && (
        <ConfettiEffect pieces={confettiPieces.current} reverse={true} />
      )}

      {celebration.kind === "celebrating" && (
        <div
          className="psyche-toast fixed bottom-6 left-1/2 z-50 -translate-x-1/2"
          data-testid="undo-toast"
        >
          <div className="flex items-center gap-4 rounded-xl px-6 py-3 psyche-dialog shadow-lg">
            <span className="text-purple-100" data-testid="undo-toast-message">
              Task completed!
            </span>
            <button
              onClick={undoComplete}
              className="psyche-btn rounded-lg px-4 py-1.5 text-sm font-bold text-white"
            >
              Undo
            </button>
            <button
              onClick={dismissToast}
              className="text-purple-400/50 text-lg leading-none hover:text-purple-200 transition-colors"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ConfettiEffect({ pieces, reverse }: { pieces: ConfettiPiece[]; reverse: boolean }) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      data-testid={reverse ? "reverse-confetti" : "confetti"}
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className={`absolute top-0 ${reverse ? "confetti-piece-reverse" : "confetti-piece"}`}
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size * 0.6}px`,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            "--drift": `${p.drift}px`,
            "--rotation": `${p.rotation}deg`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
