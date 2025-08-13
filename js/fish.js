// 물고기 클래스
class Fish {
    constructor(x, y, canvasWidth, canvasHeight) {
        this.x = x;
        this.y = y;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;

        // 물고기 속성
        this.size = Utils.randomInt(15, 35);
        this.speed = Utils.random(1, 3);
        this.direction = Utils.random(0, Math.PI * 2);
        this.color = Utils.getFishColor();
        this.type = Utils.randomInt(0, 3); // 물고기 종류

        // 움직임 관련
        this.targetX = x;
        this.targetY = y;
        this.changeDirectionTimer = 0;
        this.directionChangeInterval = Utils.randomInt(100, 300);

        // 애니메이션
        this.animationTimer = 0;
        this.tailAngle = 0;
        this.bodyWobble = 0;

        // 낚시줄과의 상호작용
        this.isHooked = false;
        this.hookPull = 0;
        this.escapeTimer = 0;

        // 점수 (크기에 따라)
        this.points = Math.floor(this.size / 5) + 1;
    }

    // 물고기 업데이트
    update(deltaTime, hook) {
        if (this.isHooked) {
            this.updateHooked(deltaTime, hook);
        } else {
            this.updateSwimming(deltaTime);
        }

        // 애니메이션 타이머 업데이트
        this.animationTimer += deltaTime;
        this.tailAngle = Math.sin(this.animationTimer * 0.01) * 0.3;
        this.bodyWobble = Math.sin(this.animationTimer * 0.008) * 0.1;
    }

    // 자유롭게 수영하는 상태
    updateSwimming(deltaTime) {
        // 방향 변경 타이머
        this.changeDirectionTimer += deltaTime;
        if (this.changeDirectionTimer > this.directionChangeInterval) {
            this.changeDirection();
            this.changeDirectionTimer = 0;
            this.directionChangeInterval = Utils.randomInt(100, 300);
        }

        // 새로운 목표 지점으로 이동
        const dx = this.targetX - this.x;
        const dy = this.targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 10) {
            this.setNewTarget();
        }

        // 방향 계산 및 이동
        if (distance > 0) {
            const angle = Math.atan2(dy, dx);
            this.direction = Utils.lerp(this.direction, angle, 0.05);
        }

        // 위치 업데이트
        this.x += Math.cos(this.direction) * this.speed;
        this.y += Math.sin(this.direction) * this.speed;

        // 화면 경계 처리
        this.handleBoundary();
    }

    // 낚시줄에 걸린 상태
    updateHooked(deltaTime, hook) {
        if (!hook) return;

        // 낚시줄을 따라 이동
        const targetX = hook.x;
        const targetY = hook.y;

        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 5) {
            this.x += dx * 0.1;
            this.y += dy * 0.1;
        }

        // 탈출 시도
        this.escapeTimer += deltaTime;
        if (this.escapeTimer > 2000) { // 2초 후 탈출 시도
            if (Math.random() < 0.01) { // 1% 확률로 탈출
                this.escape();
            }
        }
    }

    // 새로운 목표 지점 설정
    setNewTarget() {
        const margin = 50;
        this.targetX = Utils.random(margin, this.canvasWidth - margin);
        this.targetY = Utils.random(margin, this.canvasHeight - margin);
    }

    // 방향 변경
    changeDirection() {
        this.direction += Utils.random(-Math.PI / 4, Math.PI / 4);
        this.direction = Utils.clamp(this.direction, 0, Math.PI * 2);
    }

    // 화면 경계 처리
    handleBoundary() {
        const margin = this.size;

        if (this.x < margin) {
            this.x = margin;
            this.direction = Math.PI - this.direction;
        } else if (this.x > this.canvasWidth - margin) {
            this.x = this.canvasWidth - margin;
            this.direction = Math.PI - this.direction;
        }

        if (this.y < margin) {
            this.y = margin;
            this.direction = -this.direction;
        } else if (this.y > this.canvasHeight - margin) {
            this.y = this.canvasHeight - margin;
            this.direction = -this.direction;
        }
    }

    // 낚시줄에 걸리기
    hook(hook) {
        if (this.isHooked) return false;

        this.isHooked = true;
        this.escapeTimer = 0;
        return true;
    }

    // 탈출
    escape() {
        this.isHooked = false;
        this.hookPull = 0;
        this.escapeTimer = 0;

        // 탈출 후 새로운 방향으로 이동
        this.direction = Utils.random(0, Math.PI * 2);
        this.setNewTarget();
    }

    // 물고기 그리기
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.direction + this.bodyWobble);

        // 물고기 몸체
        this.drawBody(ctx);

        // 물고기 꼬리
        this.drawTail(ctx);

        // 물고기 눈
        this.drawEye(ctx);

        // 물고기 지느러미
        this.drawFins(ctx);

        // 낚시줄에 걸린 상태 표시
        if (this.isHooked) {
            this.drawHookIndicator(ctx);
        }

        ctx.restore();
    }

    // 물고기 몸체 그리기
    drawBody(ctx) {
        const bodyLength = this.size * 1.5;
        const bodyHeight = this.size * 0.6;

        // 그라데이션 효과
        const gradient = ctx.createLinearGradient(-bodyLength/2, -bodyHeight/2, bodyLength/2, bodyHeight/2);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color, 0.3));

        ctx.fillStyle = gradient;
        ctx.strokeStyle = this.darkenColor(this.color, 0.5);
        ctx.lineWidth = 1;

        // 둥근 몸체
        Utils.drawRoundedRect(ctx, -bodyLength/2, -bodyHeight/2, bodyLength, bodyHeight, bodyHeight/2);
        ctx.fill();
        ctx.stroke();
    }

    // 물고기 꼬리 그리기
    drawTail(ctx) {
        const tailLength = this.size * 0.8;
        const tailHeight = this.size * 0.4;

        ctx.fillStyle = this.darkenColor(this.color, 0.2);
        ctx.strokeStyle = this.darkenColor(this.color, 0.6);
        ctx.lineWidth = 1;

        ctx.save();
        ctx.translate(-this.size * 0.75, 0);
        ctx.rotate(this.tailAngle);

        // 꼬리 모양
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-tailLength, -tailHeight/2);
        ctx.lineTo(-tailLength, tailHeight/2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    // 물고기 눈 그리기
    drawEye(ctx) {
        const eyeSize = this.size * 0.15;
        const eyeX = this.size * 0.3;
        const eyeY = -this.size * 0.15;

        // 흰자
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, eyeSize, 0, Math.PI * 2);
        ctx.fill();

        // 동공
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, eyeSize * 0.6, 0, Math.PI * 2);
        ctx.fill();

        // 반사광
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(eyeX - eyeSize * 0.2, eyeY - eyeSize * 0.2, eyeSize * 0.2, 0, Math.PI * 2);
        ctx.fill();
    }

    // 물고기 지느러미 그리기
    drawFins(ctx) {
        const finSize = this.size * 0.3;

        ctx.fillStyle = this.darkenColor(this.color, 0.3);
        ctx.strokeStyle = this.darkenColor(this.color, 0.6);
        ctx.lineWidth = 1;

        // 위쪽 지느러미
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.3);
        ctx.lineTo(finSize, -this.size * 0.5);
        ctx.lineTo(finSize * 0.5, -this.size * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 아래쪽 지느러미
        ctx.beginPath();
        ctx.moveTo(0, this.size * 0.3);
        ctx.lineTo(finSize, this.size * 0.5);
        ctx.lineTo(finSize * 0.5, this.size * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    // 낚시줄 표시기 그리기
    drawHookIndicator(ctx) {
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -this.size * 2);
        ctx.stroke();

        ctx.setLineDash([]);
    }

    // 색상 어둡게 만들기
    darkenColor(color, factor) {
        const hex = color.replace('#', '');
        const r = Math.floor(parseInt(hex.substr(0, 2), 16) * (1 - factor));
        const g = Math.floor(parseInt(hex.substr(2, 2), 16) * (1 - factor));
        const b = Math.floor(parseInt(hex.substr(4, 2), 16) * (1 - factor));

        return `rgb(${r}, ${g}, ${b})`;
    }

    // 충돌 감지
    checkCollision(x, y, radius) {
        const distance = Utils.distance(this.x, this.y, x, y);
        return distance < this.size + radius;
    }

    // 화면 밖으로 나갔는지 확인
    isOffScreen() {
        return Utils.isOffScreen(this.x, this.y, this.size * 2, this.size * 2, this.canvasWidth, this.canvasHeight);
    }
}

// 전역으로 사용할 수 있도록 window 객체에 추가
window.Fish = Fish;
