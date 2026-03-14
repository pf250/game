// 敌人模块

import { getDifficultyLevel } from './utils.js';

// 敌人坦克
const enemies = [];
let enemySpawnInterval = 1000; // 每1秒生成一个敌人
let lastEnemySpawn = 0;

// 子弹配置
const bulletSpeed = 8;

// 初始化敌人
function initEnemies() {
    enemies.length = 0;
    lastEnemySpawn = 0;
    enemySpawnInterval = 1000;
}

function setEnemySpawnInterval(value) {
    enemySpawnInterval = value;
}

// 绘制敌人坦克
function drawEnemies(ctx) {
    enemies.forEach(enemy => {
        ctx.save();
        ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
        
        // 敌人总是向下移动
        ctx.rotate(Math.PI);
        
        // 绘制坦克主体（六边形）
        ctx.fillStyle = enemy.color;
        ctx.beginPath();
        ctx.moveTo(0, -enemy.height / 2);
        ctx.lineTo(enemy.width / 2, -enemy.height / 4);
        ctx.lineTo(enemy.width / 2, enemy.height / 4);
        ctx.lineTo(0, enemy.height / 2);
        ctx.lineTo(-enemy.width / 2, enemy.height / 4);
        ctx.lineTo(-enemy.width / 2, -enemy.height / 4);
        ctx.closePath();
        ctx.fill();
        
        // 绘制炮塔
        ctx.fillStyle = enemy.color.replace(')', ', 0.8)').replace('rgb', 'rgba');
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制炮管
        ctx.fillStyle = enemy.color.replace(')', ', 0.8)').replace('rgb', 'rgba');
        ctx.fillRect(-3, -enemy.height / 2 - 15, 6, 25);
        
        // 绘制轮子
        ctx.fillStyle = '#34495e';
        ctx.beginPath();
        ctx.arc(-enemy.width / 3, enemy.height / 2, 6, 0, Math.PI * 2);
        ctx.arc(enemy.width / 3, enemy.height / 2, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制高光
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.moveTo(0, -enemy.height / 2);
        ctx.lineTo(enemy.width / 3, -enemy.height / 4);
        ctx.lineTo(enemy.width / 3, 0);
        ctx.lineTo(0, -enemy.height / 4);
        ctx.closePath();
        ctx.fill();
        
        // 绘制敌人标志
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(5, 5);
        ctx.lineTo(-5, 5);
        ctx.closePath();
        ctx.fill();
        
        // 绘制生命值条（如果生命值大于1）
        if (enemy.health > 1) {
            ctx.restore();
            ctx.save();
            
            // 生命值条背景
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(enemy.x, enemy.y - 10, enemy.width, 5);
            
            // 生命值条
            const healthPercent = enemy.health / enemy.maxHealth;
            ctx.fillStyle = healthPercent > 0.5 ? '#27ae60' : healthPercent > 0.2 ? '#f39c12' : '#e74c3c';
            ctx.fillRect(enemy.x, enemy.y - 10, enemy.width * healthPercent, 5);
            
            ctx.restore();
        } else {
            ctx.restore();
        }
    });
}

// 绘制敌人子弹
function drawEnemyBullets(ctx) {
    enemies.forEach(enemy => {
        enemy.bullets.forEach(bullet => {
            ctx.save();
            ctx.translate(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2);
            
            // 敌人子弹总是向下
            ctx.rotate(Math.PI);
            
            // 绘制子弹（圆形）
            ctx.fillStyle = '#e67e22';
            ctx.beginPath();
            ctx.arc(0, 0, 4, 0, Math.PI * 2);
            ctx.fill();
            
            // 绘制子弹尾迹
            ctx.fillStyle = 'rgba(230, 126, 34, 0.6)';
            ctx.beginPath();
            ctx.arc(0, 10, 2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'rgba(230, 126, 34, 0.3)';
            ctx.beginPath();
            ctx.arc(0, 15, 1, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        });
    });
}

// 更新敌人
function updateEnemies(canvas, walls, player, createExplosion, playExplosionSound, decreaseLives, checkGameOver, gameRunning) {
    // 生成敌人
    const currentTime = Date.now();
    if (currentTime - lastEnemySpawn > enemySpawnInterval && gameRunning) {
        spawnEnemy(canvas);
        // 难度增加时可能生成多个敌人
        if (getDifficultyLevel() > 5 && Math.random() < 0.3) {
            spawnEnemy(canvas);
        }
        lastEnemySpawn = currentTime;
    }
    
    // 更新敌人位置
    enemies.forEach((enemy, index) => {
        // 根据难度增加敌人速度
        const speedMultiplier = 1 + (getDifficultyLevel() - 1) * 0.1;
        enemy.y += enemy.speed * speedMultiplier;
        
        // 敌人超出屏幕底部
        if (enemy.y > canvas.height) {
            enemies.splice(index, 1);
            decreaseLives();
            checkGameOver();
        }
        
        // 敌人随机射击（不同类型敌人射击概率不同）
        let fireChance = 0.01 + (getDifficultyLevel() - 1) * 0.002;
        if (enemy.type === 'elite') fireChance = 0.02 + (getDifficultyLevel() - 1) * 0.003;
        if (enemy.type === 'heavy') fireChance = 0.005 + (getDifficultyLevel() - 1) * 0.001;
        
        if (Math.random() < fireChance) {
            enemyFireBullet(enemy);
        }
        
        // 检测敌人与墙壁碰撞
        walls.forEach(wall => {
            if (checkCollision(enemy, wall)) {
                enemy.y -= enemy.speed * speedMultiplier;
            }
        });
        
        // 检测敌人与玩家碰撞
        if (checkCollision(enemy, player)) {
            createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
            playExplosionSound();
            enemies.splice(index, 1);
            decreaseLives();
            checkGameOver();
        }
    });
}

// 生成敌人
function spawnEnemy(canvas) {
    const enemyTypes = [
        { type: 'normal', speed: 1, health: 1, color: '#e74c3c', size: 40 },
        { type: 'fast', speed: 1.5, health: 1, color: '#f39c12', size: 35 },
        { type: 'heavy', speed: 0.7, health: 3, color: '#9b59b6', size: 45 },
        { type: 'elite', speed: 1.2, health: 2, color: '#e67e22', size: 40 }
    ];
    
    // 根据难度调整敌人类型概率
    let normalChance = 0.6 - (getDifficultyLevel() - 1) * 0.05;
    let fastChance = 0.2 + (getDifficultyLevel() - 1) * 0.02;
    let heavyChance = 0.15 + (getDifficultyLevel() - 1) * 0.02;
    let eliteChance = 0.05 + (getDifficultyLevel() - 1) * 0.01;
    
    // 确保概率总和为1
    const total = normalChance + fastChance + heavyChance + eliteChance;
    normalChance /= total;
    fastChance /= total;
    heavyChance /= total;
    eliteChance /= total;
    
    // 根据概率选择敌人类型
    let enemyType;
    const rand = Math.random();
    if (rand < normalChance) {
        enemyType = enemyTypes[0]; // 普通敌人
    } else if (rand < normalChance + fastChance) {
        enemyType = enemyTypes[1]; // 快速敌人
    } else if (rand < normalChance + fastChance + heavyChance) {
        enemyType = enemyTypes[2]; // 重型敌人
    } else {
        enemyType = enemyTypes[3]; // 精英敌人
    }
    
    enemies.push({
        x: Math.random() * (canvas.width - enemyType.size),
        y: -enemyType.size,
        width: enemyType.size,
        height: enemyType.size,
        type: enemyType.type,
        speed: enemyType.speed,
        health: enemyType.health,
        maxHealth: enemyType.health,
        color: enemyType.color,
        bullets: []
    });
}

// 敌人发射子弹
function enemyFireBullet(enemy) {
    enemy.bullets.push({
        x: enemy.x + enemy.width / 2 - 2,
        y: enemy.y + enemy.height,
        width: 4,
        height: 10,
        direction: 'down',
        speed: bulletSpeed * 0.7
    });
}

// 更新敌人子弹
function updateEnemyBullets(canvas, walls, player, createExplosion, decreaseLives, checkGameOver) {
    enemies.forEach(enemy => {
        enemy.bullets.forEach((bullet, index) => {
            // 移动子弹
            bullet.y += bullet.speed;
            
            // 子弹超出屏幕
            if (bullet.y > canvas.height) {
                enemy.bullets.splice(index, 1);
                return;
            }
            
            // 检测子弹与墙壁碰撞
            walls.forEach((wall, wallIndex) => {
                if (checkCollision(bullet, wall)) {
                    enemy.bullets.splice(index, 1);
                    walls.splice(wallIndex, 1);
                }
            });
            
            // 检测子弹与玩家碰撞
            if (checkCollision(bullet, player)) {
                enemy.bullets.splice(index, 1);
                createExplosion(bullet.x + bullet.width / 2, bullet.y + bullet.height / 2, 20);
                decreaseLives();
                checkGameOver();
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
export { enemies, enemySpawnInterval, initEnemies, drawEnemies, drawEnemyBullets, updateEnemies, updateEnemyBullets, checkCollision, setEnemySpawnInterval };