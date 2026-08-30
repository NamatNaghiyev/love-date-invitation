const screens = [...document.querySelectorAll(".screen")];
const progressDots = [...document.querySelectorAll(".progress__dot")];
const noButton = document.querySelector("#no-button");
const inviteActions = document.querySelector("#invite-actions");
const dateInput = document.querySelector("#date-input");
const toast = document.querySelector("#toast");

const state = {
  current: 0,
  date: "",
  time: "",
  food: "",
  note: "",
};

const noMessages = ["Yox", "Bir də düşün 😌", "Əminsən? 🥺", "Son qərarın?", "Tut məni 😄"];
let noAttempts = 0;

function showScreen(index) {
  state.current = index;
  screens.forEach((screen, screenIndex) => screen.classList.toggle("is-active", screenIndex === index));
  progressDots.forEach((dot, dotIndex) => dot.classList.toggle("is-active", dotIndex === index));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function dodgeNoButton(event) {
  event.preventDefault();
  noAttempts += 1;
  noButton.textContent = noMessages[Math.min(noAttempts, noMessages.length - 1)];

  const area = inviteActions.getBoundingClientRect();
  const button = noButton.getBoundingClientRect();
  const maxX = Math.max(0, area.width - button.width - 8);
  const maxY = Math.max(0, area.height - button.height - 8);

  noButton.style.position = "absolute";
  noButton.style.left = `${Math.random() * maxX}px`;
  noButton.style.top = `${Math.random() * maxY}px`;
}

function setMinimumDate() {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  const localToday = new Date(today.getTime() - offset * 60_000).toISOString().split("T")[0];
  dateInput.min = localToday;
}

function formatDate(dateString) {
  const parsed = new Date(`${dateString}T12:00:00`);
  const weekdays = [
    "bazar",
    "bazar ertəsi",
    "çərşənbə axşamı",
    "çərşənbə",
    "cümə axşamı",
    "cümə",
    "şənbə",
  ];
  const months = [
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avqust",
    "sentyabr",
    "oktyabr",
    "noyabr",
    "dekabr",
  ];

  return `${weekdays[parsed.getDay()]}, ${parsed.getDate()} ${months[parsed.getMonth()]}`;
}

function planText() {
  const note = state.note ? `\nQeyd: ${state.note}` : "";
  return `Bizim görüş planımız ♥\nTarix: ${formatDate(state.date)}, saat ${state.time}\nYemək: ${state.food}${note}`;
}

function renderPlan() {
  document.querySelector("#plan-date").textContent = `${formatDate(state.date)} · ${state.time}`;
  document.querySelector("#plan-food").textContent = state.food;

  const noteRow = document.querySelector("#plan-note-row");
  noteRow.hidden = !state.note;
  document.querySelector("#plan-note").textContent = state.note || "—";
}

function celebrate() {
  const container = document.querySelector("#confetti");
  const pieces = ["♥", "♡", "✦", "•"];
  container.replaceChildren();

  for (let index = 0; index < 42; index += 1) {
    const piece = document.createElement("span");
    piece.textContent = pieces[index % pieces.length];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.color = index % 3 === 0 ? "#f0a95a" : "#df3f73";
    piece.style.fontSize = `${10 + Math.random() * 14}px`;
    piece.style.animationDelay = `${Math.random() * 0.7}s`;
    piece.style.setProperty("--drift", `${-80 + Math.random() * 160}px`);
    container.append(piece);
  }
}

async function saveResponse() {
  const status = document.querySelector("#save-state");
  const config = window.APP_CONFIG || {};

  if (!config.supabaseUrl || !config.supabaseKey || config.supabaseUrl.includes("YOUR_PROJECT")) {
    status.textContent = "Plan hazırdır — bulud bağlantısı yayımdan əvvəl aktivləşdiriləcək.";
    status.classList.add("is-error");
    return;
  }

  status.textContent = "Seçimin təhlükəsiz şəkildə yadda saxlanılır…";
  status.classList.remove("is-error");

  try {
    const response = await fetch(`${config.supabaseUrl}/rest/v1/date_responses`, {
      method: "POST",
      headers: {
        apikey: config.supabaseKey,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        answer: "yes",
        preferred_date: state.date,
        preferred_time: state.time,
        food: state.food,
        note: state.note || null,
      }),
    });

    if (!response.ok) throw new Error(`Supabase ${response.status}`);
    status.textContent = "Seçimin yadda saxlanıldı ✓";
  } catch (error) {
    console.error(error);
    status.textContent = "Plan hazırdır, amma yadda saxlamaq alınmadı. Paylaş düyməsi işləyir.";
    status.classList.add("is-error");
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.setTimeout(() => toast.classList.remove("is-visible"), 2100);
}

document.querySelector("#yes-button").addEventListener("click", () => showScreen(1));
noButton.addEventListener("pointerenter", dodgeNoButton);
noButton.addEventListener("touchstart", dodgeNoButton, { passive: false });
noButton.addEventListener("click", dodgeNoButton);

document.querySelector("#date-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const selectedTime = data.get("time");
  state.date = dateInput.value;
  state.time = selectedTime ? String(selectedTime) : "";
  if (state.date && state.time) showScreen(2);
});

document.querySelector("#food-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  state.food = String(data.get("food"));
  state.note = document.querySelector("#note-input").value.trim();
  if (!state.food) return;

  renderPlan();
  showScreen(3);
  celebrate();
  await saveResponse();
});

document.querySelector("#share-button").addEventListener("click", async () => {
  const text = planText();
  if (navigator.share) {
    try {
      await navigator.share({ title: "Bizim görüş planımız ♥", text });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  await navigator.clipboard.writeText(text);
  showToast("Plan köçürüldü ✓");
});

document.querySelector("#restart-button").addEventListener("click", () => showScreen(0));

setMinimumDate();
