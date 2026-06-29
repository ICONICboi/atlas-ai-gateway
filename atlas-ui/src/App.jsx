import { useState } from "react";
import {
  Bot,
  Code2,
  FileText,
  Image,
  Video,
  Send,
  Shield,
  UserPlus,
  Info,
} from "lucide-react";
import "./App.css";

const API_URL = "http://127.0.0.1:9000";

const modes = [
  { id: "chat", label: "Chat", icon: Bot },
  { id: "code", label: "Code", icon: Code2 },
  { id: "document", label: "Document", icon: FileText },
  { id: "image", label: "Image", icon: Image },
  { id: "video", label: "Video", icon: Video },
  { id: "about", label: "About", icon: Info },
];

export default function App() {
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [newUser, setNewUser] = useState({ username: "", password: "", role: "user" });
  const [mode, setMode] = useState("about");
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [pdf, setPdf] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const headers = { token: `Bearer ${token}` };

  async function loadChatHistory(accessToken = token) {
  if (!accessToken) return;

  const res = await fetch(`${API_URL}/chat/history`, {
    method: "GET",
    headers: { token: `Bearer ${accessToken}` },
  });

  const data = await res.json();

  if (!res.ok) {
    console.error(data.detail || "Failed to load chat history");
    return;
  }

  setHistory(
    data.history.map((item) => ({
      mode: item.mode,
      user: item.user_message,
      assistant: item.answer,
    }))
  );
}

  async function login() {
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginForm),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.detail || "Login failed");
      return;
    }

    setToken(data.access_token);
    setUser({ username: loginForm.username, role: data.role });
    setMode("about");
    setWorkspaceOpen(false);
    loadChatHistory(data.access_token);
  }

  async function createUser() {
    const res = await fetch(`${API_URL}/admin/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(newUser),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.detail || "User creation failed");
      return;
    }

    alert("User created");
    setNewUser({ username: "", password: "", role: "user" });
  }

  async function sendMessage() {
    if (!message.trim()) return;

    setLoading(true);

    try {
      let res;

      if (mode === "document" && pdf) {
        const formData = new FormData();
        formData.append("prompt", message);
        formData.append("file", pdf);

        res = await fetch(`${API_URL}/analyze/document`, {
          method: "POST",
          headers,
          body: formData,
        });
      } else {
        res = await fetch(`${API_URL}/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...headers },
          body: JSON.stringify({ message, mode }),
        });
      }

      const data = await res.json();

      if (!res.ok) {
        alert(data.detail || "Request failed");
        return;
      }

      setHistory((prev) => [
        ...prev,
        {
          mode,
          user: message,
          assistant: data.answer,
        },
      ]);

      setMessage("");
      setPdf(null);
    } finally {
      setLoading(false);
    }
  }

  if (!user) {
    return (
      <main className="login-page">
        <section className="login-panel">
          <div className="brand">
            <div className="logo">
              <img src="/bdl-logo.png" alt="BDL" />
            </div>
            <div>
              <h1>Atlas</h1>
            </div>
          </div>

          <input
            value={loginForm.username}
            onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
            placeholder="Username"
          />

          <input
            value={loginForm.password}
            onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
            placeholder="Password"
            type="password"
          />

          <button onClick={login}>Login</button>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand compact">
          <div className="logo">
            <img src="/bdl-logo.png" alt="BDL" />
          </div>
          <div>
            <h1>Atlas</h1>
            <p>{user.username} · {user.role}</p>
          </div>
        </div>

        {workspaceOpen && (
        <nav className="mode-list">
          {modes.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={mode === item.id ? "active" : ""}
                onClick={() => setMode(item.id)}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
        )}

        {workspaceOpen && user.role === "admin" && (
          <section className="admin-box">
            <h2><UserPlus size={16} /> Create User</h2>

            <input
              placeholder="Username"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
            />

            <input
              placeholder="Password"
              type="password"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            />

            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            >
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>

            <button onClick={createUser}>Create</button>
          </section>
        )}
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <h2>{modes.find((m) => m.id === mode)?.label} Mode</h2>
            <p><Shield size={14} /> Requests pass through Atlas safety rules</p>
          </div>
        </header>

        {mode === "about" ? (
          <section className="about-page">
            <div className="about-hero">
              <img src="/bdl-logo.png" alt="BDL" />
              <div>
                <h3>Atlas</h3>
                <p>
                  Atlas is a secure AI assistant workspace for controlled code
                  generation, document analysis, image generation, and video
                  generation.
                </p>
              </div>
            </div>

            <div className="about-grid">
              <article>
                <h4>Purpose</h4>
                <p>
                  Atlas provides an authenticated interface for working with AI
                  capabilities through a governed backend.
                </p>
              </article>
              <article>
                <h4>Security</h4>
                <p>
                  User access, admin controls, safety checks, and chat history
                  storage are handled server-side.
                </p>
              </article>
              <article>
                <h4>Storage</h4>
                <p>
                  User accounts, active sessions, and conversation history are
                  stored in MongoDB for persistence across restarts.
                </p>
              </article>
            </div>

            {!workspaceOpen && (
              <button
                className="enter-workspace"
                onClick={() => {
                  setWorkspaceOpen(true);
                  setMode("chat");
                }}
              >
                Enter Atlas Workspace
              </button>
            )}
          </section>
        ) : (
          <section className="chat-history">
            {history.map((item, index) => (
              <div key={index} className="chat-pair">
                <div className="bubble user">{item.user}</div>
                <div className="bubble assistant">
                  <span>{item.mode}</span>
                  <pre>{item.assistant}</pre>
                </div>
              </div>
            ))}
          </section>
        )}

        {mode !== "about" && (
        <footer className="composer">
          {mode === "document" && (
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setPdf(e.target.files[0])}
            />
          )}

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              mode === "document"
                ? "Ask what to do with the PDF..."
                : `Enter ${mode} prompt...`
            }
          />

          <button onClick={sendMessage} disabled={loading}>
            <Send size={18} />
            {loading ? "Running..." : "Send"}
          </button>
        </footer>
        )}
      </section>
    </main>
  );
}
