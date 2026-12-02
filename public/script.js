const topicInput = document.getElementById("topic");
const conversation = document.getElementById("conversation");
const statusText = document.getElementById("status");
const turnCounter = document.getElementById("turnCounter");

const startBtn = document.getElementById("startBtn");
const nextBtn = document.getElementById("nextBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

let history = [];
let nextSpeaker = "scientist";
let started = false;
let paused = false;
let loading = false;

function updateInterface() {
  turnCounter.textContent = `${history.length} ${history.length === 1 ? "intervención" : "intervenciones"}`;

  startBtn.disabled = started || loading;
  nextBtn.disabled = !started || paused || loading;
  pauseBtn.disabled = !started || loading;
  pauseBtn.textContent = paused ? "▶ Reanudar" : "Ⅱ Pausar";

  if (loading) statusText.textContent = "Gemini está preparando una respuesta...";
  else if (!started) statusText.textContent = "Esperando para comenzar";
  else if (paused) statusText.textContent = "Debate pausado";
  else statusText.textContent = `Siguiente turno: ${nextSpeaker === "scientist" ? "Científico" : "Religioso"}`;
}

function addMessage(speaker, text) {
  const isScientist = speaker === "scientist";

  const message = document.createElement("article");
  message.className = `message ${isScientist ? "scientist-message" : "religious-message"}`;

  const avatar = document.createElement("div");
  avatar.className = "message-icon";
  avatar.textContent = isScientist ? "🔬" : "📖";

  const content = document.createElement("div");
  content.className = "message-content";

  const name = document.createElement("p");
  name.className = "message-name";
  name.textContent = isScientist ? "Científico · Gemini 1" : "Religioso · Gemini 2";

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = text;

  content.append(name, bubble);
  message.append(avatar, content);
  conversation.appendChild(message);
  conversation.scrollTop = conversation.scrollHeight;
}

function showLoading() {
  const loadingMessage = document.createElement("div");
  loadingMessage.id = "loadingMessage";
  loadingMessage.className = "loading dots";
  loadingMessage.textContent = `${nextSpeaker === "scientist" ? "El científico" : "El religioso"} está pensando`;
  conversation.appendChild(loadingMessage);
  conversation.scrollTop = conversation.scrollHeight;
}

async function requestTurn() {
  if (loading || paused || !started) return;

  const topic = topicInput.value.trim();
  if (!topic) {
    alert("Escribe un tema para el debate.");
    topicInput.focus();
    return;
  }

  loading = true;
  updateInterface();
  showLoading();

  try {
    const response = await fetch("/api/debate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        speaker: nextSpeaker,
        topic,
        history
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "No se pudo obtener una respuesta.");
    }

    history.push({
      speaker: data.speaker,
      text: data.text
    });

    document.getElementById("loadingMessage")?.remove();
    addMessage(data.speaker, data.text);

    nextSpeaker = nextSpeaker === "scientist" ? "religious" : "scientist";
  } catch (error) {
    document.getElementById("loadingMessage")?.remove();
    alert(error.message);
    statusText.textContent = "Ocurrió un error. Puedes intentarlo de nuevo.";
  } finally {
    loading = false;
    updateInterface();
  }
}

startBtn.addEventListener("click", () => {
  if (started) return;

  const topic = topicInput.value.trim();
  if (!topic) {
    alert("Primero escribe el tema del debate.");
    topicInput.focus();
    return;
  }

  started = true;
  paused = false;
  nextSpeaker = "scientist";

  document.getElementById("emptyState")?.remove();
  updateInterface();
  requestTurn();
});

nextBtn.addEventListener("click", requestTurn);

pauseBtn.addEventListener("click", () => {
  paused = !paused;
  updateInterface();
});

resetBtn.addEventListener("click", () => {
  if (loading) return;

  history = [];
  nextSpeaker = "scientist";
  started = false;
  paused = false;

  conversation.innerHTML = `
    <div class="empty-state" id="emptyState">
      <div class="empty-icon">💬</div>
      <h3>El debate todavía no comienza</h3>
      <p>Presiona “Iniciar debate” para que el científico dé su primera opinión.</p>
    </div>
  `;

  updateInterface();
});

updateInterface();
