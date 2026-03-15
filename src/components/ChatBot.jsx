import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User, Loader } from "lucide-react";

export default function ChatBot({ student, achievements, documents }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `Hi ${student?.name?.split(" ")[0]}! 👋 I'm your AI assistant. Ask me anything about your profile, achievements, or documents!`,
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const buildContext = () => {
    return `
You are a helpful assistant for a Student Achievement and Profile Management System.
Here is the student's data:

STUDENT PROFILE:
- Name: ${student?.name}
- Registration No: ${student?.regNo}
- Branch: ${student?.branch}
- Program: ${student?.program}
- Year: ${student?.year}
- Section: ${student?.section}
- CGPA: ${student?.cgpa || "Not set"}
- Admission Category: ${student?.admissionCategory}
- Email: ${student?.email}
- Phone: ${student?.phone || "Not set"}
- Blood Group: ${student?.blood || "Not set"}
- Address: ${student?.address || "Not set"}

ACHIEVEMENTS (${achievements?.length || 0} total):
${achievements?.map(a => `- ${a.title} (${a.type}) | ${a.year} ${a.semester} | Status: ${a.status} | Prize: ${a.prize || "None"}`).join("\n") || "No achievements"}

DOCUMENTS (${documents?.length || 0} total):
${documents?.map(d => `- ${d.type} | Status: ${d.status}`).join("\n") || "No documents"}

SUMMARY:
- Total achievements: ${achievements?.length || 0}
- Verified achievements: ${achievements?.filter(a => a.status === "Verified").length || 0}
- Pending achievements: ${achievements?.filter(a => a.status === "Pending").length || 0}
- Rejected achievements: ${achievements?.filter(a => a.status === "Rejected").length || 0}
- Total documents: ${documents?.length || 0}
- Verified documents: ${documents?.filter(d => d.status === "Verified").length || 0}
- Pending documents: ${documents?.filter(d => d.status === "Pending").length || 0}

Answer the student's questions based on this data. Be friendly, helpful and concise.
If asked for tips or suggestions, give practical advice.
Keep responses short and clear — max 3-4 sentences.
    `;
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama3-8b-8192",
          messages: [
            { role: "system", content: buildContext() },
            ...messages,
            userMessage,
          ],
          max_tokens: 300,
          temperature: 0.7,
        }),
      });

      const data = await response.json();
      const aiReply = data.choices?.[0]?.message?.content || "Sorry, I couldn't process that. Please try again!";

      setMessages(prev => [...prev, { role: "assistant", content: aiReply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, something went wrong. Please try again!" }]);
    }

    setLoading(false);
  };

  const suggestions = [
    "Summarize my profile",
    "Which documents are pending?",
    "How many verified achievements?",
    "Give me profile tips",
  ];

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setOpen(!open)}
        style={{ position: "fixed", bottom: 24, right: 24, width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 20px rgba(59,130,246,0.5)", zIndex: 1000, transition: "transform 0.2s" }}
        onMouseEnter={e => e.currentTarget.style.transform = "scale(1.1)"}
        onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
        {open ? <X size={24} color="white" /> : <MessageCircle size={24} color="white" />}
      </button>

      {/* Chat Window */}
      {open && (
        <div style={{ position: "fixed", bottom: 90, right: 24, width: 360, height: 500, background: "#0f172a", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 20, display: "flex", flexDirection: "column", zIndex: 1000, boxShadow: "0 20px 60px rgba(0,0,0,0.5)", overflow: "hidden", fontFamily: "'Segoe UI', sans-serif" }}>

          {/* Header */}
          <div style={{ background: "linear-gradient(135deg, #1e3a5f, #0f172a)", padding: "16px 20px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ background: "rgba(59,130,246,0.2)", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bot size={20} color="#60a5fa" />
            </div>
            <div>
              <div style={{ color: "white", fontWeight: 700, fontSize: 14 }}>EduProfile AI</div>
              <div style={{ color: "#6ee7b7", fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
                Online — Powered by Groq
              </div>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", flexDirection: msg.role === "user" ? "row-reverse" : "row" }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: msg.role === "user" ? "linear-gradient(135deg, #3b82f6, #1d4ed8)" : "rgba(59,130,246,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {msg.role === "user" ? <User size={14} color="white" /> : <Bot size={14} color="#60a5fa" />}
                </div>
                <div style={{ background: msg.role === "user" ? "linear-gradient(135deg, #3b82f6, #1d4ed8)" : "rgba(255,255,255,0.06)", borderRadius: msg.role === "user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px", padding: "10px 14px", maxWidth: "78%", color: "white", fontSize: 13, lineHeight: 1.6 }}>
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Loading */}
            {loading && (
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(59,130,246,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Bot size={14} color="#60a5fa" />
                </div>
                <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: "4px 16px 16px 16px", padding: "10px 14px", color: "#94a3b8", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                  <Loader size={12} style={{ animation: "spin 1s linear infinite" }} /> Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length === 1 && (
            <div style={{ padding: "0 16px 12px", display: "flex", gap: 6, flexWrap: "wrap" }}>
              {suggestions.map((s, i) => (
                <button key={i} onClick={() => setInput(s)} style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 20, padding: "4px 12px", color: "#93c5fd", fontSize: 11, cursor: "pointer", fontFamily: "'Segoe UI', sans-serif" }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", gap: 8 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage()}
              placeholder="Ask me anything..."
              style={{ flex: 1, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "10px 14px", color: "white", fontSize: 13, outline: "none", fontFamily: "'Segoe UI', sans-serif" }}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              style={{ background: loading || !input.trim() ? "#334155" : "linear-gradient(135deg, #3b82f6, #1d4ed8)", border: "none", borderRadius: 10, padding: "10px 14px", cursor: loading || !input.trim() ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Send size={16} color="white" />
            </button>
          </div>

        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
}