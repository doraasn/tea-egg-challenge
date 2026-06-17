// 渲染器
class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
    }

    // 清除画布
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // 绘制背景（网格纸效果）
    drawBackground() {
        const ctx = this.ctx;
        
        // 背景色 - 浅米色
        ctx.fillStyle = '#FAFAF0';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 网格线 - 浅灰色
        ctx.strokeStyle = '#E8E8E8';
        ctx.lineWidth = 1;
        
        const gridSize = 30;
        
        // 垂直线
        for (let x = 0; x < this.canvas.width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.canvas.height);
            ctx.stroke();
        }
        
        // 水平线
        for (let y = 0; y < this.canvas.height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.canvas.width, y);
            ctx.stroke();
        }
        
        // 地面 - 实心填充
        const groundY = this.canvas.height - 50;
        ctx.fillStyle = '#8B7355';
        ctx.fillRect(0, groundY, this.canvas.width, 50);
        
        // 地面线
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        ctx.lineTo(this.canvas.width, groundY);
        ctx.stroke();
        
        // 小草装饰
        ctx.fillStyle = '#228B22';
        for (let x = 50; x < this.canvas.width; x += 60) {
            ctx.beginPath();
            ctx.moveTo(x, groundY);
            ctx.lineTo(x - 4, groundY - 10);
            ctx.lineTo(x, groundY - 4);
            ctx.lineTo(x + 4, groundY - 12);
            ctx.lineTo(x + 2, groundY);
            ctx.fill();
        }
    }

    // 绘制游戏状态
    drawGameState(game) {
        // 绘制所有实体
        if (game.bed) game.bed.draw(this.ctx);
        if (game.sleeper) game.sleeper.draw(this.ctx);
        
        // 绘制障碍物
        if (game.obstacles) {
            for (const obs of game.obstacles) {
                obs.draw(this.ctx);
            }
        }
        
        // 绘制恶魔
        for (const demon of game.demons) {
            demon.draw(this.ctx);
        }
        
        // 绘制笔迹
        for (const stroke of game.strokes) {
            stroke.draw(this.ctx);
        }
        
        // 绘制当前正在画的笔迹
        const currentStroke = game.inputHandler.getCurrentStroke();
        if (currentStroke) {
            currentStroke.draw(this.ctx);
        }
    }

    // 绘制UI
    drawUI(game) {
        const ctx = this.ctx;
        
        // 关卡信息
        ctx.fillStyle = '#333';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`第 ${game.currentLevel + 1} 关`, 20, 30);
        
        // 关卡名称
        ctx.font = '16px Arial';
        ctx.fillStyle = '#666';
        ctx.fillText(game.levelData.name, 20, 55);
        
        // 笔迹数量
        ctx.font = '14px Arial';
        ctx.fillStyle = '#444';
        ctx.textAlign = 'right';
        ctx.fillText(`笔迹: ${game.strokes.length}`, this.canvas.width - 20, 30);
        
        // 提示信息
        if (game.state === 'drawing') {
            ctx.font = '14px Arial';
            ctx.fillStyle = '#666';
            ctx.textAlign = 'center';
            ctx.fillText(game.levelData.hint, this.canvas.width / 2, 30);
        }
        
        // 开始按钮
        if (game.state === 'drawing') {
            this.drawButton(
                this.canvas.width / 2 - 60,
                this.canvas.height - 60,
                120,
                40,
                '开始',
                '#4CAF50'
            );
        }
        
        // 游戏结果
        if (game.state === 'win') {
            this.drawResultScreen('过关！', '#4CAF50', game);
        } else if (game.state === 'lose') {
            this.drawResultScreen('失败！', '#F44336', game);
        }
    }

    // 绘制按钮
    drawButton(x, y, width, height, text, color) {
        const ctx = this.ctx;
        
        // 按钮阴影
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(x + 2, y + 2, width, height);
        
        // 按钮背景
        ctx.fillStyle = color;
        ctx.fillRect(x, y, width, height);
        
        // 按钮边框
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);
        
        // 按钮文字
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x + width / 2, y + height / 2);
        
        // 重置对齐
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
    }

    // 绘制结果屏幕
    drawResultScreen(text, color, game) {
        const ctx = this.ctx;
        
        // 半透明背景
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 结果框
        const boxX = this.canvas.width / 2 - 150;
        const boxY = this.canvas.height / 2 - 100;
        const boxW = 300;
        const boxH = 200;
        
        ctx.fillStyle = '#FFF';
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        
        // 文字
        ctx.fillStyle = color;
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(text, this.canvas.width / 2, boxY + 60);
        
        // 统计信息
        ctx.fillStyle = '#333';
        ctx.font = '16px Arial';
        ctx.fillText(`使用笔迹: ${game.strokes.length}`, this.canvas.width / 2, boxY + 100);
        
        // 按钮
        const btnY = boxY + 130;
        
        // 重试按钮
        this.drawButton(
            this.canvas.width / 2 - 110,
            btnY,
            100,
            35,
            '重试',
            '#FF9800'
        );
        
        // 下一关按钮（仅胜利时显示）
        if (text === '过关！') {
            this.drawButton(
                this.canvas.width / 2 + 10,
                btnY,
                100,
                35,
                '下一关',
                '#4CAF50'
            );
        }
    }

    // 绘制关卡选择
    drawLevelSelect(levels, unlockedLevels) {
        const ctx = this.ctx;
        
        // 背景
        this.drawBackground();
        
        // 标题
        ctx.fillStyle = '#333';
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('选择关卡', this.canvas.width / 2, 60);
        
        // 关卡网格
        const cols = 5;
        const cellW = 120;
        const cellH = 80;
        const padding = 20;
        const startX = (this.canvas.width - (cols * (cellW + padding) - padding)) / 2;
        const startY = 100;
        
        for (let i = 0; i < levels.length; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = startX + col * (cellW + padding);
            const y = startY + row * (cellH + padding);
            const unlocked = i < unlockedLevels;
            
            // 关卡框
            ctx.fillStyle = unlocked ? '#4CAF50' : '#CCC';
            ctx.fillRect(x, y, cellW, cellH);
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, cellW, cellH);
            
            // 关卡号
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(i + 1, x + cellW / 2, y + 30);
            
            // 关卡名
            ctx.font = '12px Arial';
            ctx.fillText(levels[i].name, x + cellW / 2, y + 55);
            
            // 锁定图标
            if (!unlocked) {
                ctx.fillStyle = '#666';
                ctx.font = '24px Arial';
                ctx.fillText('🔒', x + cellW / 2, y + 35);
            }
        }
        
        // 重置对齐
        ctx.textAlign = 'left';
    }

    // 绘制暂停菜单
    drawPauseMenu() {
        const ctx = this.ctx;
        
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        const boxX = this.canvas.width / 2 - 120;
        const boxY = this.canvas.height / 2 - 100;
        
        ctx.fillStyle = '#FFF';
        ctx.fillRect(boxX, boxY, 240, 200);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.strokeRect(boxX, boxY, 240, 200);
        
        ctx.fillStyle = '#333';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏暂停', this.canvas.width / 2, boxY + 40);
        
        this.drawButton(this.canvas.width / 2 - 50, boxY + 70, 100, 35, '继续', '#4CAF50');
        this.drawButton(this.canvas.width / 2 - 50, boxY + 120, 100, 35, '重试', '#FF9800');
        this.drawButton(this.canvas.width / 2 - 50, boxY + 170, 100, 35, '主菜单', '#2196F3');
        
        ctx.textAlign = 'left';
    }

    // 绘制教程
    drawTutorial() {
        const ctx = this.ctx;
        
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 28px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏教程', this.canvas.width / 2, 80);
        
        const tutorialText = [
            '1. 在画布上绘制笔迹保护小人',
            '2. 笔迹会硬化并具有物理属性',
            '3. 镰刀碰到笔迹会被挡住',
            '4. 小人碰到任何物体就会失败',
            '5. 所有物体静止后过关'
        ];
        
        ctx.font = '18px Arial';
        tutorialText.forEach((text, i) => {
            ctx.fillText(text, this.canvas.width / 2, 140 + i * 40);
        });
        
        this.drawButton(
            this.canvas.width / 2 - 60,
            this.canvas.height - 80,
            120,
            40,
            '明白了',
            '#4CAF50'
        );
        
        ctx.textAlign = 'left';
    }
}

window.Renderer = Renderer;