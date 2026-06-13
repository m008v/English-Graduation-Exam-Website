// Core Application Logic for THPT 2026 English Graduation Exam

// Application State
const examState = {
  isActive: false,
  studentName: "",
  studentSchool: "",
  timeRemaining: 3000, // 50 minutes in seconds
  timerInterval: null,
  cheatWarnings: 0,
  maxWarnings: 3,
  answers: {}, // QuestionID -> Original Option Key selected
  shuffledQuestions: [],
  startTime: null,
  isFullscreenPending: false
};

// DOM Elements
const authSection = document.getElementById("auth-section");
const examSection = document.getElementById("exam-section");
const resultSection = document.getElementById("result-section");
const authForm = document.getElementById("auth-form");
const startExamBtn = document.getElementById("start-exam-btn");

const headerStudentName = document.getElementById("header-student-name");
const headerStudentSchool = document.getElementById("header-student-school");

const timerDisplay = document.getElementById("timer-display");
const timerBox = document.getElementById("exam-timer");
const cheatWarnCount = document.getElementById("cheat-warn-count");
const headerSubmitBtn = document.getElementById("header-submit-btn");

const passageContentBox = document.getElementById("passage-content-box");
const questionsListBox = document.getElementById("questions-list-box");

const resultScore = document.getElementById("result-score");
const correctAnswersCount = document.getElementById("correct-answers-count");
const timeSpentDisplay = document.getElementById("time-spent");
const leaderboardRows = document.getElementById("leaderboard-rows");

const retryExamBtn = document.getElementById("retry-exam-btn");

const cheatModal = document.getElementById("cheat-modal");
const cheatModalTitle = document.getElementById("cheat-modal-title");
const cheatModalDesc = document.getElementById("cheat-modal-desc");
const cheatModalCloseBtn = document.getElementById("cheat-modal-close-btn");
const cheatModalIcon = document.getElementById("cheat-modal-icon");

// Tooltip DOM
const tooltip = document.getElementById("vocab-tooltip");
const tooltipName = document.getElementById("tooltip-vocab-name");
const tooltipMeaning = document.getElementById("tooltip-vocab-meaning");

// Initialize application on load
window.addEventListener("DOMContentLoaded", () => {
  checkMobileDevice();
  setupEventHandlers();
  setupTooltipHandlers();
});

// Window resize listener to detect screen size changes (blocking mobile/small screens)
window.addEventListener("resize", () => {
  checkMobileDevice();
});

// Helper: Shuffle Array
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Setup Event Handlers
function setupEventHandlers() {
  // 1. Submit Registration Form
  authForm.addEventListener("submit", (e) => {
    e.preventDefault();
    startExam();
  });

  // 2. Submit Exam Button
  headerSubmitBtn.addEventListener("click", () => {
    if (confirm("Bạn có chắc chắn muốn nộp bài thi ngay bây giờ không?")) {
      submitExam(false);
    }
  });

  // 3. Retry Exam Button
  retryExamBtn.addEventListener("click", () => {
    resetExam();
  });

  // 4. Close Cheat Modal
  cheatModalCloseBtn.addEventListener("click", () => {
    closeCheatModal();
  });

  // 5. Anti-cheat Security listeners
  setupSecurityListeners();
}

// Security: Block F12, Right Click, Copy, Paste, Tab Switch
function setupSecurityListeners() {
  // Disable right click
  document.addEventListener("contextmenu", (e) => {
    if (examState.isActive) {
      e.preventDefault();
    }
  });

  // Disable text selection visually
  document.addEventListener("selectstart", (e) => {
    if (examState.isActive) {
      e.preventDefault();
    }
  });

  // Disable key combinations
  document.addEventListener("keydown", (e) => {
    if (!examState.isActive) return;

    // Prevent F12
    if (e.key === "F12") {
      e.preventDefault();
      triggerCheatWarning("Phím F12 bị vô hiệu hóa.");
    }

    // Prevent Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C (DevTools)
    if (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) {
      e.preventDefault();
      triggerCheatWarning("Inspect Element bị vô hiệu hóa.");
    }

    // Prevent Ctrl+U (View Source)
    if (e.ctrlKey && e.key.toLowerCase() === "u") {
      e.preventDefault();
      triggerCheatWarning("Xem mã nguồn trang bị vô hiệu hóa.");
    }

    // Prevent Ctrl+C, Ctrl+V, Ctrl+X (Copy, Paste, Cut)
    if (e.ctrlKey && (e.key.toLowerCase() === "c" || e.key.toLowerCase() === "v" || e.key.toLowerCase() === "x")) {
      e.preventDefault();
      triggerCheatWarning("Thao tác Sao chép / Dán bị vô hiệu hóa.");
    }
  });

  // Tab Switch (Visibility API)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && examState.isActive) {
      triggerCheatWarning("Bạn đã chuyển tab hoặc thu nhỏ trình duyệt!");
    }
  });

  // Blur focus detection (switching application window)
  window.addEventListener("blur", () => {
    if (examState.isActive) {
      triggerCheatWarning("Bạn đã thoát tiêu điểm cửa sổ làm bài!");
    }
  });

  // Fullscreen escape detection
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && examState.isActive && !examState.isFullscreenPending) {
      triggerCheatWarning("Yêu cầu chế độ Toàn màn hình để làm bài.");
    }
  });
}

// Tooltip handler: Absolute hover translation tooltip
function setupTooltipHandlers() {
  document.addEventListener("mouseover", (e) => {
    const target = e.target.closest(".vocab-highlight");
    if (!target) return;

    const vocabWord = target.innerText.replace(/[\.\,\?\!]/g, "").trim();
    const meaning = target.getAttribute("data-meaning");

    tooltipName.innerText = vocabWord;
    tooltipMeaning.innerText = meaning;
    tooltip.classList.add("show");
  });

  document.addEventListener("mousemove", (e) => {
    if (!tooltip.classList.contains("show")) return;

    // Calculate dimensions
    const tooltipWidth = tooltip.offsetWidth;
    const tooltipHeight = tooltip.offsetHeight;
    
    let x = e.clientX + 15;
    let y = e.clientY + 15;

    // Prevent overflow right
    if (x + tooltipWidth > window.innerWidth) {
      x = e.clientX - tooltipWidth - 15;
    }
    // Prevent overflow bottom
    if (y + tooltipHeight > window.innerHeight) {
      y = e.clientY - tooltipHeight - 15;
    }

    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  });

  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(".vocab-highlight")) {
      tooltip.classList.remove("show");
    }
  });
}

// Start Exam Function
function startExam() {
  const nameInput = document.getElementById("student-name").value.trim();
  const schoolInput = document.getElementById("student-school").value.trim();

  if (!nameInput || !schoolInput) {
    showToast("Vui lòng điền đầy đủ thông tin trước khi bắt đầu.", "warning");
    return;
  }

  // Set Profile State
  examState.studentName = nameInput;
  examState.studentSchool = schoolInput;
  examState.startTime = Date.now();
  examState.cheatWarnings = 0;
  examState.answers = {};

  // Update DOM header
  headerStudentName.innerText = examState.studentName;
  headerStudentSchool.innerText = examState.studentSchool;

  cheatWarnCount.innerText = `0/${examState.maxWarnings}`;
  cheatWarnCount.style.color = "";

  // Enter Fullscreen mode (required for locking browser)
  examState.isFullscreenPending = true;
  document.documentElement.requestFullscreen().then(() => {
    examState.isFullscreenPending = false;
  }).catch((err) => {
    console.warn("Fullscreen request rejected or not supported", err);
    examState.isFullscreenPending = false;
  });

  // Prepare and shuffle questions
  prepareExamData();

  // Hide Registration, Show Exam page
  authSection.style.display = "none";
  examSection.style.display = "flex";
  resultSection.style.display = "none";

  // Start Clock and active status
  examState.isActive = true;
  examState.timeRemaining = 3000; // 50 minutes
  updateTimerUI();
  
  examState.timerInterval = setInterval(() => {
    examState.timeRemaining--;
    updateTimerUI();
    if (examState.timeRemaining <= 0) {
      clearInterval(examState.timerInterval);
      showToast("Hết giờ làm bài! Bài thi của bạn sẽ được tự động nộp.", "danger");
      setTimeout(() => {
        submitExam(false);
      }, 2000);
    }
  }, 1000);
}

// Prepare Data: Shuffle options and structure layout
function prepareExamData() {
  // Render Left Pane (Passages)
  passageContentBox.innerHTML = `
    <div class="passage-section" id="section-cloze1" style="margin-bottom: 40px;">
      <h3 style="color: var(--primary); font-family: var(--font-display); margin-bottom: 12px; border-bottom: 1px solid var(--border-card); padding-bottom: 6px;">Bài điền từ 1: Green Hands (Câu 1-6)</h3>
      ${examPassages.clozePassage1}
    </div>

    <div class="passage-section" id="section-reorder" style="margin-bottom: 40px;">
      <h3 style="color: var(--primary); font-family: var(--font-display); margin-bottom: 12px; border-bottom: 1px solid var(--border-card); padding-bottom: 6px;">Sắp xếp câu: Coherent Text (Câu 7-11)</h3>
      ${examPassages.reorderingPrompt}
    </div>

    <div class="passage-section" id="section-cloze2" style="margin-bottom: 40px;">
      <h3 style="color: var(--primary); font-family: var(--font-display); margin-bottom: 12px; border-bottom: 1px solid var(--border-card); padding-bottom: 6px;">Bài điền từ 2: Psychology of Money (Câu 12-16)</h3>
      ${examPassages.clozePassage2}
    </div>

    <div class="passage-section" id="section-passage1" style="margin-bottom: 40px;">
      <h3 style="color: var(--primary); font-family: var(--font-display); margin-bottom: 12px; border-bottom: 1px solid var(--border-card); padding-bottom: 6px;">Bài đọc 1: Opportunity Costs (Câu 17-26)</h3>
      ${examPassages.passage1}
    </div>
    
    <div class="passage-section" id="section-cloze3" style="margin-bottom: 40px;">
      <h3 style="color: var(--primary); font-family: var(--font-display); margin-bottom: 12px; border-bottom: 1px solid var(--border-card); padding-bottom: 6px;">Bài điền từ 3: Summer Jobs (Câu 27-32)</h3>
      ${examPassages.clozePassage3}
    </div>
    
    <div class="passage-section" id="section-passage2">
      <h3 style="color: var(--primary); font-family: var(--font-display); margin-bottom: 12px; border-bottom: 1px solid var(--border-card); padding-bottom: 6px;">Bài đọc 2: Notetaking (Câu 33-40)</h3>
      ${examPassages.passage2}
    </div>
  `;

  // Create shuffled questions list
  examState.shuffledQuestions = examQuestions.map(q => {
    // Shuffle options array for this specific session
    const shuffledOptions = shuffleArray(q.options);
    return {
      ...q,
      shuffledOptions: shuffledOptions
    };
  });

  // Render Right Pane (Questions list)
  questionsListBox.innerHTML = "";
  examState.shuffledQuestions.forEach((q) => {
    const qCard = document.createElement("div");
    qCard.className = "question-card";
    qCard.id = `q-card-${q.id}`;
    qCard.setAttribute("data-section", q.section);
    
    // Add event listener to scroll to corresponding left section when selecting question
    qCard.addEventListener("focusin", () => {
      focusPassageSection(q.section);
    });
    qCard.addEventListener("click", () => {
      focusPassageSection(q.section);
    });

    const qNum = document.createElement("div");
    qNum.className = "question-num";
    qNum.innerText = `Câu ${q.id}`;

    const qText = document.createElement("div");
    qText.className = "question-text";
    qText.innerHTML = q.text;

    const optionsContainer = document.createElement("div");
    optionsContainer.className = "options-container";

    // Options mapping visually as A, B, C, D
    const labelLetters = ["A", "B", "C", "D"];
    q.shuffledOptions.forEach((opt, idx) => {
      const optBtn = document.createElement("button");
      optBtn.className = "option-btn";
      optBtn.id = `opt-${q.id}-${opt.key}`;
      optBtn.innerHTML = `<span class="option-badge">${labelLetters[idx]}</span> <span class="option-text">${opt.text}</span>`;
      
      optBtn.addEventListener("click", () => {
        selectOption(q.id, opt.key);
      });

      optionsContainer.appendChild(optBtn);
    });

    qCard.appendChild(qNum);
    qCard.appendChild(qText);
    qCard.appendChild(optionsContainer);
    questionsListBox.appendChild(qCard);
  });
}

// Focus Left passage section
function focusPassageSection(sectionId) {
  const targetSection = document.getElementById(`section-${sectionId}`);
  if (targetSection) {
    // Remove active styles from all sections
    document.querySelectorAll(".passage-section").forEach(sec => {
      sec.style.border = "none";
      sec.style.background = "transparent";
      sec.style.padding = "0";
      sec.style.borderRadius = "0";
    });

    // Add active styling
    targetSection.style.border = "1px solid rgba(6, 182, 212, 0.3)";
    targetSection.style.background = "rgba(6, 182, 212, 0.05)";
    targetSection.style.padding = "16px";
    targetSection.style.borderRadius = "12px";
    
    // Scroll left pane
    targetSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

// Select Option Logic
function selectOption(questionId, originalKey) {
  // Deselect previous option visually
  const question = examState.shuffledQuestions.find(q => q.id === questionId);
  question.options.forEach(opt => {
    const btn = document.getElementById(`opt-${questionId}-${opt.key}`);
    if (btn) btn.classList.remove("selected");
  });

  // Select new option
  const activeBtn = document.getElementById(`opt-${questionId}-${originalKey}`);
  if (activeBtn) activeBtn.classList.add("selected");

  // Save selected answer original key
  examState.answers[questionId] = originalKey;
  
  // Visual Feedback on Question Card (marked as answered)
  const qCard = document.getElementById(`q-card-${questionId}`);
  if (qCard) {
    qCard.style.borderColor = "var(--primary)";
    qCard.style.background = "rgba(37, 99, 235, 0.05)";
  }
}

// Update timer UI
function updateTimerUI() {
  const mins = Math.floor(examState.timeRemaining / 60);
  const secs = examState.timeRemaining % 60;
  
  const displayString = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  timerDisplay.innerText = displayString;

  if (examState.timeRemaining < 300) { // 5 minutes remaining
    timerBox.classList.add("warning");
  } else {
    timerBox.classList.remove("warning");
  }
}

// Anti-Cheat: Trigger warning modal
function triggerCheatWarning(reason) {
  if (!examState.isActive) return;

  examState.cheatWarnings++;
  cheatWarnCount.innerText = `${examState.cheatWarnings}/${examState.maxWarnings}`;

  if (examState.cheatWarnings >= examState.maxWarnings) {
    clearInterval(examState.timerInterval);
    examState.isActive = false;
    showToast(`BẠN ĐÃ VI PHẠM PHÒNG THI QUÁ BẤT KỲ GIỚI HẠN CHO PHÉP (${examState.cheatWarnings} lần). Hệ thống buộc phải tự động nộp bài thi của bạn.`, "danger", 6000);
    closeCheatModal();
    setTimeout(() => {
      submitExam(true);
    }, 2500);
  } else {
    // Show Warning Modal
    cheatModalTitle.innerText = "PHÁT HIỆN GIAN LẬN!";
    cheatModalDesc.innerHTML = `Hệ thống phát hiện vi phạm: <strong>"${reason}"</strong>.<br>Hành vi chuyển màn hình hoặc thoát Inspect đều bị cấm.<br>Vi phạm lần: <strong>${examState.cheatWarnings}/${examState.maxWarnings}</strong>. Quá số lần cho phép hệ thống sẽ tự nộp bài.`;
    cheatModalIcon.className = "modal-icon warning";
    cheatWarnCount.style.color = "var(--accent-rose)";
    cheatModal.classList.add("active");
  }
}

// Close Cheat Modal & Request Fullscreen
function closeCheatModal() {
  cheatModal.classList.remove("active");
  
  // Re-request fullscreen
  if (examState.isActive && !document.fullscreenElement) {
    examState.isFullscreenPending = true;
    document.documentElement.requestFullscreen().then(() => {
      examState.isFullscreenPending = false;
    }).catch(() => {
      examState.isFullscreenPending = false;
    });
  }
}

// Submit Exam
function submitExam(isCheated = false) {
  // Turn off clock
  clearInterval(examState.timerInterval);
  examState.isActive = false;

  // Release fullscreen
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(err => console.log(err));
  }

  // Calculate stats
  let scorePoints = 0;
  let correctCount = 0;
  const totalQuestions = examQuestions.length;

  examQuestions.forEach(q => {
    const studentChoice = examState.answers[q.id];
    if (studentChoice === q.correctAnswer) {
      correctCount++;
    }
  });

  // Calculate score on 10.0 scale (rounding to 2 decimals)
  scorePoints = Math.round((correctCount / totalQuestions) * 10 * 100) / 100;
  
  const timeSpentSecs = Math.round((Date.now() - examState.startTime) / 1000);
  const spentMins = Math.floor(timeSpentSecs / 60);
  const spentSecs = timeSpentSecs % 60;
  const timeSpentStr = `${spentMins.toString().padStart(2, "0")}:${spentSecs.toString().padStart(2, "0")}`;

  // If cheated and force-submitted, force score to 0 or tag it as suspicious
  const finalScore = isCheated ? 0 : scorePoints;

  // Save to Leaderboard
  saveLeaderboard(examState.studentName, examState.studentSchool, finalScore, timeSpentStr, isCheated);

  // Update Result UI
  resultScore.innerText = finalScore.toFixed(1);
  if (isCheated) {
    resultScore.innerText = "0.0 (HỦY)";
    resultScore.style.color = "var(--accent-rose)";
  } else {
    resultScore.style.color = "var(--accent-cyan)";
  }
  correctAnswersCount.innerText = correctCount;
  timeSpentDisplay.innerText = timeSpentStr;

  // Render Leaderboard Rows
  renderLeaderboardUI();



  // Hide Exam section, Show Result section
  examSection.style.display = "none";
  resultSection.style.display = "block";
}

// Save to LocalStorage Leaderboard
function saveLeaderboard(name, school, score, timeSpent, isCheated) {
  const currentLeaderboard = JSON.parse(localStorage.getItem("english_exam_leaderboard") || "[]");
  
  const newEntry = {
    name: name,
    school: school,
    score: score,
    timeSpent: timeSpent,
    timestamp: Date.now(),
    isCheated: isCheated
  };

  currentLeaderboard.push(newEntry);
  
  // Sort: 1. Score descending, 2. Time spent ascending, 3. Timestamp descending
  currentLeaderboard.sort((a, b) => {
    if (a.score !== b.score) {
      return b.score - a.score;
    }
    // Parse time to seconds for easy comparison
    const timeA = a.timeSpent.split(":").map(Number).reduce((acc, val) => acc * 60 + val, 0);
    const timeB = b.timeSpent.split(":").map(Number).reduce((acc, val) => acc * 60 + val, 0);
    return timeA - timeB;
  });

  localStorage.setItem("english_exam_leaderboard", JSON.stringify(currentLeaderboard));
}

// Render Leaderboard Rows
function renderLeaderboardUI() {
  const leaderboard = JSON.parse(localStorage.getItem("english_exam_leaderboard") || "[]");
  leaderboardRows.innerHTML = "";

  // Render top 10 rankings
  const top10 = leaderboard.slice(0, 10);
  
  if (top10.length === 0) {
    leaderboardRows.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">Chưa có xếp hạng nào được ghi nhận.</td></tr>`;
    return;
  }

  top10.forEach((item, index) => {
    const row = document.createElement("tr");
    
    // Add suspicious tag if cheated
    const nameDisplay = item.isCheated 
      ? `<span style="color: var(--accent-rose); font-style: italic;">[HỦY] ${item.name} (Gian lận)</span>`
      : item.name;

    const rankClass = index < 3 ? `rank-${index + 1}` : "";
    const rankContent = index < 3 
      ? `<span class="rank-badge ${rankClass}">${index + 1}</span>`
      : index + 1;

    row.innerHTML = `
      <td>${rankContent}</td>
      <td><strong>${nameDisplay}</strong></td>
      <td>${item.school}</td>
      <td style="font-weight: 700; color: ${item.isCheated ? 'var(--accent-rose)' : 'var(--accent-cyan)'}">${item.score.toFixed(1)}</td>
      <td>${item.timeSpent}</td>
    `;
    leaderboardRows.appendChild(row);
  });
}



// Reset Exam
function resetExam() {
  examState.isActive = false;
  examState.cheatWarnings = 0;
  examState.answers = {};
  
  // Clear timer
  if (examState.timerInterval) {
    clearInterval(examState.timerInterval);
  }

  // Clear inputs
  document.getElementById("student-name").value = "";
  document.getElementById("student-school").value = "";

  // Switch display
  authSection.style.display = "flex";
  examSection.style.display = "none";
  resultSection.style.display = "none";
}

// Show a custom Toast notification warning using HTML, CSS, and JS
function showToast(message, type = "info", duration = 4000) {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `custom-toast toast-${type}`;
  
  let iconSVG = "";
  if (type === "error" || type === "danger") {
    iconSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-rose)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
  } else if (type === "warning") {
    iconSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-amber)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
  } else if (type === "success") {
    iconSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
  } else {
    iconSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
  }

  toast.innerHTML = `
    <span class="toast-icon">${iconSVG}</span>
    <span class="toast-text">${message}</span>
  `;

  container.appendChild(toast);
  
  // Trigger transition
  setTimeout(() => {
    toast.classList.add("show");
  }, 10);

  // Auto remove
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);
}

// Check if device is mobile or has small screen and display overlay
function checkMobileDevice() {
  const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const isSmallScreen = window.innerWidth < 1024;
  
  const overlay = document.getElementById("mobile-block-overlay");
  if (isMobileUA || isSmallScreen) {
    overlay.style.display = "flex";
    // Trigger reflow to force animation transition from display block
    void overlay.offsetWidth;
    overlay.classList.add("active");
    
    if (examState.isActive) {
      clearInterval(examState.timerInterval);
      examState.isActive = false;
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(err => console.log(err));
      }
    }
    return true;
  } else {
    overlay.classList.remove("active");
    overlay.style.display = "none";
    return false;
  }
}
