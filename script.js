let gamecode;
let topic = "Ketchup";
let username = "RandomGuy112";
let lastText;
let questionNo = 0;
let questionDiv = document.querySelector("#question");
let aDiv = document.querySelector("#a");
let bDiv = document.querySelector("#b");
let cDiv = document.querySelector("#c");
let dDiv = document.querySelector("#d");
let allPowerups = ["freeze","streak","double","shield","50"]
let powerup1 = document.querySelector("#powerup1");
let powerup2 = document.querySelector("#powerup2");
let currentQuestion = ["What colour is the sky?","IRed","CBlue","IWhite","IYellow"]
let correctOption = 1;
let opts = ["a","b","c","d"]
let myPowerups = []
let timerValue = 30;
let int;
let powerupused = [false,false]
let score = 0;
let bonus = 0;
let optionSelected = false;
let streakSaver = false;
let multiple = 1;
let shieldOn = false;

// This function generates a code
function createCode() {
    gamecode = `${rndNum()}${rndNum()}${rndNum()}${rndNum()}${rndNum()}${rndNum()}`
    document.querySelector("#codeH1").innerHTML = `Your code is ${gamecode}`
    document.querySelector("#codeH2").innerHTML = `<span>Game code:</span> ${gamecode}`
}

// This function gives the power ups use
function powerup(num) {
if(!powerupused[num]){
    if(myPowerups[num] == "freeze"){
        stopTimer()
        let time = document.querySelector("#time")
        time.style.backgroundColor = "lightblue";
        setTimeout(()=>{
            time.style.backgroundColor = "blue";
            startTimer();
        },5000)
    }
    else if(myPowerups[num] == "50"){
        let a = Math.floor(Math.random()*4);
        while (a == correctOption){
            a = Math.floor(Math.random()*4);
        }
        let b = Math.floor(Math.random()*4);
        while (b == correctOption || b == a){
            b = Math.floor(Math.random()*4);
        }
        document.querySelector(`#${opts[a]}`).style.display = "none";
        document.querySelector(`#${opts[b]}`).style.display = "none";
    }
    else if(myPowerups[num] == "streak"){
        streakSaver = true;
    }
    else if(myPowerups[num] == "double"){
        multiple = 2;
    }
    else if(myPowerups[num] == "shield"){
        shieldOn = true;
    }
    powerupused[num] = true;
    document.querySelector(`#powerup${num+1}`).style.filter = "invert(100%)"
}
}

// This function starts the game
function startGame() {
    let a = Math.floor(Math.random()*5);
    let b = Math.floor(Math.random()*5);
    while(a == b){
        a = Math.floor(Math.random()*5);
        b = Math.floor(Math.random()*5);
    }
    myPowerups.push(allPowerups[a])
    myPowerups.push(allPowerups[b])
    powerup1.src = `${myPowerups[0]}.png`;
    powerup2.src = `${myPowerups[1]}.png`;
    getQuestion()
}

async function getQuestion() {
    questionNo += 1
    if(questionNo < 11){
    await quizAgent(`Question ${questionNo} for game code ${gamecode}`)
    currentQuestion = JSON.parse(lastText)
    for (let i = 0; i < 4; i++) {
        if(currentQuestion[i+1][0].toLowerCase() == "c"){
            correctOption = i
            break;
        }
    }
    setQuestion()
    moveTo("question-page","leaderboard-page","bg")
    moveTo("question-page","waiting-page","bg")
    let time = document.querySelector("#time")
    time.style.width = "100%";
    startTimer()
    }
    else{
        document.querySelector("#showLead").style.display = "block";
        quizAgent(`Please change player ${username} score to ${score} in game code ${gamecode}`)
    }
}

function setQuestion() {
    questionDiv.innerHTML = currentQuestion[0];
    aDiv.innerHTML = "<span>A</span>" + currentQuestion[1].slice(1,currentQuestion[1].length);
    bDiv.innerHTML = "<span>B</span>" + currentQuestion[2].slice(1,currentQuestion[2].length);
    cDiv.innerHTML = "<span>C</span>" + currentQuestion[3].slice(1,currentQuestion[3].length);
    dDiv.innerHTML = "<span>D</span>" + currentQuestion[4].slice(1,currentQuestion[4].length);
}

function selectOption(num) {
if(!optionSelected){
    stopTimer()
    if(num == correctOption){
        document.querySelector(`#${opts[num]}`).style.backgroundColor = "green";
        score += ((timerValue * 100) + bonus) * multiple;
        bonus += 100;
        streakSaver = false;
        shieldOn = false;
    }
    else{
        document.querySelector(`#${opts[num]}`).style.backgroundColor = "red";
        document.querySelector(`#${opts[correctOption]}`).style.backgroundColor = "green";
        if(!streakSaver){
            bonus = 0
        }
        streakSaver = false;
        if(!shieldOn){
            score -= (1000 * multiple);
        }
        shieldOn = false;
    }
    multiple = 1;
    optionSelected = true;
    setTimeout(()=>{
        normalise()
        moveTo("leaderboard-page","question-page","bg2")
        document.querySelector("#scoreboard").innerHTML = `?. ${username} <span>${score} pts</span>`
        timerValue = 30;
        optionSelected = false;
        setTimeout(getQuestion,2000)
    },2000)
}
}

async function showLeaderboard(params) {
    await quizAgent(`Give me the leaderboard for game code ${gamecode}`)
    let a = '<div style="text-align: center; background-color: beige;">Leaderboard</div>'
    for (const player of JSON.parse(lastText)) {
        a+=`<div>${player[0]} <span>${player[1]} pts</span></div>`
    }
    a+='<button id="showLead" onclick="showLeaderboard()">View Leaderboard</button>'
    document.querySelector("#leaderboard-page").innerHTML = a;
}

function normalise() {
    for (let i = 0; i < 4; i++) {
        const element = document.querySelector(`#${opts[i]}`);
        element.style.display = "block";
        element.style.backgroundColor = "white";
    }
}

function startTimer() {
    let time = document.querySelector("#time")
    int = setInterval(()=>{
        time.style.width = `${(timerValue/30)*100}%`;
        if(timerValue == 0){
            clearInterval(int)
            document.querySelector(`#${opts[correctOption]}`).style.backgroundColor = "green";
            if(!streakSaver){
                bonus = 0
            }
            streakSaver = false;
            if(!shieldOn){
                score -= (1000*multiple)
            }
            shieldOn = false;
            multiple = 1;
            optionSelected = true;
            setTimeout(()=>{
                moveTo("leaderboard-page","question-page","bg2")
                document.querySelector("#scoreboard").innerHTML = `?. ${username} <span>${score} pts</span>`
                timerValue = 30;
                optionSelected = false;
                setTimeout(getQuestion,2000)
            },2000)
        }
        timerValue--;
    },1000)
}
function stopTimer() {
    clearInterval(int)
}
// This function creates the game
function createGame() {
    topic = document.querySelector("#topicInput").value;
    username = document.querySelector("#creatorName").value;
    if(topic != "" && username != ""){
        moveTo('waiting-page','create-page','bg2')
        quizAgent(`Create a game with code ${gamecode} with topic ${topic}. Add a player to ${gamecode} with username ${username}.`);
        document.querySelector("#topicH2").innerHTML = `<span>Topic:</span> ${topic}`
        let newPlayer = document.createElement("h2")
        newPlayer.className = "user";
        newPlayer.innerHTML = username;
        document.querySelector("#players").appendChild(newPlayer)
    }
    else{
        alert("Form not complete.")
    }
}

// This function checks available players
function checkForPlayers() {
    (async () => {
        const result = await quizAgent(`Give me the list of all players from game code ${gamecode}`);
        let players = JSON.parse(result);

        // clear old players first (optional)
        document.querySelector("#players").innerHTML = "";

        for (let i = 0; i < players.length; i++) {
            let newPlayer = document.createElement("h2");
            newPlayer.className = "user";
            newPlayer.innerHTML = players[i];
            document.querySelector("#players").appendChild(newPlayer);
        }
    })();
}
function getTopic() {
    (async () => {
        await quizAgent(`Give me the topic only for gamecode ${gamecode}`)
        document.querySelector("#topicH2").innerHTML = `<span>Topic:</span> ${lastText}`
    })()
}
function joinGame() {
    gamecode = document.querySelector("#gameCodeInput").value;
    username = document.querySelector("#joinName").value;
    if(gamecode != '' && username != ''){
        (async () => {
            await quizAgent(`Is there any game with code ${gamecode}`)
            if(lastText == "1"){
                (async () => {
                    await quizAgent(`Add player with username ${username} to game ${gamecode}`)
                    checkForPlayers()
                    getTopic()
                })()
                moveTo("waiting-page","join-page","bg2")
                document.querySelector("#codeH2").innerHTML = `<span>Game code:</span> ${gamecode}`
            }
            else{
                alert("Game not found")
            }
        })()
    }
    else{
        alert("Incomplete data")
    }
}

// Function to move to a new page
function moveTo(newPage,oldPage,background) {
    document.querySelector(`#${oldPage}`).style.display = "none";
    document.querySelector(`#${newPage}`).style.display = "block";
    document.querySelector(`body`).style.backgroundImage = `url('${background}.jpg')`;
}

// Function to access the backend (Agent)
async function quizAgent(message) {
  const memoryID = `Session${rndNum()}${rndNum()}${rndNum()}${rndNum()}${rndNum()}`
  const messageJson = {chat: message,memory: memoryID}
  const response = await fetch("https://fulstax.app.n8n.cloud/webhook/4a216b90-f458-470d-8e42-a49309317d2c", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ input: messageJson })
  });

  // If your agent always returns plain text:
  const text = await response.text();
  lastText = text;
  console.log(text)
  return text;
}
function rndNum() {
    return Math.floor(Math.random()*10)
}