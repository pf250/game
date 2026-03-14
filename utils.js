// 工具函数模块

// 爆炸效果
const explosions = [];

// 墙壁
const walls = [];

// 初始化墙壁
function initWalls(canvas) {
    walls.length = 0;
    // 创建一些随机墙壁
    for (let i = 0; i < 20; i++) {
        walls.push({
            x: Math.random() * (canvas.width - 30),
            y: Math.random() * (canvas.height - 30),
            width: 30,
            height: 30,
            color: '#7f8c8d'
        });
    }
}

// 绘制墙壁
function drawWalls(ctx) {
    walls.forEach(wall => {
        // 绘制墙壁主体
        ctx.fillStyle = wall.color;
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
        
        // 绘制墙壁纹理
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(wall.x + 2, wall.y + 2, wall.width - 4, wall.height - 4);
        
        // 绘制墙壁高光
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(wall.x, wall.y, wall.width, 3);
        ctx.fillRect(wall.x, wall.y, 3, wall.height);
        
        // 绘制墙壁阴影
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(wall.x + wall.width - 3, wall.y, 3, wall.height);
        ctx.fillRect(wall.x, wall.y + wall.height - 3, wall.width, 3);
    });
}

// 创建爆炸效果
function createExplosion(x, y, size = 30) {
    explosions.push({
        x: x,
        y: y,
        size: size,
        alpha: 1,
        frame: 0,
        maxFrames: 20
    });
}

// 绘制爆炸效果
function drawExplosions(ctx) {
    explosions.forEach(explosion => {
        ctx.save();
        ctx.globalAlpha = explosion.alpha;
        
        // 绘制爆炸中心
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, explosion.size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制爆炸外圈
        ctx.fillStyle = '#e74c3c';
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, explosion.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制爆炸最外圈
        ctx.fillStyle = '#f1c40f';
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, explosion.size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    });
}

// 更新爆炸效果
function updateExplosions() {
    explosions.forEach((explosion, index) => {
        explosion.frame++;
        explosion.size += 2;
        explosion.alpha -= 0.05;
        
        if (explosion.frame >= explosion.maxFrames) {
            explosions.splice(index, 1);
        }
    });
}

// 难度递增系统
let difficultyLevel = 1;
let maxDifficulty = 10;
let difficultyIncreaseInterval = 30000; // 每30秒增加一次难度
let lastDifficultyIncrease = 0;

// 增加难度
function increaseDifficulty(enemySpawnInterval) {
    if (difficultyLevel < maxDifficulty) {
        difficultyLevel++;
        // 减少敌人的生成间隔
        enemySpawnInterval = Math.max(300, enemySpawnInterval - 50);
        
        // 可以在这里添加其他难度增加的逻辑，比如增加敌人的生命值等
    }
    return enemySpawnInterval;
}

// 绘制难度级别
function drawDifficultyLevel(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(10, 80, 120, 30);
    ctx.fillStyle = 'white';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`难度: ${difficultyLevel}/${maxDifficulty}`, 20, 95);
}

// 碰撞检测
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// 重置难度系统
function resetDifficulty() {
    difficultyLevel = 1;
    lastDifficultyIncrease = 0;
}

function setLastDifficultyIncrease(value) {
    lastDifficultyIncrease = value;
}

function getLastDifficultyIncrease() {
    return lastDifficultyIncrease;
}

function getDifficultyLevel() {
    return difficultyLevel;
}

// 导出模块
export { 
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
    checkCollision, 
    resetDifficulty,
    setLastDifficultyIncrease,
    getLastDifficultyIncrease,
    getDifficultyLevel
};