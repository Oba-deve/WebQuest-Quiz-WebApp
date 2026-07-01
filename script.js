const questions = [
    {
        question: "Which HTML tag is used to define an internal style sheet?",
        options: ["<script>", "<style>", "<css>", "<link>"],
        answer: 1
    },
    {
        question: "Which property is used to change the background color in CSS?",
        options: ["color", "bgcolor", "background-color", "canvas-color"],
        answer: 2
    },
    {
        question: "How do you write 'Hello World' in an alert box using JavaScript?",
        options: ["msg('Hello World')", "alert('Hello World')", "msgBox('Hello World')", "console.log('Hello World')"],
        answer: 1
    },
    {
        question: "Which HTML attribute is used to define inline styles?",
        options: ["class", "font", "styles", "style"],
        answer: 3
    },
    {
        question: "How do you create a function in JavaScript?",
        options: ["function myFunction()", "function:myFunction()", "function = myFunction()", "create myFunction()"],
        answer: 0
    },
    {
        question: "Which CSS property controls the text size?",
        options: ["font-style", "text-size", "font-size", "text-style"],
        answer: 2
    },
    {
        question: "What is the correct way to write a JavaScript array?",
        options: ["var colors = 1 = ('red'), 2 = ('green')", "var colors = ['red', 'green', 'blue']", "var colors = (1:'red', 2:'green')", "var colors = 'red', 'green', 'blue'"],
        answer: 1
    },
    {
        question: "Which tag is used to create a hyperlink in HTML?",
        options: ["<link>", "<a>", "<href>", "<url>"],
        answer: 1
    },
    {
        question: "How do you add a background color for all <h1> elements in CSS?",
        options: ["all.h1 {background-color: #FFFFFF;}", "h1.all {background-color: #FFFFFF;}", "h1 {background-color: #FFFFFF;}", "header1 {background-color: #FFFFFF;}"],
        answer: 2
    },
    {
        question: "How does a FOR loop start in JavaScript?",
        options: ["for (i <= 5; i++)", "for i = 1 to 5", "for (i = 0; i <= 5; i++)", "for (i = 0; i <= 5)"],
        answer: 2
    }
];

let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft = 15;
let canAnswer = true;

const questionEl = document.getElementById('question');
const optionsContainer = document.getElementById('options-container');
const timerBar = document.getElementById('timer-bar');
const timerText = document.getElementById('timer-text');
const progressText = document.getElementById('progress-text');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');
const finalScoreEl = document.getElementById('final-score');
const scoreRing = document.getElementById('score-ring');
const feedbackMsgEl = document.getElementById('feedback-msg');
const restartBtn = document.getElementById('restart-btn');

// Checkmark and Cross Icons for premium feedback
const checkIcon = `
<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-500 animate-[fadeInScale_0.2s_ease-out_forwards]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
</svg>`;

const crossIcon = `
<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-red-500 animate-[fadeInScale_0.2s_ease-out_forwards]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
</svg>`;

function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    quizScreen.classList.remove('hidden');
    resultScreen.classList.add('hidden');
    
    // Reset SVG progress ring
    scoreRing.style.strokeDashoffset = 339.3;
    
    showQuestion();
}

function showQuestion() {
    canAnswer = true;
    const q = questions[currentQuestionIndex];
    
    // Fade out / Fade in animation for text
    questionEl.classList.remove('animate-fade-in');
    void questionEl.offsetWidth; // Force reflow
    questionEl.innerText = q.question;
    questionEl.classList.add('animate-fade-in');
    
    progressText.innerText = `Question ${currentQuestionIndex + 1} of ${questions.length}`;

    optionsContainer.innerHTML = '';
    q.options.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option-btn w-full flex items-center justify-between p-4 rounded-2xl border-2 border-slate-100 hover:border-emerald-500 hover:bg-emerald-50/20 bg-white font-medium text-slate-700 transition-all duration-200 focus:outline-none animate-[fadeInScale_0.3s_ease-out_forwards]';
        button.style.animationDelay = `${index * 0.05}s`;
        
        button.innerHTML = `<span class="text-left">${escapeHtml(option)}</span>`;
        button.onclick = () => selectOption(index, button);
        optionsContainer.appendChild(button);
    });

    startTimer();
}

function startTimer() {
    clearInterval(timer);
    timeLeft = 15;
    updateTimerBar();

    timer = setInterval(() => {
        timeLeft--;
        updateTimerBar();
        if (timeLeft <= 0) {
            clearInterval(timer);
            autoSubmit();
        }
    }, 1000);
}

function updateTimerBar() {
    const percentage = (timeLeft / 15) * 100;
    timerBar.style.width = `${percentage}%`;
    timerText.innerText = `${timeLeft}s LEFT`;

    // Dynamic timer coloring based on time remaining
    if (timeLeft <= 5) {
        timerBar.style.backgroundImage = 'linear-gradient(to right, #F87171, #EF4444)'; // Red
        timerText.className = 'text-xs font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-full animate-pulse';
    } else if (timeLeft <= 10) {
        timerBar.style.backgroundImage = 'linear-gradient(to right, #FBBF24, #F59E0B)'; // Orange
        timerText.className = 'text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full';
    } else {
        timerBar.style.backgroundImage = 'linear-gradient(to right, #34D399, #10B981)'; // Green
        timerText.className = 'text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full';
    }
}

function selectOption(index, button) {
    if (!canAnswer) return;
    canAnswer = false;
    clearInterval(timer);

    const correctIndex = questions[currentQuestionIndex].answer;
    const allButtons = optionsContainer.querySelectorAll('.option-btn');

    // Disable all options
    allButtons.forEach(btn => btn.disabled = true);

    if (index === correctIndex) {
        score++;
        button.classList.add('correct-answer');
        button.innerHTML += checkIcon;
    } else {
        button.classList.add('wrong-answer');
        button.innerHTML += crossIcon;
        // Highlight correct answer
        allButtons[correctIndex].classList.add('correct-answer');
        allButtons[correctIndex].innerHTML += checkIcon;
    }

    setTimeout(() => {
        nextQuestion();
    }, 1500);
}

function autoSubmit() {
    if (!canAnswer) return;
    canAnswer = false;

    const correctIndex = questions[currentQuestionIndex].answer;
    const allButtons = optionsContainer.querySelectorAll('.option-btn');

    // Disable all options
    allButtons.forEach(btn => btn.disabled = true);

    // Highlight correct answer
    allButtons[correctIndex].classList.add('correct-answer');
    allButtons[correctIndex].innerHTML += checkIcon;

    setTimeout(() => {
        nextQuestion();
    }, 1500);
}

function nextQuestion() {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        showQuestion();
    } else {
        showResults();
    }
}

function showResults() {
    quizScreen.classList.add('hidden');
    resultScreen.classList.remove('hidden');

    const percentage = (score / questions.length) * 100;
    const circumference = 339.3;

    // Animate SVG score progress ring
    setTimeout(() => {
        scoreRing.style.strokeDashoffset = circumference - (percentage / 100) * circumference;
    }, 100);

    // Count up animation
    let count = 0;
    const duration = 1000;
    const increment = percentage / (duration / 16);

    const counter = setInterval(() => {
        count += increment;
        if (count >= percentage) {
            finalScoreEl.innerText = `${Math.round(percentage)}%`;
            clearInterval(counter);
        } else {
            finalScoreEl.innerText = `${Math.round(count)}%`;
        }
    }, 16);

    // Score based visual feedbacks and confetti
    if (percentage >= 70) {
        feedbackMsgEl.innerText = "Excellent! You're a Web Master! 🏆";
        feedbackMsgEl.className = "text-lg font-bold text-emerald-600 bg-emerald-50 inline-block px-6 py-2.5 rounded-2xl border border-emerald-100 shadow-sm";
        triggerConfetti();
    } else if (percentage >= 50) {
        feedbackMsgEl.innerText = "Good job! Keep practicing. 👍";
        feedbackMsgEl.className = "text-lg font-semibold text-amber-600 bg-amber-50 inline-block px-6 py-2.5 rounded-2xl border border-amber-100 shadow-sm";
    } else {
        feedbackMsgEl.innerText = "Keep learning, you'll get there! 📚";
        feedbackMsgEl.className = "text-lg font-medium text-slate-500 bg-slate-50 inline-block px-6 py-2.5 rounded-2xl border border-slate-100 shadow-sm";
    }
}

function triggerConfetti() {
    const duration = 2.5 * 1000;
    const end = Date.now() + duration;

    (function frame() {
        confetti({
            particleCount: 3,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.8 }
        });
        confetti({
            particleCount: 3,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.8 }
        });

        if (Date.now() < end) {
            requestAnimationFrame(frame);
        }
    }());
}

function restartQuiz() {
    startQuiz();
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Attach event listener programmatically
restartBtn.addEventListener('click', restartQuiz);

// Start on load
window.onload = startQuiz;
