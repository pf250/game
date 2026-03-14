// 道具系统模块

// 道具系统
const powerups = [];
const powerupSpawnInterval = 5000; // 每5秒生成一个道具
let lastPowerupSpawn = 0;

// 初始化道具系统
function initPowerups() {
    powerups.length = 0;
    lastPowerupSpawn = 0;
}

// 生成道具
function spawnPowerup(canvas) {
    const powerupTypes = [
        { type: 'speed', color: '#3498db', effect: 'speed' },
        { type: 'fireRate', color: '#e74c3c', effect: 'fireRate' },
        { type: 'damage', color: '#27ae60', effect: 'damage' },
        { type: 'health', color: '#f39c12', effect: 'health' }
    ];
    
    const powerupType = powerupTypes[Math.floor(Math.random() * powerupTypes.length)];
    
    powerups.push({
        x: Math.random() * (canvas.width - 30),
        y: -30,
        width: 30,
        height: 30,
        type: powerupType.type,
        color: powerupType.color,
        effect: powerupType.effect,
        speed: 1
    });
}

// 更新道具
function updatePowerups(canvas, player, createExplosion, playPowerupSound, playerUpgrades, addLife, gameRunning) {
    // 生成道具
    const currentTime = Date.now();
    if (currentTime - lastPowerupSpawn > powerupSpawnInterval && gameRunning) {
        spawnPowerup(canvas);
        lastPowerupSpawn = currentTime;
    }
    
    // 更新道具位置
    powerups.forEach((powerup, index) => {
        powerup.y += powerup.speed;
        
        // 道具超出屏幕底部
        if (powerup.y > canvas.height) {
            powerups.splice(index, 1);
        }
        
        // 检测道具与玩家碰撞
        if (checkCollision(powerup, player)) {
            applyPowerup(powerup, createExplosion, playPowerupSound, playerUpgrades, addLife);
            powerups.splice(index, 1);
        }
    });
}

// 应用道具效果
function applyPowerup(powerup, createExplosion, playPowerupSound, playerUpgrades, addLife) {
    switch (powerup.effect) {
        case 'speed':
            playerUpgrades.speed += 1;
            break;
        case 'fireRate':
            playerUpgrades.fireRate = Math.max(100, playerUpgrades.fireRate - 50);
            break;
        case 'damage':
            playerUpgrades.bulletDamage += 1;
            break;
        case 'health':
            addLife();
            break;
    }
    
    // 创建道具获取特效
    createExplosion(powerup.x + powerup.width / 2, powerup.y + powerup.height / 2, 25);
    
    // 播放道具获取音效
    playPowerupSound();
}

// 绘制道具
function drawPowerups(ctx) {
    powerups.forEach(powerup => {
        ctx.save();
        ctx.translate(powerup.x + powerup.width / 2, powerup.y + powerup.height / 2);
        
        // 绘制发光效果（先绘制，作为底层）
        ctx.shadowColor = powerup.color;
        ctx.shadowBlur = 15;
        ctx.fillStyle = powerup.color;
        ctx.beginPath();
        ctx.arc(0, 0, powerup.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 重置阴影
        ctx.shadowBlur = 0;
        
        // 绘制道具主体
        ctx.fillStyle = powerup.color;
        ctx.beginPath();
        ctx.arc(0, 0, powerup.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制道具图标
        ctx.fillStyle = 'white';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        switch (powerup.type) {
            case 'speed':
                ctx.fillText('S', 0, 0);
                break;
            case 'fireRate':
                ctx.fillText('F', 0, 0);
                break;
            case 'damage':
                ctx.fillText('D', 0, 0);
                break;
            case 'health':
                ctx.fillText('H', 0, 0);
                break;
        }
        
        ctx.restore();
    });
}

// 碰撞检测
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// 导出模块
export { powerups, initPowerups, updatePowerups, drawPowerups, checkCollision };