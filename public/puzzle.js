
function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"']/g, function (m) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]);
    });
}

// загрузка топа
async function loadTop() {
    try {
        const resp = await fetch('/scores.json', { credentials: 'same-origin' });
        if (!resp.ok) return;
        const data = await resp.json();
        const tbody = document.querySelector('#top tbody');
        if (!tbody) return;
        tbody.innerHTML = '';
        data.forEach((s, i) => {
            const tr = document.createElement('tr');
            const name = (s.user && (s.user.name || s.user.email)) || '—';
            const min = String(Math.floor(s.time_ms / 60)).padStart(2, '0');
            const sec = String(s.time_ms % 60).padStart(2, '0');
            tr.innerHTML = `<td>${i + 1}</td><td>${escapeHtml(name)}</td><td>${min}:${sec}</td><td>${s.moves}</td>`;
            tbody.appendChild(tr);
        });
    } catch (e) {
        console.error('Ошибка загрузки топ-10:', e);
    }
}

// отправка очков
function sendScoreToServer(diffSec, moves) {
    fetch('/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
            score: {
                time_ms: diffSec, // сохраняем в секундах
                moves: moves
            }
        })
    })
        .then(r => r.json())
        .then(json => {
            if (json && json.ok) {
                loadTop();
            } else {
                console.error('Ошибка сохранения:', json);
            }
        })
        .catch(err => console.error('Ошибка отправки результата:', err));
}

function getCsrfToken() {
    const meta = document.querySelector("meta[name='csrf-token']");
    return meta ? meta.getAttribute("content") : "";
}


function sendScoreToServer(time, moves) {
    fetch("/scores", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-CSRF-Token": getCsrfToken()
        },
        body: JSON.stringify({ score: { time_ms: time, moves: moves } })
    })
        .then(response => response.json())
        .then(data => console.log("Результат сохранён:", data))
        .catch(err => console.error("Ошибка отправки результата:", err));
}



// ЛОГИКА ПЯТНАШЕК

let puzzle = []; // массив 4x4
let empty = { row: 3, col: 3 };
let moves = 0;
let startTime = null;
let timerInterval = null;

function initPuzzle() {
    puzzle = [];
    let nums = [];
    for (let i = 1; i <= 15; i++) nums.push(i);
    nums.push(null);

    for (let r = 0; r < 4; r++) {
        let row = [];
        for (let c = 0; c < 4; c++) {
            const val = nums[r * 4 + c];
            row.push(val);
            if (val === null) empty = { row: r, col: c };
        }
        puzzle.push(row);
    }

    moves = 0;
    document.getElementById('moves').textContent = moves;
    document.getElementById('timer').textContent = "00:00";
    document.getElementById('result').textContent = "";
    drawPuzzle();
}

function drawPuzzle() {
    const container = document.getElementById('puzzle');
    container.innerHTML = '';

    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
            const val = puzzle[r][c];
            const div = document.createElement('div');
            if (val !== null) {
                div.textContent = val;
                div.className = 'tile';
                div.addEventListener('click', () => moveTile(r, c));
            } else {
                div.className = 'tile empty';
            }
            container.appendChild(div);
        }
    }
}

function moveTile(r, c) {
    if ((Math.abs(empty.row - r) + Math.abs(empty.col - c)) === 1) {
        puzzle[empty.row][empty.col] = puzzle[r][c];
        puzzle[r][c] = null;
        empty = { row: r, col: c };
        moves++;
        document.getElementById('moves').textContent = moves;
        drawPuzzle();
        checkWin();
    }
}

function shuffle() {
    for (let i = 0; i < 200; i++) {
        const dirs = [
            { dr: -1, dc: 0 },
            { dr: 1, dc: 0 },
            { dr: 0, dc: -1 },
            { dr: 0, dc: 1 }
        ];
        const rand = dirs[Math.floor(Math.random() * dirs.length)];
        const nr = empty.row + rand.dr;
        const nc = empty.col + rand.dc;
        if (nr >= 0 && nr < 4 && nc >= 0 && nc < 4) {
            moveTile(nr, nc);
        }
    }
    moves = 0;
    document.getElementById('moves').textContent = moves;
}

function startGame() {
    startTime = Date.now();
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    if (!startTime) return;
    const diffSec = Math.floor((Date.now() - startTime) / 1000);
    const min = String(Math.floor(diffSec / 60)).padStart(2, '0');
    const sec = String(diffSec % 60).padStart(2, '0');
    document.getElementById('timer').textContent = `${min}:${sec}`;
}

function checkWin() {
    let correct = true;
    let count = 1;
    for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
            if (r === 3 && c === 3) continue;
            if (puzzle[r][c] !== count) {
                correct = false;
                break;
            }
            count++;
        }
    }
    if (correct) {
        clearInterval(timerInterval);
        const diffSec = Math.floor((Date.now() - startTime) / 1000); // секунды
        const min = String(Math.floor(diffSec / 60)).padStart(2, '0');
        const sec = String(diffSec % 60).padStart(2, '0');

        const el = document.getElementById('result');
        el.textContent = `Победа! Время ${min}:${sec}, шагов ${moves}`;

        sendScoreToServer(diffSec, moves); // отправляем число
    }
}

// загрузка пользователя
async function loadCurrentUser() {
    try {
        const resp = await fetch('/current_user', { credentials: 'same-origin' });
        if (!resp.ok) return;
        const json = await resp.json();
        if (json.ok) {
            const name = json.name || json.email;
            document.getElementById('user-greeting').textContent = `Привет, ${name} (${json.email})`;
        } else {
            document.getElementById('user-greeting').textContent = '';
        }
    } catch (e) {
        console.error('Ошибка получения current_user:', e);
    }
}

// инициализация
document.addEventListener('DOMContentLoaded', function () {
    loadCurrentUser();
    loadTop();
    initPuzzle();



});
