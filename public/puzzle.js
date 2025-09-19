// --- хелпер ---
function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"']/g, function (m) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]);
    });
}





function getCsrfToken() {
    const meta = document.querySelector("meta[name='csrf-token']");
    return meta ? meta.getAttribute("content") : "";
}





// -------------------------
// ЛОГИКА ПЯТНАШЕК
// -------------------------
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
    let html = '<table border="1" cellspacing="0" cellpadding="10">';
    for (let r = 0; r < 4; r++) {
        html += '<tr>';
        for (let c = 0; c < 4; c++) {
            const val = puzzle[r][c];
            if (val !== null) {
                html += `<td onclick="moveTile(${r},${c})">${val}</td>`;
            } else {
                html += `<td></td>`;
            }
        }
        html += '</tr>';
    }
    html += '</table>';
    container.innerHTML = html;
}


function moveTile(r, c) {
    if ((Math.abs(empty.row - r) + Math.abs(empty.col - c)) === 1) {
        puzzle[empty.row][empty.col] = puzzle[r][c];
        puzzle[r][c] = null;
        empty = { row: r, col: c };
        moves++;
        document.getElementById('moves').textContent = moves;
        drawPuzzle();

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



// --- инициализация ---
document.addEventListener('DOMContentLoaded', function () {
    initPuzzle();



});
