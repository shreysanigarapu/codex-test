const languages = [
  {
    id: "telugu",
    label: "Telugu",
    script: "తెలుగు",
    lessons: [
      { mode: "Read", prompt: "What sound does 'అ' make?", choices: ["a", "ka", "na"], answer: "a" },
      { mode: "Write", prompt: "Type the transliteration for 'మనము'", answer: "manamu" },
      { mode: "Speak", prompt: "Say: నమస్తే (Namastē). Tap 'I spoke it' when done." }
    ]
  },
  {
    id: "tamil",
    label: "Tamil",
    script: "தமிழ்",
    lessons: [
      { mode: "Read", prompt: "What sound does 'அ' make?", choices: ["a", "ma", "la"], answer: "a" },
      { mode: "Write", prompt: "Type the transliteration for 'வணக்கம்'", answer: "vanakkam" },
      { mode: "Speak", prompt: "Say: நன்றி (Nanri). Tap 'I spoke it' when done." }
    ]
  },
  {
    id: "malayalam",
    label: "Malayalam",
    script: "മലയാളം",
    lessons: [
      { mode: "Read", prompt: "What sound does 'അ' make?", choices: ["a", "ra", "sha"], answer: "a" },
      { mode: "Write", prompt: "Type the transliteration for 'നമസ്കാരം'", answer: "namaskaram" },
      { mode: "Speak", prompt: "Say: നന്ദി (Nandi). Tap 'I spoke it' when done." }
    ]
  },
  {
    id: "kannada",
    label: "Kannada",
    script: "ಕನ್ನಡ",
    lessons: [
      { mode: "Read", prompt: "What sound does 'ಅ' make?", choices: ["a", "ha", "ya"], answer: "a" },
      { mode: "Write", prompt: "Type the transliteration for 'ನಮಸ್ಕಾರ'", answer: "namaskara" },
      { mode: "Speak", prompt: "Say: ಧನ್ಯವಾದಗಳು (Dhanyavādagaḷu). Tap 'I spoke it' when done." }
    ]
  },
  {
    id: "hindi",
    label: "Hindi",
    script: "हिन्दी",
    lessons: [
      { mode: "Read", prompt: "What sound does 'अ' make?", choices: ["a", "ta", "ga"], answer: "a" },
      { mode: "Write", prompt: "Type the transliteration for 'नमस्ते'", answer: "namaste" },
      { mode: "Speak", prompt: "Say: धन्यवाद (Dhanyavād). Tap 'I spoke it' when done." }
    ]
  },
  {
    id: "punjabi",
    label: "Punjabi",
    script: "ਪੰਜਾਬੀ",
    lessons: [
      { mode: "Read", prompt: "What sound does 'ਅ' make?", choices: ["a", "pa", "ra"], answer: "a" },
      { mode: "Write", prompt: "Type the transliteration for 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ'", answer: "sat sri akaal" },
      { mode: "Speak", prompt: "Say: ਧੰਨਵਾਦ (Dhannavād). Tap 'I spoke it' when done." }
    ]
  }
];

const state = {
  activeLanguage: null,
  lessonIndex: 0,
  unlocked: false,
  stats: JSON.parse(localStorage.getItem("lingoroots-progress") || "{}")
};

const languageGrid = document.getElementById("language-grid");
const lessonPanel = document.getElementById("lesson-panel");
const lessonTitle = document.getElementById("lesson-title");
const lessonMode = document.getElementById("lesson-mode");
const challengeBody = document.getElementById("challenge-body");
const nextBtn = document.getElementById("next-btn");
const closeLesson = document.getElementById("close-lesson");
const lessonProgress = document.getElementById("lesson-progress");
const overallProgress = document.getElementById("overall-progress");
const progressText = document.getElementById("progress-text");
const streakValue = document.getElementById("streak-value");

function renderLanguages() {
  languageGrid.innerHTML = "";

  languages.forEach((language) => {
    const button = document.createElement("button");
    button.className = "language-btn";
    button.innerHTML = `<strong>${language.label}</strong><br><small>${language.script}</small>`;
    button.onclick = () => startLanguage(language.id);
    languageGrid.appendChild(button);
  });
}

function startLanguage(languageId) {
  state.activeLanguage = languages.find((language) => language.id === languageId);
  state.lessonIndex = 0;
  state.unlocked = false;
  lessonPanel.classList.remove("hidden");
  drawLesson();
}

function drawLesson() {
  const lesson = state.activeLanguage.lessons[state.lessonIndex];
  lessonTitle.textContent = `${state.activeLanguage.label} • Lesson ${state.lessonIndex + 1}/${state.activeLanguage.lessons.length}`;
  lessonMode.textContent = `${lesson.mode} practice`;
  lessonProgress.style.width = `${((state.lessonIndex) / state.activeLanguage.lessons.length) * 100}%`;
  nextBtn.disabled = true;
  state.unlocked = false;

  if (lesson.mode === "Read") {
    drawReadChallenge(lesson);
  } else if (lesson.mode === "Write") {
    drawWriteChallenge(lesson);
  } else {
    drawSpeakChallenge(lesson);
  }
}

function drawReadChallenge(lesson) {
  const choicesHtml = lesson.choices
    .map((choice) => `<button class="choice" data-choice="${choice}">${choice}</button>`)
    .join("");

  challengeBody.innerHTML = `
    <h3>${lesson.prompt}</h3>
    <div class="choice-grid">${choicesHtml}</div>
    <p class="feedback" id="feedback"></p>
  `;

  challengeBody.querySelectorAll(".choice").forEach((choiceButton) => {
    choiceButton.addEventListener("click", () => {
      const picked = choiceButton.dataset.choice;
      const feedback = document.getElementById("feedback");
      challengeBody.querySelectorAll(".choice").forEach((btn) => {
        btn.disabled = true;
        if (btn.dataset.choice === lesson.answer) btn.classList.add("correct");
      });
      if (picked !== lesson.answer) {
        choiceButton.classList.add("incorrect");
        feedback.textContent = `Not quite. Correct answer: ${lesson.answer}`;
        feedback.className = "feedback bad";
      } else {
        feedback.textContent = "Great reading!";
        feedback.className = "feedback ok";
      }
      unlockNext();
    });
  });
}

function drawWriteChallenge(lesson) {
  challengeBody.innerHTML = `
    <h3>${lesson.prompt}</h3>
    <input id="write-input" type="text" placeholder="Type your answer" autocomplete="off" />
    <p class="feedback" id="feedback"></p>
    <button id="check-write" class="ghost-btn">Check</button>
  `;

  document.getElementById("check-write").addEventListener("click", () => {
    const input = document.getElementById("write-input");
    const feedback = document.getElementById("feedback");
    if (input.value.trim().toLowerCase() === lesson.answer.toLowerCase()) {
      feedback.textContent = "Nice writing!";
      feedback.className = "feedback ok";
    } else {
      feedback.textContent = `Keep practicing. Expected: ${lesson.answer}`;
      feedback.className = "feedback bad";
    }
    input.disabled = true;
    unlockNext();
  });
}

function drawSpeakChallenge(lesson) {
  challengeBody.innerHTML = `
    <h3>${lesson.prompt}</h3>
    <p>Tip: Listen to native audio and repeat aloud. (MVP uses self-check.)</p>
    <button id="speak-done" class="ghost-btn">I spoke it</button>
    <p class="feedback" id="feedback"></p>
  `;

  document.getElementById("speak-done").addEventListener("click", () => {
    const feedback = document.getElementById("feedback");
    feedback.textContent = "Excellent pronunciation practice!";
    feedback.className = "feedback ok";
    unlockNext();
  });
}

function unlockNext() {
  state.unlocked = true;
  nextBtn.disabled = false;
}

function goNext() {
  if (!state.unlocked) return;

  if (state.lessonIndex < state.activeLanguage.lessons.length - 1) {
    state.lessonIndex += 1;
    drawLesson();
    return;
  }

  saveCompletion(state.activeLanguage.id);
  challengeBody.innerHTML = `
    <h3>🎉 ${state.activeLanguage.label} lesson complete!</h3>
    <p>You practiced reading, writing, and speaking. Come back tomorrow to build your streak.</p>
  `;
  lessonProgress.style.width = "100%";
  lessonMode.textContent = "Completed";
  nextBtn.disabled = true;
}

function saveCompletion(languageId) {
  state.stats[languageId] = true;

  const today = new Date().toISOString().slice(0, 10);
  const previousDate = state.stats.lastDate;
  const previousStreak = Number(state.stats.streak || 0);

  if (previousDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    state.stats.streak = previousDate === yesterday ? previousStreak + 1 : 1;
    state.stats.lastDate = today;
  }

  localStorage.setItem("lingoroots-progress", JSON.stringify(state.stats));
  renderMeta();
}

function renderMeta() {
  const completedLanguages = languages.filter((language) => state.stats[language.id]).length;
  const percent = Math.round((completedLanguages / languages.length) * 100);
  overallProgress.style.width = `${percent}%`;
  progressText.textContent = `${percent}% complete (${completedLanguages}/${languages.length} languages)`;
  streakValue.textContent = `${state.stats.streak || 0} 🔥`;
}

closeLesson.addEventListener("click", () => {
  lessonPanel.classList.add("hidden");
});

nextBtn.addEventListener("click", goNext);

renderLanguages();
renderMeta();
