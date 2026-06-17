// 物理引擎
class Physics {
    constructor() {
        this.gravity = 0.3;
        this.friction = 0.98;
        this.bounce = 0.6;
        this.sleepThreshold = 0.1;
    }

    // 应用重力
    applyGravity(entity) {
        if (entity.isStatic) return;
        entity.vy += this.gravity;
    }

    // 更新位置
    updatePosition(entity) {
        if (entity.isStatic) return;
        entity.x += entity.vx;
        entity.y += entity.vy;
        entity.vx *= this.friction;
        entity.vy *= this.friction;
    }

    // 检测矩形碰撞
    checkRectCollision(a, b) {
        return a.x < b.x + b.width &&
               a.x + a.width > b.x &&
               a.y < b.y + b.height &&
               a.y + a.height > b.y;
    }

    // 检测线段与矩形碰撞
    checkLineRectCollision(line, rect) {
        const lines = [
            // 矩形四条边
            { x1: rect.x, y1: rect.y, x2: rect.x + rect.width, y2: rect.y },
            { x1: rect.x + rect.width, y1: rect.y, x2: rect.x + rect.width, y2: rect.y + rect.height },
            { x1: rect.x, y1: rect.y + rect.height, x2: rect.x + rect.width, y2: rect.y + rect.height },
            { x1: rect.x, y1: rect.y, x2: rect.x, y2: rect.y + rect.height }
        ];

        for (const edge of lines) {
            if (this.lineIntersect(line.x1, line.y1, line.x2, line.y2, 
                                   edge.x1, edge.y1, edge.x2, edge.y2)) {
                return true;
            }
        }
        return false;
    }

    // 线段相交检测
    lineIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
        const denominator = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
        if (denominator === 0) return false;

        const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / denominator;
        const u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / denominator;

        return t >= 0 && t <= 1 && u >= 0 && u <= 1;
    }

    // 圆形与矩形碰撞检测
    checkCircleRectCollision(circle, rect) {
        const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
        const dx = circle.x - closestX;
        const dy = circle.y - closestY;
        return (dx * dx + dy * dy) < (circle.radius * circle.radius);
    }

    // 响应碰撞 - 推开物体
    resolveCollision(entity, obstacle, overlap) {
        if (entity.isStatic) return;

        const angle = Math.atan2(entity.y - obstacle.y, entity.x - obstacle.x);
        const pushX = Math.cos(angle) * overlap * 1.1;
        const pushY = Math.sin(angle) * overlap * 1.1;
        
        entity.x += pushX;
        entity.y += pushY;
        
        // 反弹
        const dot = entity.vx * Math.cos(angle) + entity.vy * Math.sin(angle);
        entity.vx -= 2 * dot * Math.cos(angle) * this.bounce;
        entity.vy -= 2 * dot * Math.sin(angle) * this.bounce;
    }

    // 检查是否静止
    isSleeping(entity) {
        if (entity.isStatic) return true;
        const speed = Math.sqrt(entity.vx * entity.vx + entity.vy * entity.vy);
        return speed < this.sleepThreshold;
    }

    // 检查所有实体是否静止
    allSleeping(entities) {
        return entities.every(e => this.isSleeping(e));
    }
}

window.Physics = Physics;