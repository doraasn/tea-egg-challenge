// 主游戏逻辑
class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.renderer = new Renderer(canvas);
        this.physics = new Physics();
        this.inputHandler = new InputHandler(canvas);
        
        this.state = 'menu'; // menu, levelSelect, tutorial, drawing, playing, win, lose, pause
        this.currentLevel = 0;
        this.levelData = null;
        this.unlockedLevels = this.loadProgress();
        
        this.bed = null;
        this.sleeper = null;
        this.demons = [];
        this.strokes = [];
        this.obstacles = [];
        
        this.animationId = null;
        this.lastTime = 0;
        this.frameCount = 0;
        this.settleCount = 0;
        
        this.setupInputHandlers();
        this.startGameLoop();
    }

    // 加载进度
    loadProgress() {
        const saved = localStorage.getItem('teaEggProgress');
        return saved ? parseInt(saved) : 1;
    }

    // 保存进度
    saveProgress() {
        localStorage.setItem('teaEggProgress', this.unlockedLevels.toString());
    }

    // 设置输入处理
    setupInputHandlers() {
        this.inputHandler.onStrokeComplete = (stroke) => {
            if (this.state === 'drawing') {
                this.strokes.push(stroke);
            }
        };

        this.canvas.addEventListener('click', (e) => {
            this.handleClick(e);
        });

        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.togglePause();
            } else if (e.key === 'z' && e.ctrlKey) {
                this.undoStroke();
            }
        });
    }

    // 处理点击
    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const canvasX = x * scaleX;
        const canvasY = y * scaleY;
        
        switch (this.state) {
            case 'menu':
                this.handleMenuClick(canvasX, canvasY);
                break;
            case 'levelSelect':
                this.handleLevelSelectClick(canvasX, canvasY);
                break;
            case 'tutorial':
                this.handleTutorialClick(canvasX, canvasY);
                break;
            case 'drawing':
                this.handleDrawingClick(canvasX, canvasY);
                break;
            case 'win':
            case 'lose':
                this.handleResultClick(canvasX, canvasY);
                break;
            case 'pause':
                this.handlePauseClick(canvasX, canvasY);
                break;
        }
    }

    // 菜单点击
    handleMenuClick(x, y) {
        // 开始游戏按钮
        if (this.isPointInRect(x, y, this.canvas.width / 2 - 80, 300, 160, 50)) {
            this.state = 'levelSelect';
        }
        // 教程按钮
        else if (this.isPointInRect(x, y, this.canvas.width / 2 - 80, 370, 160, 50)) {
            this.state = 'tutorial';
        }
    }

    // 关卡选择点击
    handleLevelSelectClick(x, y) {
        const cols = 5;
        const cellW = 120;
        const cellH = 80;
        const padding = 20;
        const startX = (this.canvas.width - (cols * (cellW + padding) - padding)) / 2;
        const startY = 100;
        
        for (let i = 0; i < LEVELS.length; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const cellX = startX + col * (cellW + padding);
            const cellY = startY + row * (cellH + padding);
            
            if (this.isPointInRect(x, y, cellX, cellY, cellW, cellH)) {
                if (i < this.unlockedLevels) {
                    this.loadLevel(i);
                }
                break;
            }
        }
    }

    // 教程点击
    handleTutorialClick(x, y) {
        if (this.isPointInRect(x, y, this.canvas.width / 2 - 60, this.canvas.height - 80, 120, 40)) {
            this.state = 'menu';
        }
    }

    // 绘制状态点击
    handleDrawingClick(x, y) {
        // 开始按钮
        if (this.isPointInRect(x, y, this.canvas.width / 2 - 60, this.canvas.height - 60, 120, 40)) {
            this.startSimulation();
        }
    }

    // 结果点击
    handleResultClick(x, y) {
        const boxY = this.canvas.height / 2 - 100;
        const btnY = boxY + 130;
        
        // 重试按钮
        if (this.isPointInRect(x, y, this.canvas.width / 2 - 110, btnY, 100, 35)) {
            this.loadLevel(this.currentLevel);
        }
        
        // 下一关按钮
        if (this.state === 'win' && this.isPointInRect(x, y, this.canvas.width / 2 + 10, btnY, 100, 35)) {
            this.nextLevel();
        }
    }

    // 暂停点击
    handlePauseClick(x, y) {
        const boxY = this.canvas.height / 2 - 100;
        
        // 继续
        if (this.isPointInRect(x, y, this.canvas.width / 2 - 50, boxY + 70, 100, 35)) {
            this.state = 'playing';
        }
        // 重试
        else if (this.isPointInRect(x, y, this.canvas.width / 2 - 50, boxY + 120, 100, 35)) {
            this.loadLevel(this.currentLevel);
        }
        // 主菜单
        else if (this.isPointInRect(x, y, this.canvas.width / 2 - 50, boxY + 170, 100, 35)) {
            this.state = 'menu';
        }
    }

    // 点在矩形内检测
    isPointInRect(px, py, rx, ry, rw, rh) {
        return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
    }

    // 加载关卡
    loadLevel(levelIndex) {
        this.currentLevel = levelIndex;
        this.levelData = LEVELS[levelIndex];
        
        // 创建床
        this.bed = new Bed(
            this.levelData.bed.x,
            this.levelData.bed.y,
            this.levelData.bed.width,
            this.levelData.bed.height,
            this.levelData.bed.moveX || 0,
            this.levelData.bed.moveSpeed || 0
        );
        
        // 创建小人
        this.sleeper = new Sleeper(
            this.levelData.sleeper.x + (this.bed.x - this.levelData.bed.x),
            this.levelData.sleeper.y,
            this.levelData.sleeper.width,
            this.levelData.sleeper.height
        );
        
        // 创建恶魔
        this.demons = this.levelData.demons.map(d => 
            new Demon(d.x, d.y, d.scythe)
        );
        
        // 创建障碍物
        this.obstacles = (this.levelData.obstacles || []).map(o => 
            new Obstacle(o.x, o.y, o.width, o.height)
        );
        
        // 清空笔迹
        this.strokes = [];
        this.inputHandler.clearStrokes();
        
        // 设置物理参数
        this.physics.gravity = this.levelData.gravity || 0.3;
        
        // 重置计数器
        this.frameCount = 0;
        this.settleCount = 0;
        
        this.state = 'drawing';
    }

    // 开始模拟
    startSimulation() {
        if (this.strokes.length === 0) {
            alert('请先画出保护笔迹！');
            return;
        }
        this.state = 'playing';
        this.frameCount = 0; // 重置帧计数器
    }

    // 撤销笔迹
    undoStroke() {
        if (this.state === 'drawing') {
            const removed = this.inputHandler.undoLastStroke();
            if (removed) {
                this.strokes.pop();
            }
        }
    }

    // 切换暂停
    togglePause() {
        if (this.state === 'playing') {
            this.state = 'pause';
        } else if (this.state === 'pause') {
            this.state = 'playing';
        }
    }

    // 下一关
    nextLevel() {
        if (this.currentLevel < LEVELS.length - 1) {
            this.loadLevel(this.currentLevel + 1);
        } else {
            this.state = 'menu';
        }
    }

    // 更新游戏状态
    update() {
        if (this.state !== 'playing') return;
        
        // 更新床（如果可移动）
        this.bed.update();
        
        // 更新小人位置（跟随床）
        this.sleeper.x = this.bed.x + 20;
        
        // 更新恶魔（镰刀旋转）
        for (const demon of this.demons) {
            demon.update();
        }
        
        // 更新笔迹物理 - 使用正确的更新方法
        for (const stroke of this.strokes) {
            // 应用重力
            stroke.vy += this.physics.gravity;
            
            // 应用摩擦
            stroke.vx *= this.physics.friction;
            stroke.vy *= this.physics.friction;
            
            // 使用Stroke自己的updatePosition方法移动所有点
            stroke.updatePosition(stroke.vx, stroke.vy);
        }
        
        // 碰撞检测
        this.checkCollisions();
        
        // 检查胜负
        this.checkGameResult();
    }

    // 碰撞检测
    checkCollisions() {
        const sleeperBounds = this.sleeper.getBounds();
        const groundY = this.canvas.height - 50;
        
        for (const demon of this.demons) {
            const scytheBounds = demon.getScytheBounds();
            
            // 镰刀与小人碰撞 - 使用圆形碰撞检测
            const sleeperCenterX = sleeperBounds.x + sleeperBounds.width / 2;
            const sleeperCenterY = sleeperBounds.y + sleeperBounds.height / 2;
            const dx = scytheBounds.tipX - sleeperCenterX;
            const dy = scytheBounds.tipY - sleeperCenterY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const collisionDist = scytheBounds.radius + Math.max(sleeperBounds.width, sleeperBounds.height) / 2;
            
            if (dist < collisionDist) {
                this.state = 'lose';
                return;
            }
            
            // 镰刀柄与小人碰撞 - 线段与矩形碰撞
            if (this.physics.checkLineRectCollision(scytheBounds.line, sleeperBounds)) {
                this.state = 'lose';
                return;
            }
            
            // 镰刀与笔迹碰撞 - 推开笔迹
            for (const stroke of this.strokes) {
                // 检查镰刀尖端与笔迹整体碰撞
                const strokeBounds = stroke.getBounds();
                const strokeCenterX = strokeBounds.x + strokeBounds.width / 2;
                const strokeCenterY = strokeBounds.y + strokeBounds.height / 2;
                const strokeDx = scytheBounds.tipX - strokeCenterX;
                const strokeDy = scytheBounds.tipY - strokeCenterY;
                const strokeDist = Math.sqrt(strokeDx * strokeDx + strokeDy * strokeDy);
                
                // 如果镰刀尖端靠近笔迹，推开笔迹
                if (strokeDist < scytheBounds.radius + Math.max(strokeBounds.width, strokeBounds.height) / 2) {
                    // 力方向：从镰刀尖端指向笔迹中心（推开）
                    const pushX = -strokeDx * 0.2;
                    const pushY = -strokeDy * 0.2 - 3; // 向上推
                    stroke.applyForce(pushX, pushY);
                }
                
                // 镰刀柄与笔迹碰撞（一次检查，不在循环内）
                if (this.physics.checkLineRectCollision(scytheBounds.line, strokeBounds)) {
                    stroke.applyForce(0, -2);
                }
            }
            
            // 镰刀与障碍物碰撞
            for (const obs of this.obstacles) {
                const obsBounds = obs.getBounds();
                if (this.physics.checkCircleRectCollision(
                    { x: scytheBounds.tipX, y: scytheBounds.tipY, radius: scytheBounds.radius },
                    obsBounds
                )) {
                    demon.rotateSpeed *= 0.99;
                }
            }
        }
        
        // 笔迹与地面碰撞
        for (const stroke of this.strokes) {
            let onGround = false;
            for (const p of stroke.points) {
                if (p.y > groundY) {
                    p.y = groundY;
                    onGround = true;
                }
            }
            if (onGround) {
                stroke.vy = 0;
                // 如果速度很小，设为静止
                if (Math.abs(stroke.vx) < 0.5) {
                    stroke.vx = 0;
                }
            }
        }
    }

    // 检查游戏结果
    checkGameResult() {
        // 如果已经是输赢状态，不再检查
        if (this.state === 'win' || this.state === 'lose') return;
        
        // 如果没有笔迹，不检查
        if (this.strokes.length === 0) return;
        
        const groundY = this.canvas.height - 50;
        
        // 检查笔迹是否都静止在地面上
        const strokesSettled = this.strokes.every(s => {
            // 检查是否在地面上
            const onGround = s.points.some(p => Math.abs(p.y - groundY) < 2);
            if (!onGround) return false;
            
            // 在地面上，检查速度
            return Math.abs(s.vx) < 1 && Math.abs(s.vy) < 1;
        });
        
        // 如果笔迹静止，开始倒计时
        if (strokesSettled) {
            this.settleCount++;
        } else {
            this.settleCount = 0;
        }
        
        // 笔迹静止2秒后判赢（约120帧）
        if (this.settleCount > 120) {
            this.state = 'win';
            if (this.currentLevel + 1 >= this.unlockedLevels) {
                this.unlockedLevels = this.currentLevel + 2;
                this.saveProgress();
            }
        }
    }

    // 游戏主循环
    startGameLoop() {
        const gameLoop = (timestamp) => {
            const deltaTime = timestamp - this.lastTime;
            this.lastTime = timestamp;
            this.frameCount++;
            
            this.update();
            this.render();
            
            this.animationId = requestAnimationFrame(gameLoop);
        };
        
        this.animationId = requestAnimationFrame(gameLoop);
    }

    // 渲染
    render() {
        this.renderer.clear();
        
        switch (this.state) {
            case 'menu':
                this.renderMenu();
                break;
            case 'levelSelect':
                this.renderer.drawLevelSelect(LEVELS, this.unlockedLevels);
                break;
            case 'tutorial':
                this.renderer.drawTutorial();
                break;
            case 'drawing':
            case 'playing':
            case 'win':
            case 'lose':
            case 'pause':
                this.renderer.drawBackground();
                this.renderer.drawGameState(this);
                this.renderer.drawUI(this);
                if (this.state === 'pause') {
                    this.renderer.drawPauseMenu();
                }
                break;
        }
    }

    // 渲染菜单
    renderMenu() {
        const ctx = this.renderer.ctx;
        
        this.renderer.drawBackground();
        
        // 标题
        ctx.fillStyle = '#333';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('茶叶蛋大挑战', this.canvas.width / 2, 150);
        
        // 副标题
        ctx.font = '20px Arial';
        ctx.fillStyle = '#666';
        ctx.fillText('物理绘画保护游戏', this.canvas.width / 2, 190);
        
        // 装饰
        ctx.font = '60px Arial';
        ctx.fillText('🥚', this.canvas.width / 2, 270);
        
        // 开始按钮
        this.renderer.drawButton(
            this.canvas.width / 2 - 80,
            300,
            160,
            50,
            '开始游戏',
            '#4CAF50'
        );
        
        // 教程按钮
        this.renderer.drawButton(
            this.canvas.width / 2 - 80,
            370,
            160,
            50,
            '游戏教程',
            '#2196F3'
        );
        
        // 版本信息
        ctx.font = '12px Arial';
        ctx.fillStyle = '#999';
        ctx.fillText('v1.0', this.canvas.width / 2, this.canvas.height - 20);
        
        ctx.textAlign = 'left';
    }
}

// 初始化游戏
window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas');
    canvas.width = 800;
    canvas.height = 600;
    
    window.game = new Game(canvas);
});