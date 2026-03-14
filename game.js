// 游戏主模块

// 导入模块
import { player, playerLevel, playerUpgrades, initPlayer, drawPlayer, drawBullets, updatePlayer, updateBullets, checkCollision as playerCheckCollision } from './player.js';
import { enemies, enemySpawnInterval, initEnemies, drawEnemies, drawEnemyBullets, updateEnemies, updateEnemyBullets, checkCollision as enemyCheckCollision, setEnemySpawnInterval } from './enemy.js';
import { powerups, initPowerups, updatePowerups, drawPowerups, checkCollision as powerupCheckCollision } from './powerup.js';
import { initAudioContext, playShootSound, playExplosionSound, playPowerupSound, playBackgroundMusic } from './audio.js';
import { initClouds, updateClouds, drawBackground } from './background.js';
import { 
    walls, 
    explosions, 
    initWalls, 
    drawWalls, 
    createExplosion, 
    drawExplosions, 
    updateExplosions, 
    difficultyLevel, 
    maxDifficulty, 
    difficultyIncreaseInterval, 
    increaseDifficulty, 
    drawDifficultyLevel, 
    checkCollision as utilsCheckCollision, 
    resetDifficulty,
    setLastDifficultyIncrease,
    getLastDifficultyIncrease,
    getDifficultyLevel
} from './utils.js';

// 游戏画布和上下文
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏状态
let score = 0;
let lives = 3;
let gameRunning = false;

// 按键状态
const keys = {
    w: false,
    s: false,
    a: false,
    d: false,
    j: false
};

// 更新分数显示
function updateScoreDisplay() {
    document.getElementById('score').textContent = score;
}

// 增加分数
function addScore(points) {
    score += points;
    updateScoreDisplay();
}

// 减少生命值
function decreaseLives() {
    lives--;
    updateLivesDisplay();
    return lives;
}

// 增加生命值
function addLife() {
    if (lives < 5) {
        lives++;
        updateLivesDisplay();
    }
    return lives;
}

// 更新生命值显示
function updateLivesDisplay() {
    document.getElementById('lives').textContent = lives;
}

// 检查游戏结束
function checkGameOver() {
    if (lives <= 0) {
        gameRunning = false;
        document.getElementById('finalScore').textContent = score;
        document.getElementById('gameOver').style.display = 'block';
    }
}

// 游戏主循环
function gameLoop() {
    if (!gameRunning) return;
    
    // 检查难度递增
    const currentTime = Date.now();
    const lastDiffIncrease = getLastDifficultyIncrease();
    if (currentTime - lastDiffIncrease > difficultyIncreaseInterval && getDifficultyLevel() < maxDifficulty) {
        const newInterval = increaseDifficulty(enemySpawnInterval);
        setEnemySpawnInterval(newInterval);
        setLastDifficultyIncrease(currentTime);
    }
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 更新游戏状态
    updateClouds(canvas);
    updatePlayer(keys, canvas, walls, playShootSound);
    updateEnemies(canvas, walls, player, createExplosion, playExplosionSound, decreaseLives, checkGameOver, gameRunning);
    updateBullets(canvas, enemies, walls, explosions, createExplosion, playExplosionSound, addScore);
    updateEnemyBullets(canvas, walls, player, createExplosion, decreaseLives, checkGameOver);
    updateExplosions();
    updatePowerups(canvas, player, createExplosion, playPowerupSound, playerUpgrades, addLife, gameRunning);
    
    // 绘制游戏元素
    drawBackground(ctx, canvas);
    drawWalls(ctx);
    drawPlayer(ctx);
    drawEnemies(ctx);
    drawBullets(ctx);
    drawEnemyBullets(ctx);
    drawExplosions(ctx);
    drawPowerups(ctx);
    
    // 绘制难度级别
    drawDifficultyLevel(ctx);
    
    // 继续游戏循环
    requestAnimationFrame(gameLoop);
}

// 键盘事件监听
window.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = true;
    }
});

window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = false;
    }
});

// 重新开始按钮
document.getElementById('restartButton').addEventListener('click', () => {
    // 重置游戏状态
    score = 0;
    lives = 3;
    gameRunning = true;
    
    // 初始化各个系统
    initPlayer(canvas);
    initEnemies();
    initPowerups();
    initWalls(canvas);
    initClouds(canvas);
    resetDifficulty();
    
    // 更新显示
    updateScoreDisplay();
    updateLivesDisplay();
    document.getElementById('gameOver').style.display = 'none';
    
    // 开始游戏循环
    gameLoop();
    
    // 播放背景音乐
    playBackgroundMusic(gameRunning);
});

// 开始按钮点击事件
document.getElementById('startButton').addEventListener('click', () => {
    // 隐藏开始菜单
    document.getElementById('startMenu').style.display = 'none';
    
    // 重置游戏状态
    score = 0;
    lives = 3;
    gameRunning = true;
    
    // 初始化各个系统
    initPlayer(canvas);
    initEnemies();
    initPowerups();
    initWalls(canvas);
    initClouds(canvas);
    resetDifficulty();
    
    // 更新显示
    updateScoreDisplay();
    updateLivesDisplay();
    
    // 开始游戏循环
    gameLoop();
    
    // 播放背景音乐
    playBackgroundMusic(gameRunning);
});

// 初始化游戏
function initGame() {
    initWalls(canvas);
    initClouds(canvas);
    updateScoreDisplay();
    updateLivesDisplay();
    gameLoop();
}

// 启动游戏
initGame();