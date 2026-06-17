// 输入处理
class InputHandler {
    constructor(canvas) {
        this.canvas = canvas;
        this.isDrawing = false;
        this.currentPoints = [];
        this.strokes = [];
        this.onStrokeComplete = null;
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        // 鼠标事件
        this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
        this.canvas.addEventListener('mousemove', (e) => this.continueDrawing(e));
        this.canvas.addEventListener('mouseup', () => this.stopDrawing());
        this.canvas.addEventListener('mouseleave', () => this.stopDrawing());

        // 触摸事件
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.startDrawing(touch);
        });
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.continueDrawing(touch);
        });
        this.canvas.addEventListener('touchend', () => this.stopDrawing());
    }

    getCanvasPoint(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    startDrawing(e) {
        this.isDrawing = true;
        const point = this.getCanvasPoint(e);
        this.currentPoints = [point];
    }

    continueDrawing(e) {
        if (!this.isDrawing) return;
        
        const point = this.getCanvasPoint(e);
        const lastPoint = this.currentPoints[this.currentPoints.length - 1];
        
        // 添加点（带最小距离检查）
        const dx = point.x - lastPoint.x;
        const dy = point.y - lastPoint.y;
        if (dx * dx + dy * dy > 25) { // 最小5像素距离
            this.currentPoints.push(point);
        }
    }

    stopDrawing() {
        if (!this.isDrawing) return;
        this.isDrawing = false;
        
        if (this.currentPoints.length >= 2) {
            const stroke = new Stroke(this.currentPoints);
            this.strokes.push(stroke);
            
            if (this.onStrokeComplete) {
                this.onStrokeComplete(stroke);
            }
        }
        
        this.currentPoints = [];
    }

    getCurrentStroke() {
        if (!this.isDrawing || this.currentPoints.length < 2) return null;
        return new Stroke(this.currentPoints);
    }

    clearStrokes() {
        this.strokes = [];
        this.currentPoints = [];
    }

    undoLastStroke() {
        return this.strokes.pop();
    }

    getAllStrokes() {
        return this.strokes;
    }
}

window.InputHandler = InputHandler;