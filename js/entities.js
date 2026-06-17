// 恶魔与镰刀 - 镰刀以恶魔为枢轴挥动
class Demon {
    constructor(x, y, scytheConfig) {
        this.x = x;
        this.y = y;
        this.scytheLength = scytheConfig.length;
        this.scytheAngle = scytheConfig.angle || -Math.PI / 3; // 初始角度（上方）
        this.rotateSpeed = scytheConfig.rotateSpeed || 0.015;
        this.color = '#8B6898'; // 紫色
        this.scytheColor = '#C0C0C0';
        this.active = true;
        
        // 镰刀尖端位置
        this.scytheTipX = 0;
        this.scytheTipY = 0;
        this.updateTip();
    }

    updateTip() {
        // 镰刀尖端围绕恶魔旋转
        this.scytheTipX = this.x + Math.cos(this.scytheAngle) * this.scytheLength;
        this.scytheTipY = this.y + Math.sin(this.scytheAngle) * this.scytheLength;
    }

    update() {
        if (!this.active) return;
        // 镰刀持续向下挥动（顺时针旋转）
        this.scytheAngle += this.rotateSpeed;
        this.updateTip();
    }

    draw(ctx) {
        // 恶魔身体 - 圆形紫色
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 22, 0, Math.PI * 2);
        ctx.fill();
        
        // 恶魔边框
        ctx.strokeStyle = '#5C4060';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 恶魔角
        ctx.fillStyle = '#5C4060';
        ctx.beginPath();
        ctx.moveTo(this.x - 8, this.y - 18);
        ctx.lineTo(this.x - 3, this.y - 32);
        ctx.lineTo(this.x + 2, this.y - 18);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(this.x + 2, this.y - 18);
        ctx.lineTo(this.x + 7, this.y - 32);
        ctx.lineTo(this.x + 12, this.y - 18);
        ctx.fill();

        // 眼睛 - 红色小圆
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(this.x - 6, this.y - 4, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + 6, this.y - 4, 3, 0, Math.PI * 2);
        ctx.fill();

        // 嘴巴 - 咧嘴笑
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y + 4, 8, 0, Math.PI);
        ctx.stroke();

        // 小脚
        ctx.fillStyle = '#5C4060';
        ctx.fillRect(this.x - 12, this.y + 18, 8, 6);
        ctx.fillRect(this.x + 4, this.y + 18, 8, 6);

        // 镰刀柄 - 从恶魔手部到尖端
        ctx.strokeStyle = '#F5F5F5';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.scytheTipX, this.scytheTipY);
        ctx.stroke();
        
        // 柄边框
        ctx.strokeStyle = '#DDD';
        ctx.lineWidth = 1;
        ctx.stroke();

        // 镰刀头 - 大弯月形
        ctx.fillStyle = this.scytheColor;
        ctx.beginPath();
        ctx.arc(this.scytheTipX, this.scytheTipY, 22, 
                this.scytheAngle - 0.6, this.scytheAngle + 0.6);
        ctx.lineTo(this.scytheTipX, this.scytheTipY);
        ctx.closePath();
        ctx.fill();
        
        // 刀刃高光
        ctx.fillStyle = '#E8E8E8';
        ctx.beginPath();
        ctx.arc(this.scytheTipX, this.scytheTipY, 18, 
                this.scytheAngle - 0.3, this.scytheAngle + 0.3);
        ctx.lineTo(this.scytheTipX, this.scytheTipY);
        ctx.closePath();
        ctx.fill();
    }

    // 获取镰刀碰撞区域
    getScytheBounds() {
        return {
            x: this.scytheTipX - 22,
            y: this.scytheTipY - 22,
            width: 44,
            height: 44,
            line: {
                x1: this.x,
                y1: this.y,
                x2: this.scytheTipX,
                y2: this.scytheTipY
            },
            tipX: this.scytheTipX,
            tipY: this.scytheTipY,
            radius: 22
        };
    }
}

// 小人（躺在床上）
class Sleeper {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.isStatic = true;
        this.vx = 0;
        this.vy = 0;
    }

    draw(ctx) {
        // 被子 - 白色
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#CCC';
        ctx.lineWidth = 2;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // 头 - 白色圆形
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(this.x + 15, this.y - 8, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 眼睛 - 闭着睡觉
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(this.x + 12, this.y - 8, 2, 0, Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(this.x + 20, this.y - 8, 2, 0, Math.PI);
        ctx.stroke();
        
        // 枕头
        ctx.fillStyle = '#FFF';
        ctx.fillRect(this.x + 5, this.y + 5, 25, 10);
    }

    getBounds() {
        return { x: this.x, y: this.y - 15, width: this.width, height: this.height + 15 };
    }
}

// 床
class Bed {
    constructor(x, y, width, height, moveX = 0, moveSpeed = 0) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.isStatic = true;
        this.vx = 0;
        this.vy = 0;
        this.initialX = x;
        this.moveX = moveX;
        this.moveSpeed = moveSpeed;
        this.moveDirection = 1;
        this.moveOffset = 0;
    }

    update() {
        if (this.moveX > 0) {
            this.moveOffset += this.moveSpeed * this.moveDirection;
            if (Math.abs(this.moveOffset) >= this.moveX) {
                this.moveDirection *= -1;
            }
            this.x = this.initialX + this.moveOffset;
        }
    }

    draw(ctx) {
        // 床架 - 木色
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // 床腿
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(this.x + 5, this.y + this.height, 8, 25);
        ctx.fillRect(this.x + this.width - 13, this.y + this.height, 8, 25);
        
        // 床头
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(this.x - 3, this.y - 25, 10, 25);
        ctx.fillRect(this.x + this.width - 7, this.y - 25, 10, 25);
        
        // 床头栏杆
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(this.x + 2, this.y - 25);
        ctx.lineTo(this.x + 2, this.y - 15);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(this.x + this.width - 2, this.y - 25);
        ctx.lineTo(this.x + this.width - 2, this.y - 15);
        ctx.stroke();
    }

    getBounds() {
        return { x: this.x - 3, y: this.y - 25, width: this.width + 6, height: this.height + 25 };
    }
}

// 笔迹（玩家绘制）
class Stroke {
    constructor(points) {
        this.points = points;
        this.isStatic = false;
        this.vx = 0;
        this.vy = 0;
        this.color = '#000000';
        this.lineWidth = 4;
        this.bounds = this.calculateBounds();
        this.segments = this.createSegments();
    }

    calculateBounds() {
        if (this.points.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
        
        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;
        
        for (const p of this.points) {
            minX = Math.min(minX, p.x);
            minY = Math.min(minY, p.y);
            maxX = Math.max(maxX, p.x);
            maxY = Math.max(maxY, p.y);
        }
        
        return {
            x: minX - this.lineWidth,
            y: minY - this.lineWidth,
            width: maxX - minX + this.lineWidth * 2,
            height: maxY - minY + this.lineWidth * 2
        };
    }

    createSegments() {
        const segments = [];
        for (let i = 0; i < this.points.length - 1; i++) {
            segments.push({
                x1: this.points[i].x,
                y1: this.points[i].y,
                x2: this.points[i + 1].x,
                y2: this.points[i + 1].y
            });
        }
        return segments;
    }

    draw(ctx) {
        if (this.points.length < 2) return;
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        ctx.moveTo(this.points[0].x, this.points[0].y);
        
        for (let i = 1; i < this.points.length; i++) {
            ctx.lineTo(this.points[i].x, this.points[i].y);
        }
        
        ctx.stroke();
    }

    updatePosition(dx, dy) {
        for (const p of this.points) {
            p.x += dx;
            p.y += dy;
        }
        this.bounds.x += dx;
        this.bounds.y += dy;
        for (const seg of this.segments) {
            seg.x1 += dx;
            seg.y1 += dy;
            seg.x2 += dx;
            seg.y2 += dy;
        }
    }

    applyForce(fx, fy) {
        this.vx += fx;
        this.vy += fy;
    }

    getBounds() {
        return this.bounds;
    }
}

// 障碍物
class Obstacle {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.isStatic = true;
        this.vx = 0;
        this.vy = 0;
        this.color = '#696969';
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }

    getBounds() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }
}

// 导出
window.Sleeper = Sleeper;
window.Bed = Bed;
window.Demon = Demon;
window.Stroke = Stroke;
window.Obstacle = Obstacle;