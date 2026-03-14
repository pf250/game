// 背景和环境元素模块

// 游戏背景和环境元素
const clouds = [];

// 初始化云朵
function initClouds(canvas) {
    clouds.length = 0;
    for (let i = 0; i < 5; i++) {
        clouds.push({
            x: Math.random() * canvas.width,
            y: Math.random() * 150,
            size: 50 + Math.random() * 50,
            speed: 0.2 + Math.random() * 0.3
        });
    }
}

// 更新云朵
function updateClouds(canvas) {
    clouds.forEach(cloud => {
        cloud.x += cloud.speed;
        if (cloud.x > canvas.width + cloud.size) {
            cloud.x = -cloud.size;
            cloud.y = Math.random() * 150;
        }
    });
}

// 绘制背景
function drawBackground(ctx, canvas) {
    // 绘制天空渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1e3c72');
    gradient.addColorStop(1, '#2a5298');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制云朵
    clouds.forEach(cloud => {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(cloud.x, cloud.y, cloud.size * 0.5, 0, Math.PI * 2);
        ctx.arc(cloud.x + cloud.size * 0.3, cloud.y - cloud.size * 0.1, cloud.size * 0.4, 0, Math.PI * 2);
        ctx.arc(cloud.x + cloud.size * 0.6, cloud.y, cloud.size * 0.5, 0, Math.PI * 2);
        ctx.arc(cloud.x + cloud.size * 0.3, cloud.y + cloud.size * 0.1, cloud.size * 0.4, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // 绘制地面
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
    
    // 绘制地面纹理
    ctx.fillStyle = '#34495e';
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.fillRect(i, canvas.height - 20, 20, 20);
    }
}

// 导出模块
export { initClouds, updateClouds, drawBackground };