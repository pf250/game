// 音频系统模块

// 音频系统
let audioContext;

// 初始化音频上下文
function initAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// 创建音效
function createSound(frequency, duration, type = 'sine') {
    initAudioContext();
    if (!audioContext) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

// 播放射击音效
function playShootSound() {
    createSound(800, 0.1, 'square');
}

// 播放爆炸音效
function playExplosionSound() {
    createSound(200, 0.3, 'sawtooth');
    setTimeout(() => createSound(100, 0.2, 'sawtooth'), 100);
}

// 播放道具获取音效
function playPowerupSound() {
    createSound(1200, 0.2, 'sine');
    setTimeout(() => createSound(1600, 0.15, 'sine'), 100);
}

// 播放背景音乐
function playBackgroundMusic(gameRunning) {
    // 简单的背景音乐旋律
    const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
    let noteIndex = 0;
    
    function playNextNote() {
        if (!gameRunning) return;
        
        createSound(notes[noteIndex], 0.3, 'sine');
        noteIndex = (noteIndex + 1) % notes.length;
        
        setTimeout(playNextNote, 400);
    }
    
    playNextNote();
}

// 导出模块
export { initAudioContext, playShootSound, playExplosionSound, playPowerupSound, playBackgroundMusic };