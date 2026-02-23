const languageSeed = [
  {
    id: "telugu",
    label: "Telugu",
    script: "తెలుగు",
    letters: [
      { glyph: "అ", sound: "a" },
      { glyph: "క", sound: "ka" },
      { glyph: "న", sound: "na" }
    ],
    words: [
      { native: "నమస్తే", transliteration: "namaste", meaning: "hello" },
      { native: "ధన్యవాదాలు", transliteration: "dhanyavaadalu", meaning: "thank you" }
    ]
  },
  {
    id: "tamil",
    label: "Tamil",
    script: "தமிழ்",
    letters: [
      { glyph: "அ", sound: "a" },
      { glyph: "க", sound: "ka" },
      { glyph: "ம", sound: "ma" }
    ],
    words: [
      { native: "வணக்கம்", transliteration: "vanakkam", meaning: "hello" },
      { native: "நன்றி", transliteration: "nanri", meaning: "thank you" }
    ]
  },
  {
    id: "malayalam",
    label: "Malayalam",
    script: "മലയാളം",
    letters: [
      { glyph: "അ", sound: "a" },
      { glyph: "ക", sound: "ka" },
      { glyph: "മ", sound: "ma" }
    ],
    words: [
      { native: "നമസ്കാരം", transliteration: "namaskaram", meaning: "hello" },
      { native: "നന്ദി", transliteration: "nandi", meaning: "thank you" }
    ]
  },
  {
    id: "kannada",
    label: "Kannada",
    script: "ಕನ್ನಡ",
    letters: [
      { glyph: "ಅ", sound: "a" },
      { glyph: "ಕ", sound: "ka" },
      { glyph: "ನ", sound: "na" }
    ],
    words: [
      { native: "ನಮಸ್ಕಾರ", transliteration: "namaskara", meaning: "hello" },
      { native: "ಧನ್ಯವಾದಗಳು", transliteration: "dhanyavaadagalu", meaning: "thank you" }
    ]
  },
  {
    id: "hindi",
    label: "Hindi",
    script: "हिन्दी",
    letters: [
      { glyph: "अ", sound: "a" },
      { glyph: "क", sound: "ka" },
      { glyph: "न", sound: "na" }
    ],
    words: [
      { native: "नमस्ते", transliteration: "namaste", meaning: "hello" },
      { native: "धन्यवाद", transliteration: "dhanyavaad", meaning: "thank you" }
    ]
  },
  {
    id: "punjabi",
    label: "Punjabi",
    script: "ਪੰਜਾਬੀ",
    letters: [
      { glyph: "ਅ", sound: "a" },
      { glyph: "ਕ", sound: "ka" },
      { glyph: "ਨ", sound: "na" }
    ],
    words: [
      { native: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", transliteration: "sat sri akaal", meaning: "hello" },
      { native: "ਧੰਨਵਾਦ", transliteration: "dhannvaad", meaning: "thank you" }
    ]
  }
];

function buildReadChoices(letters) {
  const options = letters.map((letter) => letter.sound);
  return [...new Set(options)].slice(0, 3);
}

const languages = languageSeed.map((language) => ({
  ...language,
  lessons: [
    { mode: "Letters", prompt: `Learn the core letters in ${language.label}.`, letters: language.letters },
    { mode: "Words", prompt: `Learn useful starter words in ${language.label}.`, words: language.words },
    { mode: "Read", prompt: `What sound does '${language.letters[0].glyph}' make?`, choices: buildReadChoices(language.letters), answer: language.letters[0].sound },
    { mode: "Write", prompt: `Type the transliteration for '${language.words[0].native}'`, answer: language.words[0].transliteration },
    { mode: "Speak", prompt: `Say: ${language.words[1].native} (${language.words[1].transliteration}). Tap 'I spoke it' when done.` }
  ]
}));

function sanitizeStats(rawStats) {
  const stats = rawStats && typeof rawStats === "object" ? { ...rawStats } : {};
  if (typeof stats.totalSessions !== "number") {
    stats.totalSessions = Number(stats.totalSessions || 0);
  }
  return stats;
}

const state = {
  activeLanguage: null,
  lessonIndex: 0,
  unlocked: false,
  stats: sanitizeStats(JSON.parse(localStorage.getItem("lingoroots-progress") || "{}"))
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
const sessionValue = document.getElementById("session-value");

function renderLanguages() {
  languageGrid.innerHTML = "";
  languages.forEach((language) => {
    const button = document.createElement("button");
    button.className = "language-btn";
    const completed = state.stats[language.id] ? "✅ Completed" : "Start";
    button.innerHTML = `<strong>${language.label}</strong><br><small>${language.script}</small><br><small>${completed}</small>`;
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
  const total = state.activeLanguage.lessons.length;
  lessonTitle.textContent = `${state.activeLanguage.label} • Step ${state.lessonIndex + 1}/${total}`;
  lessonMode.textContent = `${lesson.mode} learning`;
  lessonProgress.style.width = `${(state.lessonIndex / total) * 100}%`;
  nextBtn.disabled = true;
  state.unlocked = false;

  if (lesson.mode === "Letters") drawLettersLesson(lesson);
  else if (lesson.mode === "Words") drawWordsLesson(lesson);
  else if (lesson.mode === "Read") drawReadChallenge(lesson);
  else if (lesson.mode === "Write") drawWriteChallenge(lesson);
  else drawSpeakChallenge(lesson);
}

function drawLettersLesson(lesson) {
  const cards = lesson.letters
    .map((item) => `<div class="learn-card"><strong class="glyph">${item.glyph}</strong><span>Sound: ${item.sound}</span></div>`)
    .join("");

  challengeBody.innerHTML = `
    <h3>${lesson.prompt}</h3>
    <div class="learn-grid">${cards}</div>
    <button id="letters-done" class="ghost-btn">I learned these letters</button>
  `;

  document.getElementById("letters-done").addEventListener("click", unlockNext);
}

function drawWordsLesson(lesson) {
  const cards = lesson.words
    .map((item) => `<div class="learn-card"><strong>${item.native}</strong><span>${item.transliteration}</span><small>${item.meaning}</small></div>`)
    .join("");

  challengeBody.innerHTML = `
    <h3>${lesson.prompt}</h3>
    <div class="learn-grid">${cards}</div>
    <button id="words-done" class="ghost-btn">I learned these words</button>
  `;

  document.getElementById("words-done").addEventListener("click", unlockNext);
}

function drawReadChallenge(lesson) {
  const choicesHtml = lesson.choices.map((choice) => `<button class="choice" data-choice="${choice}">${choice}</button>`).join("");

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
      if (picked === lesson.answer) {
        feedback.textContent = "Correct!";
        feedback.className = "feedback ok";
      } else {
        choiceButton.classList.add("incorrect");
        feedback.textContent = `Correct answer: ${lesson.answer}`;
        feedback.className = "feedback bad";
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
      feedback.textContent = `Expected: ${lesson.answer}`;
      feedback.className = "feedback bad";
    }
    input.disabled = true;
    unlockNext();
  });
}

function drawSpeakChallenge(lesson) {
  challengeBody.innerHTML = `
    <h3>${lesson.prompt}</h3>
    <p>Practice out loud as many times as you want.</p>
    <button id="speak-done" class="ghost-btn">I spoke it</button>
    <p class="feedback" id="feedback"></p>
  `;

  document.getElementById("speak-done").addEventListener("click", () => {
    const feedback = document.getElementById("feedback");
    feedback.textContent = "Great practice!";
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
    <h3>🎉 ${state.activeLanguage.label} path complete!</h3>
    <p>You can restart this path immediately or choose another language. No daily limits.</p>
  `;
  lessonProgress.style.width = "100%";
  lessonMode.textContent = "Completed";
  nextBtn.disabled = true;
}

function saveCompletion(languageId) {
  state.stats[languageId] = true;
  state.stats.totalSessions = Number(state.stats.totalSessions || 0) + 1;
  localStorage.setItem("lingoroots-progress", JSON.stringify(state.stats));
  renderMeta();
  renderLanguages();
}

function renderMeta() {
  const completedLanguages = languages.filter((language) => state.stats[language.id]).length;
  const percent = Math.round((completedLanguages / languages.length) * 100);
  overallProgress.style.width = `${percent}%`;
  progressText.textContent = `${percent}% complete (${completedLanguages}/${languages.length} languages)`;
  sessionValue.textContent = `${state.stats.totalSessions || 0}`;
}

closeLesson.addEventListener("click", () => lessonPanel.classList.add("hidden"));
nextBtn.addEventListener("click", goNext);

renderLanguages();
renderMeta();
