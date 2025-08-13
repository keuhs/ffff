// 플레이어(배) 클래스
class Player {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;

        // 배의 위치와 크기
        this.x = canvasWidth / 2;
        this.y = canvasHeight - 100;
        this.width = 80;
        this.height = 60;

        // 배의 움직임
        this.targetX = this.x;
        this.moveSpeed = 3;
        this.isMoving = false;

        // 배의 애니메이션
        this.animationTimer = 0;
        this.bobAmount = 0;
        this.rollAmount = 0;
        this.waveEffect = 0;

        // 낚시줄 시작점 (배 위)
        this.hookStartX = this.x;
        this.hookStartY = this.y - 20;

        // 배의 상태
        this.health = 100;
        this.maxHealth = 100;
        this.fuel = 100;
        this.maxFuel = 100;

        // 배의 업그레이드
        this.level = 1;
        this.experience = 0;
        this.experienceToNext = 100;

        // 배의 시각적 효과
        this.particles = [];
        this.engineSmoke = [];
        this.wakeEffect = [];

        // 배의 사운드
        this.soundEnabled = true;
        this.engineSound = null;
    }

    // 플레이어 업데이트
    update(deltaTime, input) {
        this.animationTimer += deltaTime;

        // 배의 움직임 업데이트
        this.updateMovement(input);

        // 애니메이션 효과 업데이트
        this.updateAnimation(deltaTime);

        // 파티클 효과 업데이트
        this.updateParticles(deltaTime);

        // 낚시줄 시작점 업데이트
        this.updateHookStartPoint();

        // 연료 소모
        this.updateFuel(deltaTime);
    }

    // 배의 움직임 업데이트
    updateMovement(input) {
        // 키보드 입력에 따른 움직임
        if (input.left || input.a) {
            this.targetX = Math.max(this.width / 2, this.targetX - this.moveSpeed);
            this.isMoving = true;
        } else if (input.right || input.d) {
            this.targetX = Math.min(this.canvasWidth - this.width / 2, this.targetX + this.moveSpeed);
            this.isMoving = true;
        } else {
            this.isMoving = false;
        }

        // 부드러운 이동
        if (Math.abs(this.x - this.targetX) > 1) {
            this.x += (this.targetX - this.x) * 0.1;
        }

        // 화면 경계 제한
        this.x = Utils.clamp(this.x, this.width / 2, this.canvasWidth - this.width / 2);
    }

    // 애니메이션 효과 업데이트
    updateAnimation(deltaTime) {
        // 배의 흔들림 효과
        this.bobAmount = Math.sin(this.animationTimer * 0.003) * 2;
        this.rollAmount = Math.sin(this.animationTimer * 0.002) * 0.5;
        this.waveEffect += deltaTime * 0.01;

        // 엔진 연기 효과
        if (this.isMoving) {
            this.createEngineSmoke();
        }

        // 물결 효과
        this.createWakeEffect();
    }

    // 파티클 효과 업데이트
    updateParticles(deltaTime) {
        // 엔진 연기 파티클
        this.engineSmoke = this.engineSmoke.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= particle.decay;
            particle.size += 0.1;
            return particle.life > 0;
        });

        // 물결 파티클
        this.wakeEffect = this.wakeEffect.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= particle.decay;
            particle.radius += 0.5;
            return particle.life > 0;
        });
    }

    // 낚시줄 시작점 업데이트
    updateHookStartPoint() {
        this.hookStartX = this.x;
        this.hookStartY = this.y - 20 + this.bobAmount;
    }

    // 연료 소모 업데이트
    updateFuel(deltaTime) {
        if (this.isMoving) {
            this.fuel = Math.max(0, this.fuel - deltaTime * 0.01);
        } else {
            // 정지 시 연료 회복
            this.fuel = Math.min(this.maxFuel, this.fuel + deltaTime * 0.005);
        }
    }

    // 엔진 연기 효과 생성
    createEngineSmoke() {
        if (Math.random() < 0.3) {
            this.engineSmoke.push({
                x: this.x - this.width / 3,
                y: this.y + this.height / 2,
                vx: Utils.random(-1, 1),
                vy: Utils.random(-2, -1),
                life: 1.0,
                decay: 0.02,
                color: 'rgba(100, 100, 100, 0.8)',
                size: Utils.random(3, 6)
            });
        }
    }

    // 물결 효과 생성
    createWakeEffect() {
        if (Math.random() < 0.2) {
            this.wakeEffect.push({
                x: this.x + Utils.random(-this.width / 2, this.width / 2),
                y: this.y + this.height / 2,
                vx: Utils.random(-0.5, 0.5),
                vy: Utils.random(0.5, 1.5),
                life: 1.0,
                decay: 0.015,
                color: 'rgba(135, 206, 235, 0.6)',
                radius: Utils.random(5, 15)
            });
        }
    }

    // 경험치 획득
    gainExperience(amount) {
        this.experience += amount;

        if (this.experience >= this.experienceToNext) {
            this.levelUp();
        }
    }

    // 레벨업
    levelUp() {
        this.level++;
        this.experience -= this.experienceToNext;
        this.experienceToNext = Math.floor(this.experienceToNext * 1.5);

        // 레벨업 효과
        this.maxHealth += 10;
        this.health = this.maxHealth;
        this.maxFuel += 5;
        this.fuel = this.maxFuel;
        this.moveSpeed += 0.2;

        // 레벨업 파티클 효과
        this.createLevelUpEffect();
    }

    // 레벨업 효과 생성
    createLevelUpEffect() {
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: this.x,
                y: this.y,
                vx: Utils.random(-5, 5),
                vy: Utils.random(-5, 5),
                life: 1.0,
                decay: 0.03,
                color: '#FFD700',
                size: Utils.random(4, 8)
            });
        }
    }

    // 배 그리기
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rollAmount);

        // 배의 그림자
        this.drawShadow(ctx);

        // 배의 몸체
        this.drawHull(ctx);

        // 배의 상부 구조
        this.drawSuperstructure(ctx);

        // 배의 창문
        this.drawWindows(ctx);

        // 배의 깃발
        this.drawFlag(ctx);

        // 배의 이름
        this.drawName(ctx);

        ctx.restore();

        // 파티클 효과 그리기
        this.drawParticles(ctx);

        // UI 요소 그리기
        this.drawUI(ctx);
    }

    // 배의 그림자 그리기
    drawShadow(ctx) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(0, this.height / 2 + 10, this.width / 2, this.height / 4, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    // 배의 선체 그리기
    drawHull(ctx) {
        // 선체 그라데이션
        const gradient = ctx.createLinearGradient(-this.width / 2, -this.height / 2, this.width / 2, this.height / 2);
        gradient.addColorStop(0, '#8B4513');
        gradient.addColorStop(0.5, '#A0522D');
        gradient.addColorStop(1, '#8B4513');

        ctx.fillStyle = gradient;
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;

        // 선체 모양
        ctx.beginPath();
        ctx.moveTo(-this.width / 2, this.height / 2);
        ctx.lineTo(-this.width / 2 + 10, -this.height / 2 + 10);
        ctx.lineTo(this.width / 2 - 10, -this.height / 2 + 10);
        ctx.lineTo(this.width / 2, this.height / 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 물선
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-this.width / 2 + 5, 0);
        ctx.lineTo(this.width / 2 - 5, 0);
        ctx.stroke();
    }

    // 배의 상부 구조 그리기
    drawSuperstructure(ctx) {
        const cabinWidth = this.width * 0.6;
        const cabinHeight = this.height * 0.4;

        ctx.fillStyle = '#F5DEB3';
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 1;

        // 선실
        ctx.fillRect(-cabinWidth / 2, -this.height / 2 - cabinHeight, cabinWidth, cabinHeight);
        ctx.strokeRect(-cabinWidth / 2, -this.height / 2 - cabinHeight, cabinWidth, cabinHeight);

        // 지붕
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.moveTo(-cabinWidth / 2 - 5, -this.height / 2 - cabinHeight);
        ctx.lineTo(0, -this.height / 2 - cabinHeight - 15);
        ctx.lineTo(cabinWidth / 2 + 5, -this.height / 2 - cabinHeight);
        ctx.closePath();
        ctx.fill();
    }

    // 배의 창문 그리기
    drawWindows(ctx) {
        const windowSize = 8;
        const windowSpacing = 15;

        ctx.fillStyle = '#87CEEB';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;

        // 왼쪽 창문
        for (let i = 0; i < 3; i++) {
            const x = -this.width / 4 + i * windowSpacing;
            const y = -this.height / 2 - 10;

            ctx.fillRect(x - windowSize / 2, y - windowSize / 2, windowSize, windowSize);
            ctx.strokeRect(x - windowSize / 2, y - windowSize / 2, windowSize, windowSize);
        }

        // 오른쪽 창문
        for (let i = 0; i < 3; i++) {
            const x = this.width / 4 - i * windowSpacing;
            const y = -this.height / 2 - 10;

            ctx.fillRect(x - windowSize / 2, y - windowSize / 2, windowSize, windowSize);
            ctx.strokeRect(x - windowSize / 2, y - windowSize / 2, windowSize, windowSize);
        }
    }

    // 배의 깃발 그리기
    drawFlag(ctx) {
        const flagWidth = 20;
        const flagHeight = 15;
        const poleHeight = 30;

        // 깃대
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -this.height / 2 - 20);
        ctx.lineTo(0, -this.height / 2 - 20 - poleHeight);
        ctx.stroke();

        // 깃발
        ctx.fillStyle = '#FF0000';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.fillRect(0, -this.height / 2 - 20 - poleHeight, flagWidth, flagHeight);
        ctx.strokeRect(0, -this.height / 2 - 20 - poleHeight, flagWidth, flagHeight);

        // 깃발 무늬
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(2, -this.height / 2 - 20 - poleHeight + 2, flagWidth - 4, 3);
        ctx.fillRect(2, -this.height / 2 - 20 - poleHeight + 8, flagWidth - 4, 3);
    }

    // 배의 이름 그리기
    drawName(ctx) {
        ctx.fillStyle = '#000';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('낚시선', 0, this.height / 2 + 20);
    }

    // 파티클 효과 그리기
    drawParticles(ctx) {
        // 엔진 연기
        this.engineSmoke.forEach(particle => {
            ctx.save();
            ctx.globalAlpha = particle.life;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // 물결 효과
        this.wakeEffect.forEach(particle => {
            ctx.save();
            ctx.globalAlpha = particle.life;
            ctx.strokeStyle = particle.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        });

        // 레벨업 파티클
        this.particles.forEach(particle => {
            ctx.save();
            ctx.globalAlpha = particle.life;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    // UI 요소 그리기
    drawUI(ctx) {
        const uiX = 20;
        const uiY = 20;
        const barWidth = 150;
        const barHeight = 15;

        // 체력 바
        this.drawBar(ctx, uiX, uiY, barWidth, barHeight, this.health, this.maxHealth, '#FF0000', '체력');

        // 연료 바
        this.drawBar(ctx, uiX, uiY + 30, barWidth, barHeight, this.fuel, this.maxFuel, '#FFA500', '연료');

        // 레벨 정보
        ctx.fillStyle = '#000';
        ctx.font = '16px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`레벨 ${this.level}`, uiX, uiY + 70);

        // 경험치 바
        this.drawBar(ctx, uiX, uiY + 80, barWidth, barHeight, this.experience, this.experienceToNext, '#00FF00', '경험치');
    }

    // 상태 바 그리기
    drawBar(ctx, x, y, width, height, current, max, color, label) {
        // 배경
        ctx.fillStyle = '#333';
        ctx.fillRect(x, y, width, height);

        // 바
        const fillWidth = (current / max) * width;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, fillWidth, height);

        // 테두리
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, width, height);

        // 라벨
        ctx.fillStyle = '#000';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(label, x, y - 5);

        // 수치
        ctx.fillText(`${Math.floor(current)}/${max}`, x + width + 10, y + height / 2 + 4);
    }

    // 마우스 클릭으로 낚시줄 캐스팅
    castLine(targetX, targetY) {
        // 배의 위치에서 낚시줄을 던질 수 있는지 확인
        const distance = Utils.distance(this.hookStartX, this.hookStartY, targetX, targetY);
        const maxCastDistance = 300;

        if (distance > maxCastDistance) {
            return false;
        }

        return true;
    }

    // 배의 위치 가져오기
    getPosition() {
        return {
            x: this.x,
            y: this.y,
            hookStartX: this.hookStartX,
            hookStartY: this.hookStartY
        };
    }

    // 배의 상태 가져오기
    getStatus() {
        return {
            health: this.health,
            fuel: this.fuel,
            level: this.level,
            experience: this.experience,
            experienceToNext: this.experienceToNext
        };
    }
}

// 전역으로 사용할 수 있도록 window 객체에 추가
window.Player = Player;
