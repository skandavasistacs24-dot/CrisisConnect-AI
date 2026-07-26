import { analyzeEmergency } from "../services/aiService.js";

/* ==========================================
   Inject Chatbot Markup
   (self-contained so it works on every page
   without relying on an extra fetch() call)
========================================== */

function injectChatbotMarkup() {
    const mount = document.getElementById("chatbot");
    if (!mount) return null;

    if (mount.dataset.chatbotReady === "true") return mount;

    mount.innerHTML = `
        <div class="chatbot-container">
            <button id="chatbotBtn" type="button" aria-label="Open AI assistant">
                <i class="fa-solid fa-robot"></i>
            </button>

            <div class="chat-window" id="chatWindow">
                <div class="chat-header">
                    <h3>🤖 Crisis AI</h3>
                    <button id="closeChat" type="button" aria-label="Close chat">×</button>
                </div>

                <div class="chat-messages" id="chatMessages">
                    <div class="chat-message ai">
                        Hello 👋 I am CrisisConnect AI. How can I help you during an emergency?
                    </div>
                </div>

                <form id="chatForm">
                    <input id="chatInput" placeholder="Ask emergency related questions..." autocomplete="off">
                    <button type="submit" aria-label="Send message">
                        <i class="fa-solid fa-paper-plane"></i>
                    </button>
                </form>
            </div>
        </div>
    `;

    mount.dataset.chatbotReady = "true";

    return mount;
}

const mount = injectChatbotMarkup();

const chatbotBtn = document.getElementById("chatbotBtn");
const chatWindow = document.getElementById("chatWindow");
const closeChat = document.getElementById("closeChat");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

function getRoleContext() {
    const pagePath = window.location.pathname;
    if (pagePath.includes("volunteer")) return "volunteer";
    if (pagePath.includes("ngo")) return "ngo";
    if (pagePath.includes("admin")) return "admin";
    if (pagePath.includes("dashboard") || pagePath.includes("request-help") || pagePath.includes("map") || pagePath.includes("live-map")) return "citizen";
    return "general";
}

function buildPrompt(question) {
    const role = getRoleContext();
    const roleLabel = {
        volunteer: "volunteer responder",
        ngo: "NGO resource coordinator",
        admin: "disaster operations administrator",
        citizen: "citizen seeking emergency help",
        general: "user"
    }[role];

    return `You are CrisisConnect AI, an emergency response assistant for a ${roleLabel}. Answer the user's question clearly and helpfully. Keep the advice practical, concise, and safety-focused. If the topic is medical, prioritize urgent caution. If the question is about navigation, suggest the fastest safe route. If the question is about coordination, recommend the next best action.\n\nUser question: ${question}`;
}

if (chatbotBtn) {
    chatbotBtn.addEventListener("click", () => {
        chatWindow?.classList.toggle("active");
        if (chatWindow?.classList.contains("active")) {
            chatInput?.focus();
        }
    });
}

if (closeChat) {
    closeChat.addEventListener("click", () => {
        chatWindow?.classList.remove("active");
    });
}

if (chatForm) {
    chatForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const question = chatInput?.value.trim();
        if (!question) return;

        addMessage(question, "user");
        chatInput.value = "";

        const submitBtn = chatForm.querySelector("button[type='submit']");
        if (submitBtn) submitBtn.disabled = true;

        const typingBubble = addMessage("Thinking...", "ai");

        try {
            const response = await analyzeEmergency("AI guidance", buildPrompt(question));
            typingBubble.textContent = response.advice || "I can help with that. Please share more context if needed.";
        }
        catch (error) {
            console.error("Chatbot error:", error);
            typingBubble.textContent = "Sorry, I couldn't reach the AI service right now. Please try again in a moment.";
        }
        finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

function addMessage(text, type) {
    if (!chatMessages) return null;

    const div = document.createElement("div");
    div.className = `chat-message ${type}`;
    div.innerText = text;

    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return div;
}
