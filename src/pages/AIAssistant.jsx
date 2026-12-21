import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../component/Header";
import { chatWithAI } from "../services/allAPI";

const suggestedQuestions = [
  "Find parking near me",
  "Check available slots",
  "Which parking is cheapest?",
  "What are the parking timings?"
];

const initialMessage = {
  role: "assistant",
  content:
    "Hi! I'm the SpotSync Smart Parking Assistant. Ask me about available parking locations, slots, vehicle types, timings, or prices.",
  time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
};

const AIAssistant = () => {
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textOverride) => {
    const question = String(textOverride ?? input).trim();
    if (!question || loading) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setError("");
    setMessages((items) => [...items, { role: "user", content: question, time: nowTime }]);
    setInput("");
    setLoading(true);

    try {
      const response = await chatWithAI(question);
      setMessages((items) => [
        ...items,
        {
          role: "assistant",
          content: response.data.reply,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } catch (err) {
      const errMsg = err.response?.data?.message || "I could not answer that right now. Please try again.";
      setError(errMsg);
      setMessages((items) => [
        ...items,
        {
          role: "assistant",
          content: errMsg,
          isError: true,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setError("");
    setMessages([
      {
        ...initialMessage,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ]);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 md:py-10 flex flex-col">
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col flex-1 min-h-[600px] max-h-[78vh]">
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-5 py-4 md:px-6 md:py-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center text-2xl">
                🤖
              </div>
              <div>
                <h1 className="text-lg md:text-xl font-bold">
                  SpotSync AI Assistant
                </h1>
                <div className="flex items-center gap-2 text-xs text-blue-100 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 inline-block"></span>
                  <span>Connected to live parking data</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearChat}
                className="text-xs font-medium bg-white/15 hover:bg-white/25 px-3 py-2 rounded-xl transition"
              >
                Clear Chat
              </button>
              <Link
                to="/find-parking"
                className="hidden sm:inline-block text-xs font-semibold bg-white text-blue-700 hover:bg-blue-50 px-3 py-2 rounded-xl transition"
              >
                Browse Parkings
              </Link>
            </div>
          </div>

          {/* Suggested Quick Questions */}
          <div className="px-4 py-3 md:px-6 bg-slate-50 border-b border-slate-200 flex gap-2 overflow-x-auto">
            {suggestedQuestions.map((question) => (
              <button
                key={question}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(question)}
                className="whitespace-nowrap text-xs font-medium bg-white border border-slate-200 text-slate-700 hover:border-blue-400 hover:text-blue-600 px-3.5 py-2 rounded-full transition disabled:opacity-50"
              >
                {question}
              </button>
            ))}
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-4 py-5 md:px-6 space-y-4 bg-white">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-end gap-2.5 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm flex-shrink-0">
                    🤖
                  </div>
                )}

                <div
                  className={`max-w-[82%] md:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-6 whitespace-pre-wrap ${
                    message.role === "user"
                      ? "bg-blue-600 text-white rounded-br-sm"
                      : message.isError
                        ? "bg-red-50 text-red-700 border border-red-200 rounded-bl-sm"
                        : "bg-slate-100 text-slate-800 rounded-bl-sm"
                  }`}
                >
                  <p>{message.content}</p>
                  {message.time && (
                    <p
                      className={`text-[10px] mt-1.5 ${
                        message.role === "user" ? "text-blue-100 text-right" : "text-slate-400"
                      }`}
                    >
                      {message.time}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {/* Animated Typing Indicator */}
            {loading && (
              <div className="flex items-end gap-2.5 justify-start">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm flex-shrink-0">
                  🤖
                </div>
                <div className="bg-slate-100 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:150ms]"></span>
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:300ms]"></span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Error Notice */}
          {error && (
            <div className="px-4 py-2 md:px-6 bg-red-50 border-t border-red-100 text-xs text-red-600">
              {error}
            </div>
          )}

          {/* Input Box */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
            className="p-3 md:p-4 border-t border-slate-200 bg-slate-50 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about parking locations, slots, prices, or timings..."
              className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-sm font-semibold transition disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default AIAssistant;
