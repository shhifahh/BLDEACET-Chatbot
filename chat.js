const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const box = document.getElementById("chat-box");
const clear = document.getElementById("clear-chat");

let messages = [];

function addMsg(text, who) {
    const row = document.createElement("div");
    row.className = "row " + (who === "bot" ? "bot-message" : "user-row");

    const avatar = document.createElement("div");
    avatar.className = "avatar " + (who === "bot" ? "bot-avatar" : "");
    avatar.textContent = who === "bot" ? "🤖" : "You";

    const bubble = document.createElement("div");
    bubble.className = who === "bot" ? "msg bot-text" : "msg user-message";
    bubble.textContent = text;

    row.append(avatar, bubble);
    box.appendChild(row);
    box.scrollTop = box.scrollHeight;

    return bubble;
}

form.addEventListener("submit", async e => {
    e.preventDefault();

    const q = input.value.trim();
    if (!q) return;

    addMsg(q, "user");
    messages.push({ role: "user", content: q });
    input.value = "";

    const loading = addMsg("Typing...", "bot");
    const send = form.querySelector("button");
    send.disabled = true;

    try {
        const res = await fetch("/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages })
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.reply || "Server error");
        }

        loading.textContent = data.reply || "No answer received.";

        messages.push({
            role: "model",
            content: data.reply
        });

    } catch (err) {
        console.error("Chat error:", err);
        loading.textContent = err.message;
    } finally {
        send.disabled = false;
        input.focus();
    }
});

clear?.addEventListener("click", () => {
    messages = [];
    box.innerHTML = "";
    addMsg("Hello! Welcome to BLDEACET. How can I help you today?", "bot");
});

document.querySelectorAll(".suggestion").forEach(btn => {
    btn.addEventListener("click", () => {
        input.value = btn.textContent.trim();
        form.requestSubmit();
    });
});