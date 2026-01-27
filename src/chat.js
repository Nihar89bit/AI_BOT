import { useState, useEffect, useRef } from "react";
import axios from "axios";

function Chat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [typing, setTyping] = useState(false);
  const [dark, setDark] = useState(true);

  const chatEndRef = useRef(null);

  // Load history only for sidebar
  useEffect(() => {
    axios
      .get("http://localhost:5000/chat_history")
      .then((res) => setHistory(res.data))
      .catch(() => {});
  }, []);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    setMessages((prev) => [...prev, { sender: "user", text: message }]);
    setMessage("");
    setTyping(true);

    try {
      const res = await axios.post("http://localhost:5000/api/ai/chat", {
        message,
      });

      const reply = res.data?.reply || "AI failed to respond";

      setTimeout(() => {
        setTyping(false);
        setMessages((prev) => [...prev, { sender: "bot", text: reply }]);
      }, 1200);

      await axios.post("http://localhost:5000/save_chat", {
        user_message: message,
        bot_response: reply,
      });

      const h = await axios.get("http://localhost:5000/chat_history");
      setHistory(h.data);
    } catch {
      setTyping(false);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "❌ Server error" },
      ]);
    }
  };

  return (
    <div style={{ ...styles.container, background: dark ? gradients.dark : gradients.light }}>
      
      {/* SIDEBAR */}
      <div style={styles.sidebar}>
        <h2>💬 History</h2>

        {history.map((h, i) => (
          <div
            key={i}
            style={styles.historyItem}
            onClick={() =>
              setMessages([
                { sender: "user", text: h.user_message },
                { sender: "bot", text: h.bot_response },
              ])
            }
          >
            {h.user_message.slice(0, 22)}...
          </div>
        ))}
      </div>

      {/* CHAT */}
      <div style={styles.chatArea}>
        <div style={styles.header}>
          <h1>🤖 AI</h1>
          <button onClick={() => setDark(!dark)} style={styles.toggle}>
            {dark ? "🌙" : "☀️"}
          </button>
        </div>

        <div style={styles.chatBox}>
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                ...styles.bubble,
                alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                background:
                  msg.sender === "user"
                    ? gradients.user
                    : gradients.bot,
                color: msg.sender === "user" ? "#fff" : "#000",
              }}
            >
              {msg.text}
            </div>
          ))}

          {typing && <div style={styles.typing}>AI is typing<span>.</span><span>.</span><span>.</span></div>}
          <div ref={chatEndRef} />
        </div>

        <div style={styles.inputArea}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask something cool..."
            style={styles.input}
          />
          <button onClick={sendMessage} style={styles.send}>
            🚀
          </button>
        </div>
      </div>
    </div>
  );
}

export default Chat;

const gradients = {
  dark: "linear-gradient(120deg,#0f2027,#203a43,#2c5364)",
  light: "linear-gradient(120deg,#89f7fe,#66a6ff)",
  user: "linear-gradient(135deg,#667eea,#764ba2)",
  bot: "rgba(255,255,255,0.8)",
};

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    fontFamily: "Segoe UI",
  },

  sidebar: {
    width: "260px",
    padding: "15px",
    background: "rgba(0,0,0,0.4)",
    backdropFilter: "blur(12px)",
    color: "#fff",
    overflowY: "auto",
  },

  historyItem: {
    background: "rgba(255,255,255,0.15)",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "10px",
    cursor: "pointer",
  },

  chatArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    padding: "20px",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    color: "#fff",
  },

  toggle: {
    border: "none",
    background: "rgba(255,255,255,0.3)",
    padding: "8px 12px",
    borderRadius: "10px",
    cursor: "pointer",
  },

  chatBox: {
    flex: 1,
    marginTop: "15px",
    padding: "15px",
    background: "rgba(255,255,255,0.25)",
    backdropFilter: "blur(15px)",
    borderRadius: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    overflowY: "auto",
  },

  bubble: {
    maxWidth: "70%",
    padding: "12px",
    borderRadius: "15px",
    fontSize: "14px",
  },

  typing: {
    fontStyle: "italic",
    color: "#333",
  },

  inputArea: {
    display: "flex",
    marginTop: "10px",
  },

  input: {
    flex: 1,
    padding: "12px",
    borderRadius: "20px",
    border: "none",
    outline: "none",
  },

  send: {
    marginLeft: "10px",
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    border: "none",
    background: "#000",
    color: "#fff",
    cursor: "pointer",
  },
};

