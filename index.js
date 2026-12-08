const defaultScreen = document.querySelector('#defaultScreen')
const startScreen = document.querySelector('#startScreen')
const rules = document.querySelector('#rules')
const load = document.querySelector('#load')
const newGame = document.querySelector('#newGameScreen')
const noSavedGame = document.querySelector('#noSavedGame')
const noLeaderBoard = document.querySelector('#noLeaderBoard')
const playerNameInput = document.querySelector('#playerName')
const startGameButton = document.querySelector('button[name="startGame"]')
const form = document.querySelector('form')
const leaderBoard = document.querySelector('#leaderBoard')
const loadedGames = document.querySelector('#loadedGames')
const leaderBoards = document.querySelector('#boards')
const gameScreen = document.querySelector('#gameScreen')
const gameSpaceEasy = document.querySelector('#gameSpaceEasy')
const gameSpaceMedium = document.querySelector('#gameSpaceMedium')
const gameSpaceHard = document.querySelector('#gameSpaceHard')
const gameSpacePlayerName = document.querySelector('#gameSpacePlayerName')
const gameSpaceDifficulty = document.querySelector('#gameSpaceDifficulty')
const showTime = document.querySelector('#showTime')
const saveGameButton = document.querySelector('button[name="saveGame"]')
const returnToMainMenuButton = document.querySelector('button[name="returnToMainMenu"]')
const winMessage = document.querySelector('#winMessage')
const winText = document.querySelector('#winText')

let playerName = ""
let difficulty = ""
let gameBoardEasy = []
let gameBoardMedium = []
let gameBoardHard = []
let timer = null
let seconds = 0
let gameOver = false
let isDragging = false
let dragState = 0

startScreen.addEventListener("click", show)
startGameButton.addEventListener("click", startGame)

function formatTime(sec) {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s)
}

function startTimer() {
    clearInterval(timer)
    showTime.innerHTML = "Idő: " + formatTime(seconds)
    timer = setInterval(() => {
        seconds++
        showTime.innerHTML = "Idő: " + formatTime(seconds)
    }, 1000)
}

function defaultScreenLoad() {
    clearInterval(timer)
    gameScreen.classList.add("hidden")
    gameSpaceEasy.classList.add("hidden")
    gameSpaceMedium.classList.add("hidden")
    gameSpaceHard.classList.add("hidden")
    newGame.classList.add("hidden")
    rules.classList.add("hidden")
    load.classList.add("hidden")
    leaderBoard.classList.add("hidden")
    winMessage.classList.add("hidden")
    playerNameInput.value = ""
    defaultScreen.classList.remove("hidden")
}

function show(e) {
    if (e.target.matches("button")) {
        newGame.classList.add("hidden")
        rules.classList.add("hidden")
        load.classList.add("hidden")
        leaderBoard.classList.add("hidden")

        switch (e.target.name) {
            case "startNewGame":
                newGame.classList.toggle("hidden")
                break
            case "loadGame":
                loadGames()
                load.classList.toggle("hidden")
                break
            case "leaderBoard":
                loadLeaderBoard()
                leaderBoard.classList.toggle("hidden")
                break
            case "gameRules":
                rules.classList.toggle("hidden")
                break
            default:
                break
        }
    }
}

function loadLeaderBoard() {
    const list = JSON.parse(localStorage.getItem("leaderboard") || "[]")
    if (list.length > 0) {
        noLeaderBoard.classList.add("hidden")
        leaderBoards.classList.remove("hidden")
        const easyOl = document.querySelector('#easyLeaderBoard ol')
        const mediumOl = document.querySelector('#mediumLeaderBoard ol')
        const hardOl = document.querySelector('#hardLeaderBoard ol')
        easyOl.innerHTML = ""
        mediumOl.innerHTML = ""
        hardOl.innerHTML = ""
        list.sort((a, b) => a.seconds - b.seconds)
        for (let i = 0; i < list.length; i++) {
            const item = list[i]
            const li = document.createElement("li")
            li.innerHTML = item.playerName + " - " + formatTime(item.seconds)
            if (item.difficulty === "easy") easyOl.appendChild(li)
            if (item.difficulty === "medium") mediumOl.appendChild(li)
            if (item.difficulty === "hard") hardOl.appendChild(li)
        }
    } else {
        noLeaderBoard.classList.remove("hidden")
        leaderBoards.classList.add("hidden")
    }
}

function loadGames() {
    const saves = JSON.parse(localStorage.getItem("savedGames") || "[]")
    loadedGames.innerHTML = ""
    if (saves.length > 0) {
        noSavedGame.classList.add("hidden")
        loadedGames.classList.remove("hidden")
        for (let i = 0; i < saves.length; i++) {
            const save = saves[i]
            const btn = document.createElement("button")
            btn.type = "button"
            let diffText = "Könnyű"
            if (save.difficulty === "medium") diffText = "Közepes"
            if (save.difficulty === "hard") diffText = "Nehéz"
            btn.innerHTML = save.playerName + " - " + diffText
            btn.addEventListener("click", () => {
                continueSavedGame(i)
            })
            loadedGames.appendChild(btn)
        }
    } else {
        noSavedGame.classList.remove("hidden")
        loadedGames.classList.add("hidden")
    }
}

function continueSavedGame(index) {
    const saves = JSON.parse(localStorage.getItem("savedGames") || "[]")
    const save = saves[index]
    if (!save) return

    playerName = save.playerName
    difficulty = save.difficulty
    seconds = save.seconds
    gameOver = false

    defaultScreen.classList.add("hidden")
    gameScreen.classList.remove("hidden")
    winMessage.classList.add("hidden")
    gameSpaceEasy.classList.add("hidden")
    gameSpaceMedium.classList.add("hidden")
    gameSpaceHard.classList.add("hidden")

    gameSpacePlayerName.innerHTML = "Játékos: " + playerName

    if (difficulty === "easy") {
        gameSpaceDifficulty.innerHTML = "Nehézség: Könnyű"
        gameBoardEasy = save.board
        gameSpaceEasy.classList.remove("hidden")
        drawSavedBoard(gameSpaceEasy, gameBoardEasy)
    } else if (difficulty === "medium") {
        gameSpaceDifficulty.innerHTML = "Nehézség: Közepes"
        gameBoardMedium = save.board
        gameSpaceMedium.classList.remove("hidden")
        drawSavedBoard(gameSpaceMedium, gameBoardMedium)
    } else if (difficulty === "hard") {
        gameSpaceDifficulty.innerHTML = "Nehézség: Nehéz"
        gameBoardHard = save.board
        gameSpaceHard.classList.remove("hidden")
        drawSavedBoard(gameSpaceHard, gameBoardHard)
    }
    startTimer()
}

function drawSavedBoard(gameSpace, gameBoard) {
    gameSpace.innerHTML = ""
    for (let r = 0; r < gameBoard.length; r++) {
        for (let c = 0; c < gameBoard[0].length; c++) {
            const val = gameBoard[r][c]
            let imgSrc = "imgs/house0.png"
            let cls = ""
            if (val > 0) {
                imgSrc = `imgs/house${val}.png`
            } else if (val === -1) {
                imgSrc = "imgs/house-1.png"
                cls = "wall"
            } else if (val === -2) {
                imgSrc = "imgs/house0.png"
                cls = "estate"
            }
            gameSpace.innerHTML += `<img src="${imgSrc}" class="${cls}" data-row="${r}" data-col="${c}">`
        }
    }
    checkBoard(gameSpace, gameBoard)
}

function startGame() {
    playerName = playerNameInput.value.trim()
    difficulty = form.elements['gameDifficulty'].value
    if (playerName === "" || difficulty === "") {
        playerNameInput.placeholder = "Adj meg egy nevet és válassz egy nehézséget!"
        playerNameInput.value = ""
    } else {
        seconds = 0
        gameOver = false
        winMessage.classList.add("hidden")
        gameScreen.classList.remove("hidden")
        defaultScreen.classList.add("hidden")
        switch (difficulty) {
            case "easy":
                gameSpaceEasy.classList.remove("hidden")
                gameEasy()
                break
            case "medium":
                gameSpaceMedium.classList.remove("hidden")
                gameMedium()
                break
            case "hard":
                gameSpaceHard.classList.remove("hidden")
                gameHard()
                break
            default:
                break
        }
        gameSpacePlayerName.innerHTML = "Játékos: " + playerName
        startTimer()
    }
}

function changeBoard(gameSpace, gameBoard, row, col, change) {
    const cellImg = gameSpace.querySelector(`img[data-row="${row}"][data-col="${col}"]`)
    gameBoard[row][col] = change
    cellImg.src = `imgs/house${change}.png`
}

function gameEasy() {
    gameSpaceDifficulty.innerHTML = "Nehézség: Könnyű"
    gameSpaceEasy.innerHTML = ""
    gameBoardEasy = []
    for (let r = 0; r < 5; r++) {
        let row = []
        for (let c = 0; c < 5; c++) {
            row.push(0)
            gameSpaceEasy.innerHTML += `<img src="imgs/house0.png" data-row="${r}" data-col="${c}">`
        }
        gameBoardEasy.push(row)
    }
    changeBoard(gameSpaceEasy, gameBoardEasy, 0, 0, 1)
    changeBoard(gameSpaceEasy, gameBoardEasy, 0, 2, 5)
    changeBoard(gameSpaceEasy, gameBoardEasy, 2, 1, 1)
    changeBoard(gameSpaceEasy, gameBoardEasy, 3, 3, 5)
    changeBoard(gameSpaceEasy, gameBoardEasy, 4, 0, 1)
}

function gameMedium() {
    gameSpaceDifficulty.innerHTML = "Nehézség: Közepes"
    gameSpaceMedium.innerHTML = ""
    gameBoardMedium = []
    for (let r = 0; r < 7; r++) {
        let row = []
        for (let c = 0; c < 7; c++) {
            row.push(0)
            gameSpaceMedium.innerHTML += `<img src="imgs/house0.png" data-row="${r}" data-col="${c}">`
        }
        gameBoardMedium.push(row)
    }
    changeBoard(gameSpaceMedium, gameBoardMedium, 0, 0, 12)
    changeBoard(gameSpaceMedium, gameBoardMedium, 0, 6, 4)
    changeBoard(gameSpaceMedium, gameBoardMedium, 3, 0, 1)
    changeBoard(gameSpaceMedium, gameBoardMedium, 3, 2, 1)
    changeBoard(gameSpaceMedium, gameBoardMedium, 5, 0, 7)
    changeBoard(gameSpaceMedium, gameBoardMedium, 5, 5, 3)
}

function gameHard() {
    gameSpaceDifficulty.innerHTML = "Nehézség: Nehéz"
    gameSpaceHard.innerHTML = ""
    gameBoardHard = []
    for (let r = 0; r < 10; r++) {
        let row = []
        for (let c = 0; c < 10; c++) {
            row.push(0)
            gameSpaceHard.innerHTML += `<img src="imgs/house0.png" data-row="${r}" data-col="${c}">`
        }
        gameBoardHard.push(row)
    }
    changeBoard(gameSpaceHard, gameBoardHard, 0, 0, 12)
    changeBoard(gameSpaceHard, gameBoardHard, 0, 7, 7)
    changeBoard(gameSpaceHard, gameBoardHard, 2, 4, 2)
    changeBoard(gameSpaceHard, gameBoardHard, 4, 0, 5)
    changeBoard(gameSpaceHard, gameBoardHard, 4, 4, 1)
    changeBoard(gameSpaceHard, gameBoardHard, 4, 6, 2)
    changeBoard(gameSpaceHard, gameBoardHard, 4, 9, 1)
    changeBoard(gameSpaceHard, gameBoardHard, 6, 4, 1)
    changeBoard(gameSpaceHard, gameBoardHard, 6, 6, 1)
    changeBoard(gameSpaceHard, gameBoardHard, 6, 8, 1)
    changeBoard(gameSpaceHard, gameBoardHard, 7, 0, 13)
    changeBoard(gameSpaceHard, gameBoardHard, 7, 5, 1)
    changeBoard(gameSpaceHard, gameBoardHard, 8, 7, 4)
}

function getCurrentBoard() {
    if (difficulty === "easy") return gameBoardEasy
    if (difficulty === "medium") return gameBoardMedium
    if (difficulty === "hard") return gameBoardHard
    return gameBoardEasy
}

returnToMainMenuButton.addEventListener("click", () => {
    defaultScreenLoad()
})

saveGameButton.addEventListener("click", () => {
    if (gameOver) return
    const currentBoard = getCurrentBoard()
    const saves = JSON.parse(localStorage.getItem("savedGames") || "[]")
    let existingIndex = -1
    for (let i = 0; i < saves.length; i++) {
        if (saves[i].playerName === playerName && saves[i].difficulty === difficulty) {
            existingIndex = i
        }
    }
    const saveObj = {
        playerName: playerName,
        difficulty: difficulty,
        board: currentBoard,
        seconds: seconds
    }
    if (existingIndex !== -1) {
        saves[existingIndex] = saveObj
    } else {
        saves.push(saveObj)
    }
    localStorage.setItem("savedGames", JSON.stringify(saves))
})

function createVisited(rows, cols) {
    const visited = []
    for (let r = 0; r < rows; r++) {
        let row = []
        for (let c = 0; c < cols; c++) {
            row.push(false)
        }
        visited.push(row)
    }
    return visited
}

function getNeighbors(r, c, rows, cols) {
    const list = []
    if (r > 0) list.push([r - 1, c])
    if (r < rows - 1) list.push([r + 1, c])
    if (c > 0) list.push([r, c - 1])
    if (c < cols - 1) list.push([r, c + 1])
    return list
}

function markIllegal(gameSpace, r, c) {
    const cellImg = gameSpace.querySelector(`img[data-row="${r}"][data-col="${c}"]`)
    if (cellImg) {
        cellImg.classList.add('illegalWall')
    }
}

function checkBoard(gameSpace, gameBoard) {
    const allImgs = gameSpace.querySelectorAll('img')
    for (let i = 0; i < allImgs.length; i++) {
        allImgs[i].classList.remove('illegalWall')
    }

    const rows = gameBoard.length
    const cols = gameBoard[0].length
    let hasError = false

    for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
            if (
                gameBoard[r][c] === -1 &&
                gameBoard[r][c + 1] === -1 &&
                gameBoard[r + 1][c] === -1 &&
                gameBoard[r + 1][c + 1] === -1
            ) {
                hasError = true
                markIllegal(gameSpace, r, c)
                markIllegal(gameSpace, r, c + 1)
                markIllegal(gameSpace, r + 1, c)
                markIllegal(gameSpace, r + 1, c + 1)
            }
        }
    }

    const visited1 = createVisited(rows, cols)
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (gameBoard[r][c] !== -1 && !visited1[r][c]) {
                const q = [[r, c]]
                visited1[r][c] = true
                const cells = []
                let houseSum = 0
                let houseCount = 0

                while (q.length > 0) {
                    const curr = q.shift()
                    const cr = curr[0]
                    const cc = curr[1]
                    cells.push([cr, cc])
                    if (gameBoard[cr][cc] > 0) {
                        houseSum += gameBoard[cr][cc]
                        houseCount++
                    }
                    const neighbors = getNeighbors(cr, cc, rows, cols)
                    for (let i = 0; i < neighbors.length; i++) {
                        const nr = neighbors[i][0]
                        const nc = neighbors[i][1]
                        if (!visited1[nr][nc] && gameBoard[nr][nc] !== -1) {
                            visited1[nr][nc] = true
                            q.push([nr, nc])
                        }
                    }
                }

                if (houseCount > 0 && cells.length < houseSum) {
                    hasError = true
                    for (let i = 0; i < cells.length; i++) {
                        markIllegal(gameSpace, cells[i][0], cells[i][1])
                    }
                }
            }
        }
        
    }

    const visited2 = createVisited(rows, cols)
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const v = gameBoard[r][c]
            if ((v > 0 || v === -2) && !visited2[r][c]) {
                const q = [[r, c]]
                visited2[r][c] = true
                const cells = []
                const houses = []

                while (q.length > 0) {
                    const curr = q.shift()
                    const cr = curr[0]
                    const cc = curr[1]
                    cells.push([cr, cc])
                    if (gameBoard[cr][cc] > 0) {
                        houses.push(gameBoard[cr][cc])
                    }
                    const neighbors = getNeighbors(cr, cc, rows, cols)
                    for (let i = 0; i < neighbors.length; i++) {
                        const nr = neighbors[i][0]
                        const nc = neighbors[i][1]
                        const nv = gameBoard[nr][nc]
                        if (!visited2[nr][nc] && (nv > 0 || nv === -2)) {
                            visited2[nr][nc] = true
                            q.push([nr, nc])
                        }
                    }
                }

                if (houses.length > 1 || (houses.length === 1 && cells.length > houses[0])) {
                    hasError = true
                    for (let i = 0; i < cells.length; i++) {
                        markIllegal(gameSpace, cells[i][0], cells[i][1])
                    }
                }
            }
        }
    }
 
    if (!hasError && checkWin(gameBoard)) {
        gameOver = true
        clearInterval(timer)
        let diffName = "Könnyű"
        if (difficulty === "medium") diffName = "Közepes"
        if (difficulty === "hard") diffName = "Nehéz"
        winText.innerHTML = `Győzelem! Játékos: ${playerName} | Pálya: ${diffName} | Idő: ${formatTime(seconds)}`
        winMessage.classList.remove("hidden")

        const list = JSON.parse(localStorage.getItem("leaderboard") || "[]")
        list.push({ playerName: playerName, difficulty: difficulty, seconds: seconds })
        localStorage.setItem("leaderboard", JSON.stringify(list))

        const saves = JSON.parse(localStorage.getItem("savedGames") || "[]")
        const remainingSaves = []
        for (let i = 0; i < saves.length; i++) {
            if (saves[i].playerName !== playerName || saves[i].difficulty !== difficulty) {
                remainingSaves.push(saves[i])
            }
        }
        localStorage.setItem("savedGames", JSON.stringify(remainingSaves))
    }
    
}

function checkWin(gameBoard) {
    const rows = gameBoard.length
    const cols = gameBoard[0].length
    const walls = []

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (gameBoard[r][c] === 0) return false
            if (gameBoard[r][c] === -1) walls.push([r, c])
        }
    }

    const visited = createVisited(rows, cols)
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (gameBoard[r][c] !== -1 && !visited[r][c]) {
                const q = [[r, c]]
                visited[r][c] = true
                let count = 0
                const houses = []

                while (q.length > 0) {
                    const curr = q.shift()
                    const cr = curr[0]
                    const cc = curr[1]
                    count++
                    if (gameBoard[cr][cc] > 0) {
                        houses.push(gameBoard[cr][cc])
                    }
                    const neighbors = getNeighbors(cr, cc, rows, cols)
                    for (let i = 0; i < neighbors.length; i++) {
                        const nr = neighbors[i][0]
                        const nc = neighbors[i][1]
                        if (!visited[nr][nc] && gameBoard[nr][nc] !== -1) {
                            visited[nr][nc] = true
                            q.push([nr, nc])
                        }
                    }
                }
                if (houses.length !== 1 || count !== houses[0]) return false
            }
        }
    }

    if (walls.length > 0) {
        const wVis = createVisited(rows, cols)
        const firstWall = walls[0]
        const q = [firstWall]
        wVis[firstWall[0]][firstWall[1]] = true
        let wCount = 0

        while (q.length > 0) {
            const curr = q.shift()
            const cr = curr[0]
            const cc = curr[1]
            wCount++
            const neighbors = getNeighbors(cr, cc, rows, cols)
            for (let i = 0; i < neighbors.length; i++) {
                const nr = neighbors[i][0]
                const nc = neighbors[i][1]
                if (!wVis[nr][nc] && gameBoard[nr][nc] === -1) {
                    wVis[nr][nc] = true
                    q.push([nr, nc])
                }
            }
        }
        if (wCount !== walls.length) return false
    }

    return true
}

function setCell(img, gameSpace, gameBoard, newState) {
    const r = Number(img.dataset.row)
    const c = Number(img.dataset.col)
    if (gameBoard[r][c] > 0) return

    gameBoard[r][c] = newState
    img.classList.remove("wall", "estate")

    if (newState === -1) {
        img.src = "imgs/house-1.png"
        img.classList.add("wall")
    } else if (newState === -2) {
        img.src = "imgs/house0.png"
        img.classList.add("estate")
    } else {
        img.src = "imgs/house0.png"
    }
    checkBoard(gameSpace, gameBoard)
}

function setupGridEvents(gameSpace) {
    gameSpace.addEventListener("mousedown", (e) => {
        if (gameOver || !e.target.matches("img")) return
        const board = getCurrentBoard()
        const r = Number(e.target.dataset.row)
        const c = Number(e.target.dataset.col)
        if (board[r][c] > 0) return

        if (e.button === 0) {
            isDragging = true
            if (board[r][c] === -1) {
                dragState = 0
            } else {
                dragState = -1
            }
            setCell(e.target, gameSpace, board, dragState)
        }
    })

    gameSpace.addEventListener("mouseover", (e) => {
        if (!isDragging || gameOver || !e.target.matches("img")) return
        const board = getCurrentBoard()
        setCell(e.target, gameSpace, board, dragState)
    })

    gameSpace.addEventListener("contextmenu", (e) => {
        e.preventDefault()
        if (gameOver || !e.target.matches("img")) return
        const board = getCurrentBoard()
        const r = Number(e.target.dataset.row)
        const c = Number(e.target.dataset.col)
        if (board[r][c] > 0) return

        let nextState = -2
        if (board[r][c] === -2) {
            nextState = 0
        }
        setCell(e.target, gameSpace, board, nextState)
    })

    gameSpace.addEventListener("dragstart", (e) => {
        e.preventDefault()
    })
}

window.addEventListener("mouseup", () => {
    isDragging = false
})

setupGridEvents(gameSpaceEasy)
setupGridEvents(gameSpaceMedium)
setupGridEvents(gameSpaceHard)