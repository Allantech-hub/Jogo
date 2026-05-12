// Audio System (Web Audio API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const Sound = {
    playLaser: () => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(110, audioCtx.currentTime + 0.1);
        
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    },
    
    playExplosion: () => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const bufferSize = audioCtx.sampleRate * 0.2; // 0.2 seconds
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1; // White noise
        }
        
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1000;
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        noise.start();
    },

    playDie: () => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.5);
        
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    }
};

// Canvas Setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let gameWidth = 0;
let gameHeight = 0;

function resizeCanvas() {
    const container = document.getElementById('game-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    gameWidth = canvas.width;
    gameHeight = canvas.height;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Image Assets
const Images = {
    player: new Image(),
    bg: new Image(),
    enemies: [
        new Image(), // Hamburger
        new Image(), // Cookie
        new Image(), // Iron
        new Image(), // Bowtie
        new Image(), // Diamond
        new Image()  // Meteor
    ]
};

Images.player.src = 'assets/player_ship.png';
Images.bg.src = 'assets/space_bg.png';

Images.enemies[0].src = 'assets/enemy_hamburger.png';
Images.enemies[1].src = 'assets/enemy_cookie.png';
Images.enemies[2].src = 'assets/enemy_iron.png';
Images.enemies[3].src = 'assets/enemy_bowtie.png';
Images.enemies[4].src = 'assets/enemy_diamond.png';
Images.enemies[5].src = 'assets/enemy_meteor.png';

const WAVE_NAMES = [
    'HAMBURGUERES',
    'BOLACHAS',
    'FERROS',
    'GRAVATAS',
    'DIAMANTES',
    'METEOROS'
];

let bgScrollY = 0;

// Sistema de Curiosidades Espaciais
const SPACE_FACTS = [
    "O Sol corresponde a 99,86% de toda a massa do nosso Sistema Solar.",
    "Um dia em Vênus é mais longo do que um ano em Vênus.",
    "Não há som no espaço, pois não existe atmosfera para propagar as ondas sonoras.",
    "A luz do Sol leva cerca de 8 minutos e 20 segundos para chegar à Terra.",
    "Se duas peças do mesmo metal sem revestimento se tocarem no espaço, elas se fundirão permanentemente (soldagem a frio).",
    "Existem montanhas em Plutão que são cobertas de neve vermelha, feita de metano.",
    "Uma estrela de nêutrons recém-nascida gira tão rápido que pode dar 600 voltas por segundo.",
    "Em Júpiter e Saturno, chove diamantes devido à altíssima pressão e tempestades de raios.",
    "As pegadas dos astronautas na Lua durarão milhões de anos, pois não há vento para apagá-las.",
    "O universo observável tem cerca de 93 bilhões de anos-luz de diâmetro.",
    "Um milhão de Terras caberiam dentro do Sol.",
    "Vênus é o único planeta do nosso sistema solar que gira no sentido horário.",
    "A Via Láctea e a galáxia de Andrômeda vão colidir daqui a cerca de 4 bilhões de anos.",
    "A gravidade da Lua é a principal responsável por causar as marés nos oceanos da Terra.",
    "Existem mais estrelas no universo do que grãos de areia em todas as praias da Terra.",
    "O pôr do sol em Marte tem uma coloração azulada devido à poeira fina na atmosfera marciana.",
    "O Monte Olimpo em Marte é a maior montanha e vulcão do Sistema Solar, 3 vezes maior que o Everest.",
    "Os famosos anéis de Saturno são formados por bilhões de pedaços de gelo, rochas e poeira cósmica.",
    "Um ano em Mercúrio (uma volta ao redor do Sol) dura apenas 88 dias terrestres.",
    "Urano orbita o Sol 'deitado' de lado, possivelmente devido a uma antiga colisão colossal.",
    "A luz de algumas estrelas que vemos no céu noturno viajou por milhares de anos antes de chegar aqui.",
    "Buracos negros não são buracos vazios, mas sim quantidades imensas de matéria comprimida num espaço minúsculo.",
    "O primeiro ser vivo enviado ao espaço foi a cadela russa Laika, a bordo da Sputnik 2 em 1957.",
    "Júpiter atua como um 'escudo' gravitacional para a Terra, atraindo e desviando muitos asteroides perigosos.",
    "Uma simples colher de chá de matéria de uma estrela de nêutrons pesaria cerca de 6 bilhões de toneladas na Terra.",
    "A temperatura média no espaço sideral (longe das estrelas) é de cerca de 270 graus Celsius negativos.",
    "As manchas solares são na verdade regiões magnéticas da superfície do Sol que são mais 'frias' que o restante.",
    "Ganímedes, a maior lua de Júpiter, é maior que o próprio planeta Mercúrio inteiro.",
    "O Sistema Solar leva aproximadamente 230 milhões de anos para dar uma volta completa ao redor da Via Láctea.",
    "Júpiter é o rei das luas do nosso sistema, possuindo mais de 90 luas conhecidas orbitando ao seu redor.",
    "Se o Sol fosse do tamanho de uma bola de futebol, a Terra seria apenas do tamanho de uma cabeça de alfinete.",
    "O telescópio espacial Hubble viaja ao redor da Terra a uma velocidade impressionante de 28.000 km/h.",
    "Astronautas podem crescer até 5 centímetros no espaço porque a falta de gravidade expande a coluna vertebral.",
    "Existe uma nuvem molecular no espaço que contém álcool suficiente para encher trilhões de garrafas de bebida.",
    "Saturno tem uma densidade tão baixa que, se existisse um oceano grande o suficiente, o planeta inteiro flutuaria nele.",
    "A Lua está se afastando lentamente da Terra a uma taxa contínua de cerca de 3,8 centímetros por ano.",
    "Enceladus, uma das luas de Saturno, possui gêiseres gigantescos que expelem gelo e água líquida direto para o espaço.",
    "Os campos magnéticos dos buracos negros são tão extremos que até mesmo a luz é impedida de escapar deles.",
    "Netuno é o planeta com os ventos mais rápidos do Sistema Solar, chegando a incríveis 2.100 km/h.",
    "A sonda espacial Voyager 1, lançada em 1977, é o objeto feito pelo homem que chegou mais longe no espaço sideral.",
    "Existem 'planetas errantes' (órfãos) que flutuam solitários pelo universo sem orbitar nenhuma estrela, na escuridão eterna.",
    "Ao contrário do que parece pela proximidade do Sol, Vênus é mais quente que Mercúrio, com uma média de 462°C devido ao efeito estufa.",
    "As supernovas brilham com a força de bilhões de sóis e espalham pelo universo os metais necessários para a formação da vida.",
    "As estrelas cadentes na verdade não são estrelas, mas sim pequenos fragmentos de meteoroides queimando na atmosfera da Terra.",
    "A Estação Espacial Internacional (ISS) viaja tão rápido que dá uma volta completa ao redor da Terra a cada 90 minutos.",
    "Há fortes evidências geológicas de que Marte no passado possuiu vastos oceanos de água líquida em sua superfície.",
    "A luz da estrela mais próxima do nosso Sol (Proxima Centauri) leva mais de 4 anos viajando na velocidade da luz para chegar até nós.",
    "Titã, a maior lua de Saturno, possui lagos e rios líquidos na superfície, mas compostos de gás metano e etano líquidos em vez de água.",
    "Apesar de estarmos na superfície, o núcleo de ferro derretido da Terra é quase tão quente quanto a superfície do Sol."
];

// Embaralha as curiosidades para exibi-las aleatoriamente sem repetir
let availableFacts = [...SPACE_FACTS].sort(() => Math.random() - 0.5);

function showNextSpaceFact() {
    if (availableFacts.length === 0) {
        // Se acabaram, reembaralha todas novamente
        availableFacts = [...SPACE_FACTS].sort(() => Math.random() - 0.5);
    }
    const fact = availableFacts.pop();
    const factElements = document.querySelectorAll('.space-fact');
    factElements.forEach(el => el.innerText = "Curiosidade: " + fact);
}

// Input Manager
const Input = {
    up: false,
    down: false,
    left: false,
    right: false,
    shoot: false,
    isDragging: false,
    touchX: null,
    touchY: null
};

window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') Input.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') Input.right = true;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') Input.up = true;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') Input.down = true;
    if (e.code === 'Space') Input.shoot = true;
    
    if (e.code === 'KeyP' || e.code === 'Escape') {
        togglePause();
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') Input.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') Input.right = false;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') Input.up = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') Input.down = false;
    if (e.code === 'Space') Input.shoot = false;
});

// Touch and Mouse (Drag)
canvas.addEventListener('touchstart', (e) => {
    Input.isDragging = true;
    Input.touchX = e.touches[0].clientX - canvas.getBoundingClientRect().left;
    Input.touchY = e.touches[0].clientY - canvas.getBoundingClientRect().top;
    Input.shoot = true; // Auto-fire on touch
}, {passive: false});

canvas.addEventListener('touchmove', (e) => {
    if (Input.isDragging) {
        Input.touchX = e.touches[0].clientX - canvas.getBoundingClientRect().left;
        Input.touchY = e.touches[0].clientY - canvas.getBoundingClientRect().top;
    }
    e.preventDefault();
}, {passive: false});

canvas.addEventListener('touchend', () => {
    Input.isDragging = false;
    Input.shoot = false;
});

canvas.addEventListener('mousedown', (e) => {
    Input.isDragging = true;
    Input.touchX = e.clientX - canvas.getBoundingClientRect().left;
    Input.touchY = e.clientY - canvas.getBoundingClientRect().top;
    Input.shoot = true;
});

canvas.addEventListener('mousemove', (e) => {
    if (Input.isDragging) {
        Input.touchX = e.clientX - canvas.getBoundingClientRect().left;
        Input.touchY = e.clientY - canvas.getBoundingClientRect().top;
    }
});

window.addEventListener('mouseup', () => {
    Input.isDragging = false;
    Input.shoot = false;
});


// Game State
let state = 'start'; // start, playing, gameover, paused
let waveIndex = 0;
let score = 0;
let highScore = localStorage.getItem('megamania_highscore') || 0;
let lives = 3;
let energy = 100;

document.getElementById('high-score').innerText = `HI: ${highScore}`;

// Entities Lists
let player;
let bullets = [];
let enemyBullets = [];
let enemies = [];
let particles = [];

class Player {
    constructor() {
        this.w = 50;
        this.h = 50;
        this.x = gameWidth / 2;
        this.y = gameHeight - 80;
        this.speed = 6;
        this.cooldown = 0;
    }

    update() {
        // Keyboard movement
        if (Input.left) this.x -= this.speed;
        if (Input.right) this.x += this.speed;
        if (Input.up) this.y -= this.speed;
        if (Input.down) this.y += this.speed;

        // Touch/Drag movement
        if (Input.isDragging && Input.touchX !== null && Input.touchY !== null) {
            this.x += (Input.touchX - this.x) * 0.2; 
            this.y += (Input.touchY - this.y) * 0.2;
        }

        // Clamp to screen (X and Y)
        if (this.x < this.w/2) this.x = this.w/2;
        if (this.x > gameWidth - this.w/2) this.x = gameWidth - this.w/2;
        if (this.y < this.h/2) this.y = this.h/2;
        if (this.y > gameHeight - this.h/2) this.y = gameHeight - this.h/2;

        // Shooting
        if (this.cooldown > 0) this.cooldown--;
        if (Input.shoot && this.cooldown <= 0) {
            bullets.push(new Bullet(this.x, this.y - this.h/2 + 10, -12, '#0ff'));
            Sound.playLaser();
            this.cooldown = 8; // Frames between shots
        }
    }

    draw() {
        if (Images.player.complete && Images.player.naturalHeight !== 0) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.drawImage(Images.player, this.x - this.w/2, this.y - this.h/2, this.w, this.h);
            ctx.globalCompositeOperation = 'source-over';
        } else {
            // Fallback square
            ctx.fillStyle = '#0ff';
            ctx.fillRect(this.x - this.w/2, this.y - this.h/2, this.w, this.h);
        }
    }
}

class Bullet {
    constructor(x, y, vy, color, isEnemy = false) {
        this.x = x;
        this.y = y;
        this.vy = vy;
        this.color = color;
        this.w = 4;
        this.h = 15;
        this.isEnemy = isEnemy;
        this.vx = 0; 
    }

    update() {
        this.y += this.vy;
        this.x += this.vx;
    }

    draw() {
        ctx.fillStyle = this.color;
        // Glow effect
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillRect(this.x - this.w/2, this.y - this.h/2, this.w, this.h);
        ctx.shadowBlur = 0;
    }
}

class Enemy {
    constructor(x, y, waveData, direction) {
        this.x = x;
        this.y = y;
        this.w = 50;
        this.h = 50;
        this.r = 20; // radius for collision
        this.waveData = waveData;
        this.dirX = direction; // 1 or -1
    }

    update() {
        // Zig zag movement
        this.x += this.waveData.speedX * this.dirX;
        this.y += this.waveData.speedY;

        // Bounce on edges
        if (this.x <= this.w/2 || this.x >= gameWidth - this.w/2) {
            this.dirX *= -1;
            this.y += 15; 
        }

        // Shoot
        if (Math.random() < this.waveData.shootChance) {
            let b = new Bullet(this.x, this.y + this.h/2, 5, '#ff00ff', true);
            if (player) {
                let dx = player.x - this.x;
                b.vx = (dx / gameHeight) * 3; // slight aiming
            }
            enemyBullets.push(b);
        }
    }

    draw() {
        const img = Images.enemies[this.waveData.imgIndex];
        if (img && img.complete && img.naturalHeight !== 0) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.drawImage(img, this.x - this.w/2, this.y - this.h/2, this.w, this.h);
            ctx.globalCompositeOperation = 'source-over';
        } else {
            ctx.fillStyle = '#f0f';
            ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI*2); ctx.fill();
        }
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 10;
        this.vy = (Math.random() - 0.5) * 10;
        this.life = 30;
        this.color = color;
        this.size = Math.random() * 5 + 2;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
    }
    draw() {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = Math.max(0, this.life / 30);
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.globalAlpha = 1;
    }
}

function spawnWave() {
    enemies = [];
    const loops = Math.floor(waveIndex / 6);
    const imgIndex = waveIndex % 6;
    
    const modWave = {
        speedX: 1.5 + (waveIndex * 0.3),
        speedY: 0.3 + (waveIndex * 0.1),
        shootChance: 0.003 + (waveIndex * 0.001),
        score: 10 + (waveIndex * 5),
        imgIndex: imgIndex
    };

    const rows = 4;
    const cols = 6;
    const paddingX = 60;
    const paddingY = 50;
    const startX = gameWidth / 2 - ((cols-1) * paddingX) / 2;
    
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            let dir = (r % 2 === 0) ? 1 : -1;
            enemies.push(new Enemy(startX + c * paddingX, 50 + r * paddingY, modWave, dir));
        }
    }
    
    energy = 100; // Reset energy
    const waveName = WAVE_NAMES[imgIndex];
    document.getElementById('wave-info').innerText = `WAVE ${waveIndex + 1} - ${waveName}`;
}

function createExplosion(x, y, color) {
    Sound.playExplosion();
    for (let i = 0; i < 30; i++) {
        particles.push(new Particle(x, y, color));
    }
}

function drawBackground() {
    // Scrolling background
    bgScrollY += 1;
    
    if (Images.bg.complete && Images.bg.naturalHeight !== 0) {
        let scale = gameWidth / Images.bg.width;
        let imgH = Images.bg.height * scale;
        let imgW = gameWidth;
        
        // Garante que a imagem preencha a tela mesmo em telas muito altas
        if (imgH < gameHeight) {
            const heightScale = gameHeight / Images.bg.height;
            imgH = gameHeight;
            imgW = Images.bg.width * heightScale;
        }

        if (bgScrollY > imgH) bgScrollY = 0;
        
        const offsetX = (gameWidth - imgW) / 2;

        ctx.drawImage(Images.bg, offsetX, bgScrollY, imgW, imgH);
        ctx.drawImage(Images.bg, offsetX, bgScrollY - imgH, imgW, imgH);
    } else {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, gameWidth, gameHeight);
    }
}

function checkCollisions() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        let b = bullets[i];
        for (let j = enemies.length - 1; j >= 0; j--) {
            let e = enemies[j];
            let dx = b.x - e.x;
            let dy = b.y - e.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < e.r + b.w) {
                createExplosion(e.x, e.y, '#ffa500');
                score += e.waveData.score;
                document.getElementById('score').innerText = `SCORE: ${score}`;
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                break;
            }
        }
    }

    if (player) {
        let playerHit = false;
        
        for (let i = enemyBullets.length - 1; i >= 0; i--) {
            let b = enemyBullets[i];
            let dx = b.x - player.x;
            let dy = b.y - player.y;
            if (Math.abs(dx) < player.w/2 && Math.abs(dy) < player.h/2) {
                playerHit = true;
                enemyBullets.splice(i, 1);
                break;
            }
        }

        if (!playerHit) {
            for (let i = 0; i < enemies.length; i++) {
                let e = enemies[i];
                let dx = e.x - player.x;
                let dy = e.y - player.y;
                if (Math.abs(dx) < player.w/2 + e.r && Math.abs(dy) < player.h/2 + e.r) {
                    playerHit = true;
                    break;
                }
                if (e.y > gameHeight) {
                    playerHit = true;
                    break;
                }
            }
        }

        if (playerHit) {
            loseLife();
        }
    }
}

function loseLife() {
    createExplosion(player.x, player.y, '#0ff');
    Sound.playDie();
    lives--;
    document.getElementById('lives').innerText = `LIVES: ${lives}`;
    player = null; 
    
    if (lives <= 0) {
        gameOver();
    } else {
        setTimeout(() => {
            if (state === 'playing') {
                player = new Player();
                enemyBullets = [];
            }
        }, 1000);
    }
}

function gameOver() {
    state = 'gameover';
    document.getElementById('btn-pause-ingame').style.display = 'none';
    showNextSpaceFact();
    document.getElementById('screen-gameover').classList.remove('hidden');
    document.getElementById('final-score').innerText = `SCORE: ${score}`;
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('megamania_highscore', highScore);
        document.getElementById('high-score').innerText = `HI: ${highScore}`;
    }
}

function updateUI() {
    document.getElementById('energy-bar').style.width = `${Math.max(0, energy)}%`;
    if (energy < 20) {
        document.getElementById('energy-bar').style.backgroundColor = '#f00';
    } else {
        document.getElementById('energy-bar').style.backgroundColor = '#0f0';
    }
}

function togglePause() {
    if (state === 'playing') {
        state = 'paused';
        showNextSpaceFact();
        document.getElementById('screen-pause').classList.remove('hidden');
        document.getElementById('btn-pause-ingame').innerText = 'RESUME';
    } else if (state === 'paused') {
        state = 'playing';
        document.getElementById('screen-pause').classList.add('hidden');
        document.getElementById('btn-pause-ingame').innerText = 'PAUSE';
        // Reset inputs on resume so ship doesn't snap if mouse moved
        Input.isDragging = false;
        Input.shoot = false;
    }
}

function gameLoop() {
    if (state !== 'playing') {
        // Se estiver pausado ou outra tela, apenas agendamos o próximo loop mas não atualizamos a física
        requestAnimationFrame(gameLoop);
        return;
    }

    energy -= 0.05; 
    updateUI();

    if (energy <= 0 && player) {
        loseLife();
        energy = 100; 
    }

    drawBackground();

    if (player) {
        player.update();
        player.draw();
    }

    bullets.forEach((b, i) => {
        b.update();
        b.draw();
        if (b.y < -10) bullets.splice(i, 1);
    });

    enemyBullets.forEach((b, i) => {
        b.update();
        b.draw();
        if (b.y > gameHeight + 10) enemyBullets.splice(i, 1);
    });

    enemies.forEach((e) => {
        e.update();
        e.draw();
    });

    particles.forEach((p, i) => {
        p.update();
        p.draw();
        if (p.life <= 0) particles.splice(i, 1);
    });

    checkCollisions();

    if (enemies.length === 0 && player) {
        waveIndex++;
        spawnWave();
    }

    requestAnimationFrame(gameLoop);
}

function startGame() {
    state = 'playing';
    document.getElementById('screen-start').classList.add('hidden');
    document.getElementById('screen-gameover').classList.add('hidden');
    document.getElementById('btn-pause-ingame').style.display = 'block';
    
    score = 0;
    lives = 3;
    waveIndex = 0;
    bullets = [];
    enemyBullets = [];
    particles = [];
    energy = 100;
    
    document.getElementById('score').innerText = `SCORE: ${score}`;
    document.getElementById('lives').innerText = `LIVES: ${lives}`;
    
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    player = new Player();
    spawnWave();
}

document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-restart').addEventListener('click', startGame);
document.getElementById('btn-pause-ingame').addEventListener('click', togglePause);
document.getElementById('btn-resume').addEventListener('click', togglePause);

// Pre-render background before start
showNextSpaceFact();
setInterval(() => {
    if (state === 'start' || state === 'gameover') {
        drawBackground();
    }
}, 1000/60); // Roughly 60fps for background idle animation

requestAnimationFrame(gameLoop);
