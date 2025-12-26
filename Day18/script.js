const RANDOM_QUOTE_URL = 'https://api.quotable.io/random';
const quoteDisplayElement = document.getElementById('quote-display');
const quoteInputElement = document.getElementById('quote-input');
const timerElement = document.getElementById('timer');
const wpmElement = document.getElementById('wpm');
const accuracyElement = document.getElementById('accuracy');
const resetBtn = document.getElementById('reset-btn');

let timer = 60;
let interval = null;
let isStarted = false;
let totalChars = 0;
let errors = 0;

// 1. Fetch and Prepare the Quote
async function renderNewQuote() {
    // Note: If the API is down, you can use a fallback array of strings
    const quote = "The quick brown fox jumps over the lazy dog. Programming is the art of algorithm design and the craft of debugging code.";
    
    quoteDisplayElement.innerHTML = '';
    quote.split('').forEach(character => {
        const characterSpan = document.createElement('span');
        characterSpan.innerText = character;
        quoteDisplayElement.appendChild(characterSpan);
    });
    quoteInputElement.value = null;
}

// 2. Handle Typing Input
quoteInputElement.addEventListener('input', () => {
    if (!isStarted) startTimer();

    const arrayQuote = quoteDisplayElement.querySelectorAll('span');
    const arrayValue = quoteInputElement.value.split('');
    
    errors = 0;
    totalChars = arrayValue.length;

    arrayQuote.forEach((characterSpan, index) => {
        const character = arrayValue[index];
        
        // Remove 'current' underline from previous
        characterSpan.classList.remove('current');

        if (character == null) {
            characterSpan.classList.remove('correct');
            characterSpan.classList.remove('incorrect');
        } else if (character === characterSpan.innerText) {
            characterSpan.classList.add('correct');
            characterSpan.classList.remove('incorrect');
        } else {
            characterSpan.classList.remove('correct');
            characterSpan.classList.add('incorrect');
            errors++;
        }
    });

    // Mark current character to type
    if (arrayValue.length < arrayQuote.length) {
        arrayQuote[arrayValue.length].classList.add('current');
    }

    calculateStats();
});

// 3. Stats Calculation
function calculateStats() {
    // Accuracy
    const acc = totalChars > 0 ? Math.round(((totalChars - errors) / totalChars) * 100) : 100;
    accuracyElement.innerText = `${acc}%`;

    // WPM: (Standard is 5 chars = 1 word)
    const timeElapsed = (60 - timer) / 60; // in minutes
    if (timeElapsed > 0) {
        const wpm = Math.round((totalChars / 5) / timeElapsed);
        wpmElement.innerText = wpm;
    }
}

// 4. Timer Logic
function startTimer() {
    isStarted = true;
    interval = setInterval(() => {
        timer--;
        timerElement.innerText = timer + 's';
        calculateStats();
        if (timer === 0) stopTest();
    }, 1000);
}

function stopTest() {
    clearInterval(interval);
    quoteInputElement.disabled = true;
    alert(`Time's up! Final WPM: ${wpmElement.innerText}`);
}

function resetTest() {
    clearInterval(interval);
    timer = 60;
    isStarted = false;
    errors = 0;
    totalChars = 0;
    timerElement.innerText = '60s';
    wpmElement.innerText = '0';
    accuracyElement.innerText = '100%';
    quoteInputElement.disabled = false;
    renderNewQuote();
}

// Ensure the invisible input is always ready for typing
document.addEventListener('click', () => quoteInputElement.focus());
resetBtn.addEventListener('click', resetTest);

// Initialize
renderNewQuote();