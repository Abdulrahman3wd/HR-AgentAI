/**
 * chat.js
 * =======
 * Handles the chat tab: sending questions and rendering the conversation.
 */

function initChatScreen() {
  const messagesDiv = document.getElementById("messages");
  const questionInput = document.getElementById("questionInput");
  const sendBtn = document.getElementById("sendBtn");

  function addMessage(text, type, sources = []) {
    const msgEl = document.createElement("div");
    msgEl.className = `msg ${type}`;
    msgEl.textContent = text;

    if (sources.length > 0) {
      const sourcesEl = document.createElement("div");
      sourcesEl.className = "sources";
      sourcesEl.textContent = `${I18n.t("source_label")}: ${sources.join(", ")}`;
      msgEl.appendChild(sourcesEl);
    }

    messagesDiv.appendChild(msgEl);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  async function sendQuestion() {
    const question = questionInput.value.trim();
    if (!question || !AppState.token) return;

    addMessage(question, "user");
    questionInput.value = "";

    const thinkingEl = document.createElement("div");
    thinkingEl.className = "msg agent";
    thinkingEl.textContent = I18n.t("thinking");
    messagesDiv.appendChild(thinkingEl);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;

    try {
      const data = await askQuestion(AppState.token, question);
      thinkingEl.remove();
      addMessage(data.answer, "agent", data.sources || []);
    } catch (err) {
      thinkingEl.remove();
      addMessage(err.message || I18n.t("chat_error"), "agent");
    }
  }

  sendBtn.addEventListener("click", sendQuestion);
  questionInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendQuestion();
  });

  return {
    reset() {
      messagesDiv.innerHTML = "";
    },
  };
}