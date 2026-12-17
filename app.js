const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const chat = document.getElementById("chat");
const welcome = document.getElementById("welcome");
const clearButton = document.getElementById("clearButton");

let messages = [];
let busy = false;

function addMessage(role, content, extraClass = "") {
  const row = document.createElement("div");
  row.className = `message ${role} ${extraClass}`.trim();

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "Y" : "C";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = content;

  row.append(avatar, bubble);
  chat.appendChild(row);
  row.scrollIntoView({ behavior: "smooth", block: "end" });
  return row;
}

function setBusy(value) {
  busy = value;
  sendButton.disabled = value;
  sendButton.innerHTML = value ? "…" : "<span>↑</span>";
}

async function sendMessage(text) {
  const content = text.trim();
  if (!content || busy) return;

  welcome.hidden = true;
  messages.push({ role: "user", content });
  addMessage("user", content);
  input.value = "";
  input.style.height = "auto";

  const typing = addMessage("assistant", "CART3R AI is thinking…", "typing");
  setBusy(true);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages })
    });
    const data = await response.json();
    typing.remove();

    if (!response.ok) {
      addMessage("assistant", data.error || "Something went wrong.", "error");
      messages.pop();
      return;
    }

    messages.push({ role: "assistant", content: data.answer });
    addMessage("assistant", data.answer);
  } catch (_error) {
    typing.remove();
    addMessage("assistant", "Could not connect to the app server. Check your connection and try again.", "error");
    messages.pop();
  } finally {
    setBusy(false);
    input.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt || ""));
});

clearButton.addEventListener("click", () => {
  if (busy) return;
  messages = [];
  chat.replaceChildren();
  welcome.hidden = false;
  input.focus();
});
