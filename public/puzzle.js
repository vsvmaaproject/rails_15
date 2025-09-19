document.addEventListener("DOMContentLoaded", () => {
    const puzzle = document.getElementById("puzzle");
    let tiles = [...Array(15).keys()].map(x => x + 1);
    tiles.push(null);

    function render() {
        puzzle.innerHTML = "";
        puzzle.style.display = "grid";
        puzzle.style.gridTemplateColumns = "repeat(4, 60px)";
        puzzle.style.gridGap = "5px";

        tiles.forEach((num, idx) => {
            const cell = document.createElement("div");
            cell.style.width = "60px";
            cell.style.height = "60px";
            cell.style.border = "1px solid #000";
            cell.style.display = "flex";
            cell.style.alignItems = "center";
            cell.style.justifyContent = "center";
            cell.dataset.index = idx;

            if (num) {
                cell.textContent = num;
                cell.addEventListener("click", () => move(idx));
            }
            puzzle.appendChild(cell);
        });
    }

    function move(idx) {
        const emptyIdx = tiles.indexOf(null);
        const validMoves = [idx - 1, idx + 1, idx - 4, idx + 4];
        if (validMoves.includes(emptyIdx)) {
            [tiles[idx], tiles[emptyIdx]] = [tiles[emptyIdx], tiles[idx]];
            render();
        }
    }

    render();
});
