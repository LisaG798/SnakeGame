// 获取游戏元素
const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startButton = document.getElementById('start-btn');
const pauseButton = document.getElementById('pause-btn');
const restartButton = document.getElementById('restart-btn');
const speedSlider = document.getElementById('speed-slider');
const speedValue = document.getElementById('speed-value');

// 游戏配置
const gridSize = 20; // 网格大小
const tileCount = 20; // 网格数量
let speed = 7; // 游戏速度

// 设置画布大小
canvas.width = tileCount * gridSize;
canvas.height = tileCount * gridSize;

// 游戏状态
let gameRunning = false;
let gamePaused = false;
let gameOver = false;

// 蛇的初始位置和速度
let snake = [
    { x: 10, y: 10 } // 蛇头位置
];
let velocityX = 0;
let velocityY = 0;

// 食物位置
let food = {
    x: 5,
    y: 5
};

// 分数
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
highScoreElement.textContent = highScore;

// 上一次按键方向
let lastDirection = '';

// 游戏主循环
function gameLoop() {
    if (gameOver) {
        return;
    }

    if (gameRunning && !gamePaused) {
        setTimeout(function() {
            clearCanvas();
            moveSnake();
            drawFood();
            drawSnake();
            checkCollision();
            updateScore();
            requestAnimationFrame(gameLoop);
        }, 1000 / speed);
    } else if (gamePaused) {
        // 游戏暂停状态
        drawPausedMessage();
        requestAnimationFrame(gameLoop);
    }
}

// 清除画布
function clearCanvas() {
    ctx.fillStyle = '#e8f5e9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// 绘制蛇
function drawSnake() {
    ctx.fillStyle = '#4CAF50';
    
    // 绘制蛇身
    for (let i = 0; i < snake.length; i++) {
        // 蛇头使用不同颜色
        if (i === 0) {
            ctx.fillStyle = '#388E3C';
        } else {
            ctx.fillStyle = '#4CAF50';
        }
        
        ctx.fillRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize - 2, gridSize - 2);
        
        // 绘制蛇眼睛（只在蛇头上）
        if (i === 0) {
            ctx.fillStyle = 'white';
            
            // 根据移动方向确定眼睛位置
            if (velocityX === 1) { // 向右
                ctx.fillRect((snake[i].x * gridSize) + 12, (snake[i].y * gridSize) + 4, 4, 4);
                ctx.fillRect((snake[i].x * gridSize) + 12, (snake[i].y * gridSize) + 12, 4, 4);
            } else if (velocityX === -1) { // 向左
                ctx.fillRect((snake[i].x * gridSize) + 4, (snake[i].y * gridSize) + 4, 4, 4);
                ctx.fillRect((snake[i].x * gridSize) + 4, (snake[i].y * gridSize) + 12, 4, 4);
            } else if (velocityY === -1) { // 向上
                ctx.fillRect((snake[i].x * gridSize) + 4, (snake[i].y * gridSize) + 4, 4, 4);
                ctx.fillRect((snake[i].x * gridSize) + 12, (snake[i].y * gridSize) + 4, 4, 4);
            } else if (velocityY === 1) { // 向下
                ctx.fillRect((snake[i].x * gridSize) + 4, (snake[i].y * gridSize) + 12, 4, 4);
                ctx.fillRect((snake[i].x * gridSize) + 12, (snake[i].y * gridSize) + 12, 4, 4);
            } else { // 默认（游戏开始前）
                ctx.fillRect((snake[i].x * gridSize) + 12, (snake[i].y * gridSize) + 4, 4, 4);
                ctx.fillRect((snake[i].x * gridSize) + 12, (snake[i].y * gridSize) + 12, 4, 4);
            }
        }
    }
}

// 移动蛇
function moveSnake() {
    // 创建新的蛇头
    const head = { x: snake[0].x + velocityX, y: snake[0].y + velocityY };
    snake.unshift(head); // 添加到蛇身前面
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 吃到食物，生成新食物，不删除尾部（蛇变长）
        generateFood();
        score++;
        // 不再自动增加速度，由用户通过滑块控制
    } else {
        // 没吃到食物，删除尾部
        snake.pop();
    }
}

// 绘制食物
function drawFood() {
    ctx.fillStyle = '#FF5722';
    ctx.beginPath();
    const centerX = food.x * gridSize + gridSize / 2;
    const centerY = food.y * gridSize + gridSize / 2;
    const radius = gridSize / 2 - 2;
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
    
    // 添加食物光泽
    ctx.fillStyle = '#FFCCBC';
    ctx.beginPath();
    ctx.arc(centerX - radius/3, centerY - radius/3, radius/4, 0, 2 * Math.PI);
    ctx.fill();
}

// 生成食物
function generateFood() {
    // 随机生成食物位置
    function getRandomPosition() {
        return {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
    }
    
    // 生成食物并确保不在蛇身上
    let newFood;
    do {
        newFood = getRandomPosition();
        // 检查是否与蛇身重叠
        var overlapping = false;
        for (let i = 0; i < snake.length; i++) {
            if (newFood.x === snake[i].x && newFood.y === snake[i].y) {
                overlapping = true;
                break;
            }
        }
    } while (overlapping);
    
    food = newFood;
}

// 检查碰撞
function checkCollision() {
    const head = snake[0];
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        endGame();
        return;
    }
    
    // 检查是否撞到自己
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            endGame();
            return;
        }
    }
}

// 更新分数
function updateScore() {
    scoreElement.textContent = score;
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
    }
}

// 游戏结束
function endGame() {
    gameOver = true;
    gameRunning = false;
    drawGameOverMessage();
    updateButtonStates();
}

// 绘制游戏结束信息
function drawGameOverMessage() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.font = '30px Arial';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.font = '20px Arial';
    ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    ctx.fillText('按"重新开始"按钮再玩一次', canvas.width / 2, canvas.height / 2 + 50);
}

// 绘制暂停信息
function drawPausedMessage() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.font = '30px Arial';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2);
}

// 开始游戏
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        gameOver = false;
        updateButtonStates();
        gameLoop();
    }
}

// 暂停游戏
function pauseGame() {
    if (gameRunning) {
        gamePaused = !gamePaused;
        pauseButton.textContent = gamePaused ? '继续' : '暂停';
    }
}

// 重新开始游戏
function restartGame() {
    // 重置游戏状态
    snake = [{ x: 10, y: 10 }];
    velocityX = 0;
    velocityY = 0;
    lastDirection = '';
    score = 0;
    speed = parseInt(speedSlider.value);
    speedValue.textContent = speed;
    generateFood();
    
    // 重置游戏控制
    gameRunning = false;
    gamePaused = false;
    gameOver = false;
    
    // 更新按钮状态
    updateButtonStates();
    
    // 清除画布
    clearCanvas();
    drawSnake();
    drawFood();
}

// 更新按钮状态
function updateButtonStates() {
    startButton.disabled = gameRunning;
    pauseButton.disabled = !gameRunning || gameOver;
    restartButton.disabled = (!gameRunning && !gameOver) || (gameRunning && !gameOver && !gamePaused);
    
    if (gamePaused) {
        pauseButton.textContent = '继续';
    } else {
        pauseButton.textContent = '暂停';
    }
}

// 键盘控制
function handleKeyDown(e) {
    // 只有在游戏运行且未暂停时才响应方向键
    if (gameRunning && !gamePaused && !gameOver) {
        switch(e.key) {
            // 方向键
            case 'ArrowUp':
                if (lastDirection !== 'down') {
                    velocityX = 0;
                    velocityY = -1;
                    lastDirection = 'up';
                }
                break;
            case 'ArrowDown':
                if (lastDirection !== 'up') {
                    velocityX = 0;
                    velocityY = 1;
                    lastDirection = 'down';
                }
                break;
            case 'ArrowLeft':
                if (lastDirection !== 'right') {
                    velocityX = -1;
                    velocityY = 0;
                    lastDirection = 'left';
                }
                break;
            case 'ArrowRight':
                if (lastDirection !== 'left') {
                    velocityX = 1;
                    velocityY = 0;
                    lastDirection = 'right';
                }
                break;
                
            // WASD键
            case 'w':
            case 'W':
                if (lastDirection !== 'down') {
                    velocityX = 0;
                    velocityY = -1;
                    lastDirection = 'up';
                }
                break;
            case 's':
            case 'S':
                if (lastDirection !== 'up') {
                    velocityX = 0;
                    velocityY = 1;
                    lastDirection = 'down';
                }
                break;
            case 'a':
            case 'A':
                if (lastDirection !== 'right') {
                    velocityX = -1;
                    velocityY = 0;
                    lastDirection = 'left';
                }
                break;
            case 'd':
            case 'D':
                if (lastDirection !== 'left') {
                    velocityX = 1;
                    velocityY = 0;
                    lastDirection = 'right';
                }
                break;
                
            // 空格键暂停/继续
            case ' ':
                pauseGame();
                break;
        }
    }
    
    // 防止方向键滚动页面
    if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }
}

// 触摸控制（适用于移动设备）
let touchStartX = 0;
let touchStartY = 0;

function handleTouchStart(e) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    e.preventDefault();
}

function handleTouchMove(e) {
    if (!gameRunning || gamePaused || gameOver) return;
    
    e.preventDefault();
    
    const touchEndX = e.touches[0].clientX;
    const touchEndY = e.touches[0].clientY;
    
    const dx = touchEndX - touchStartX;
    const dy = touchEndY - touchStartY;
    
    // 确定主要的滑动方向
    if (Math.abs(dx) > Math.abs(dy)) {
        // 水平滑动
        if (dx > 0 && lastDirection !== 'left') {
            // 向右滑动
            velocityX = 1;
            velocityY = 0;
            lastDirection = 'right';
        } else if (dx < 0 && lastDirection !== 'right') {
            // 向左滑动
            velocityX = -1;
            velocityY = 0;
            lastDirection = 'left';
        }
    } else {
        // 垂直滑动
        if (dy > 0 && lastDirection !== 'up') {
            // 向下滑动
            velocityX = 0;
            velocityY = 1;
            lastDirection = 'down';
        } else if (dy < 0 && lastDirection !== 'down') {
            // 向上滑动
            velocityX = 0;
            velocityY = -1;
            lastDirection = 'up';
        }
    }
    
    // 更新触摸起始位置
    touchStartX = touchEndX;
    touchStartY = touchEndY;
}

// 更新游戏速度
function updateGameSpeed() {
    speed = parseInt(speedSlider.value);
    speedValue.textContent = speed;
    // 如果游戏正在运行，不需要重新启动游戏循环，因为下一次循环会使用新的速度值
}

// 初始化游戏
function initGame() {
    // 绘制初始状态
    clearCanvas();
    drawSnake();
    generateFood();
    drawFood();
    updateButtonStates();
    
    // 设置初始速度值
    speedValue.textContent = speedSlider.value;
    
    // 添加事件监听器
    startButton.addEventListener('click', startGame);
    pauseButton.addEventListener('click', pauseGame);
    restartButton.addEventListener('click', restartGame);
    speedSlider.addEventListener('input', updateGameSpeed);
    document.addEventListener('keydown', handleKeyDown);
    
    // 添加触摸事件（适用于移动设备）
    canvas.addEventListener('touchstart', handleTouchStart, false);
    canvas.addEventListener('touchmove', handleTouchMove, false);
}

// 当页面加载完成后初始化游戏
window.onload = initGame;