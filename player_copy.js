// 玩家模块

// 玩家升级系统
let playerLevel = 1;
let playerUpgrades = {
    speed: 5,
    fireRate: 300, // 毫秒
    bulletDamage: 1
};

// 玩家坦克
const player = {
    x: 0,
    y: 0,
    width: 40,
    height: 40,
    direction: 'up',
    color: '#3498db',
    bullets: []
};

// 子弹配置
const bulletSpeed = 8;
let lastBulletTime = 0;

// 初始化玩家
function initPlayer(canvas) {
    player.x = canvas.width / 2 - player.width / 2;
    player.y = canvas.height - 60;
    player.bullets = [];
    
    // 重置升级系统
    playerLevel = 1;
    playerUpgrades = {
        speed: 5,
        fireRate: 300,
        bulletDamage: 1
    };
    
    lastBulletTime = 0;
}

// 绘制玩家坦克
function drawPlayer(ctx) {
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    
    // 根据方向旋转坦克
    switch (player.direction) {
        case 'up':
            ctx.rotate(0);
            break;
        case 'right':
            ctx.rotate(Math.PI / 2);
            break;
        case 'down':
            ctx.rotate(Math.PI);
            break;
        case 'left':
            ctx.rotate(Math.PI * 3 / 2);
            break;
    }
    
    // 绘制坦克主体（六边形）
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(0, -player.height / 2);
    ctx.lineTo(player.width / 2, -player.height / 4);
    ctx.lineTo(player.width / 2, player.height / 4);
    ctx.lineTo(0, player.height / 2);
    ctx.lineTo(-player.width / 2, player.height / 4);
    ctx.lineTo(-player.width / 2, -player.height / 4);
    ctx.closePath();
    ctx.fill();
    
    // 绘制炮塔
    ctx.fillStyle = '#2980b9';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制炮管
    ctx.fillStyle = '#2980b9';
    ctx.fillRect(-3, -player.height / 2 - 15, 6, 25);
    
    // 绘制轮子
    ctx.fillStyle = '#34495e';
    ctx.beginPath();
    ctx.arc(-player.width / 3, player.height / 2, 6, 0, Math.PI * 2);
    ctx.arc(player.width / 3, player.height / 2, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.moveTo(0, -player.height / 2);
    ctx.lineTo(player.width / 3, -player.height / 4);
    ctx.lineTo(player.width / 3, 0);
    ctx.lineTo(0, -player.height / 4);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
}

// 绘制子弹
function drawBullets(ctx) {
    // 绘制玩家子弹
    player.bullets.forEach(bullet => {
        ctx.save();
        ctx.translate(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2);
        
        // 根据方向旋转子弹
        switch (bullet.direction) {
            case 'up':
                ctx.rotate(0);
                break;
            case 'right':
                ctx.rotate(Math.PI / 2);
                break;
            case 'down':
                ctx.rotate(Math.PI);
                break;
            case 'left':
                ctx.rotate(Math.PI * 3 / 2);
                break;
        }
        
        // 绘制子弹（圆形）
        ctx.fillStyle = '#f1c40f';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制子弹尾迹
        ctx.fillStyle = 'rgba(241, 196, 15, 0.6)';
        ctx.beginPath();
        ctx.arc(0, 10, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(241, 196, 15, 0.3)';
        ctx.beginPath();
        ctx.arc(0, 15, 1, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    });
}

// 更新玩家位置
function updatePlayer(keys, canvas, walls, enemies, explosions, createExplosion, playShootSound, playExplosionSound, score, updateScoreDisplay, lives, updateLivesDisplay, checkGameOver) {
    // 移动玩家
    if (keys.w && player.y > 0) {
        player.direction = 'up';
        player.y -= playerUpgrades.speed;
    }
    if (keys.s && player.y < canvas.height - player.height) {
        player.direction = 'down';
        player.y += playerUpgrades.speed;
    }
    if (keys.a && player.x > 0) {
        player.direction = 'left';
        player.x -= playerUpgrades.speed;
    }
    if (keys.d && player.x < canvas.width - player.width) {
        player.direction = 'right';
        player.x += playerUpgrades.speed;
    }
    
    // 射击
    if (keys.j) {
        const currentTime = Date.now();
        if (currentTime - lastBulletTime > playerUpgrades.fireRate) {
            fireBullet();
            playShootSound();
            lastBulletTime = currentTime;
        }
    }
    
    // 检测玩家与墙壁碰撞
    walls.forEach(wall => {
        if (checkCollision(player, wall)) {
            // 简单的碰撞响应：将玩家移回碰撞前的位置
            if (keys.w) player.y += playerUpgrades.speed;
            if (keys.s) player.y -= playerUpgrades.speed;
            if (keys.a) player.x += playerUpgrades.speed;
            if (keys.d) player.x -= playerUpgrades.speed;
        }
    });
}

// 发射子弹
function fireBullet() {
    let bulletX, bulletY;
    
    // 根据坦克方向确定子弹初始位置
    switch (player.direction) {
        case 'up':
            bulletX = player.x + player.width / 2 - 2;
            bulletY = player.y - 10;
            break;
        case 'right':
            bulletX = player.x + player.width;
            bulletY = player.y + player.height / 2 - 2;
            break;
        case 'down':
            bulletX = player.x + player.width / 2 - 2;
            bulletY = player.y + player.height;
            break;
        case 'left':
            bulletX = player.x - 10;
            bulletY = player.y + player.height / 2 - 2;
            break;
    }
    
    // 添加子弹
    player.bullets.push({
        x: bulletX,
        y: bulletY,
        width: 4,
        height: 10,
        direction: player.direction,
        speed: bulletSpeed
    });
}

// 更新子弹
function updateBullets(canvas, enemies, walls, explosions, createExplosion, playExplosionSound, score, updateScoreDisplay) {
    // 更新玩家子弹
    player.bullets.forEach((bullet, index) => {
        // 移动子弹
        switch (bullet.direction) {
            case 'up':
                bullet.y -= bullet.speed;
                break;
            case 'right':
                bullet.x += bullet.speed;
                break;
            case 'down':
                bullet.y += bullet.speed;
                break;
            case 'left':
                bullet.x -= bullet.speed;
                break;
        }
        
        // 子弹超出屏幕
        if (bullet.x < 0 || bullet.x > canvas.width || bullet.y < 0 || bullet.y > canvas.height) {
            player.bullets.splice(index, 1);
            return;
        }
        
        // 检测子弹与墙壁碰撞
        walls.forEach((wall, wallIndex) => {
            if (checkCollision(bullet, wall)) {
                player.bullets.splice(index, 1);
                walls.splice(wallIndex, 1);
            }
        });
        
        // 检测子弹与敌人碰撞
        enemies.forEach((enemy, enemyIndex) => {
            if (checkCollision(bullet, enemy)) {
                player.bullets.splice(index, 1);
                
                // 减少敌人生命值
                enemy.health -= playerUpgrades.bulletDamage;
                
                // 创建击中特效
                createExplosion(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, 15);
                
                // 如果敌人生命值为0，则消灭敌人
                if (enemy.health <= 0) {
                    createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                    playExplosionSound();
                    enemies.splice(enemyIndex, 1);
                    
                    // 根据敌人类型增加不同的分数
                    let points = 10;
                    if (enemy.type === 'fast') points = 15;
                    if (enemy.type === 'heavy') points = 25;
                    if (enemy.type === 'elite') points = 20;
                    
                    score += points;
                    updateScoreDisplay();
                }
            }
        });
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
export { player, playerLevel, playerUpgrades, initPlayer, drawPlayer, drawBullets, updatePlayer, updateBullets, checkCollision };