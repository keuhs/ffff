// 낚시바늘 클래스
class Hook {
    constructor(x, y, canvasWidth, canvasHeight) {
        this.x = x;
        this.y = y;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;

        // 낚시줄 상태
        this.isCasting = false;
        this.isReeling = false;
        this.castStartX = x;
        this.castStartY = y;
        this.castEndX = x;
        this.castEndY = y;

        // 낚시줄 물리
        this.lineLength = 0;
        this.maxLineLength = 400;
        this.castSpeed = 8;
        this.reelSpeed = 5;
        this.gravity = 0.3;
        this.velocityX = 0;
        this.velocityY = 0;

        // 낚시줄 시각적 효과
        this.lineSegments = [];
        this.lineTension = 0.1;
        this.waveEffect = 0;

        // 물고기와의 상호작용
        this.hookedFish = null;
        this.hookRadius = 8;

        // 애니메이션
        this.animationTimer = 0;
        this.bobEffect = 0;

        // 파티클 효과
        this.particles = [];
        this.splashParticles = [];

        // 사운드 효과 (선택사항)
        this.soundEnabled = true;
    }

    // 낚시줄 캐스팅 시작
    startCast(targetX, targetY) {
        if (this.isCasting || this.isReeling) return;

        this.isCasting = true;
        this.isReeling = false;
        this.castStartX = this.x;
        this.castStartY = this.y;
        this.castEndX = targetX;
        this.castEndY = targetY;

        // 캐스팅 방향과 속도 계산
        const angle = Math.atan2(targetY - this.y, targetX - this.x);
        const distance = Utils.distance(this.x, this.y, targetX, targetY);
        const power = Math.min(distance / 100, 2); // 거리에 따른 파워

        this.velocityX = Math.cos(angle) * this.castSpeed * power;
        this.velocityY = Math.sin(angle) * this.castSpeed * power;

        // 물 튀김 효과
        this.createSplashEffect(this.x, this.y);

        // 낚시줄 세그먼트 초기화
        this.initializeLineSegments();
    }

    // 낚시줄 세그먼트 초기화
    initializeLineSegments() {
        this.lineSegments = [];
        const segmentCount = 20;

        for (let i = 0; i < segmentCount; i++) {
            this.lineSegments.push({
                x: this.x,
                y: this.y,
                targetX: this.x,
                targetY: this.y
            });
        }
    }

    // 낚시줄 업데이트
    update(deltaTime) {
        this.animationTimer += deltaTime;
        this.waveEffect += deltaTime * 0.01;
        this.bobEffect = Math.sin(this.animationTimer * 0.005) * 2;

        if (this.isCasting) {
            this.updateCasting(deltaTime);
        } else if (this.isReeling) {
            this.updateReeling(deltaTime);
        }

        // 낚시줄 세그먼트 업데이트
        this.updateLineSegments();

        // 파티클 업데이트
        this.updateParticles(deltaTime);

        // 물고기와의 상호작용
        this.updateFishInteraction();
    }

    // 캐스팅 중 업데이트
    updateCasting(deltaTime) {
        // 중력 적용
        this.velocityY += this.gravity;

        // 위치 업데이트
        this.x += this.velocityX;
        this.y += this.velocityY;

        // 낚시줄 길이 계산
        this.lineLength = Utils.distance(this.castStartX, this.castStartY, this.x, this.y);

        // 물에 닿았는지 확인
        if (this.y >= this.canvasHeight - 50) {
            this.hitWater();
        }

        // 화면 밖으로 나갔는지 확인
        if (this.isOffScreen()) {
            this.resetHook();
        }
    }

    // 물에 닿았을 때
    hitWater() {
        this.isCasting = false;
        this.velocityX = 0;
        this.velocityY = 0;

        // 물 튀김 효과
        this.createSplashEffect(this.x, this.y);

        // 물결 효과
        this.createRippleEffect(this.x, this.y);
    }

    // 낚시줄 감기기 시작
    startReeling() {
        if (this.isCasting) return;

        this.isReeling = true;
        this.isCasting = false;
    }

    // 낚시줄 감기기 업데이트
    updateReeling(deltaTime) {
        const targetX = this.castStartX;
        const targetY = this.castStartY;

        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 10) {
            // 낚시줄이 완전히 감겼음
            this.completeReeling();
        } else {
            // 낚시줄을 천천히 감기기
            this.x += dx * 0.1;
            this.y += dy * 0.1;
        }

        // 낚시줄 길이 업데이트
        this.lineLength = Utils.distance(this.castStartX, this.castStartY, this.x, this.y);
    }

    // 낚시줄 감기기 완료
    completeReeling() {
        this.isReeling = false;
        this.x = this.castStartX;
        this.y = this.castStartY;
        this.lineLength = 0;

        // 물고기가 걸려있었다면 점수 추가
        if (this.hookedFish) {
            this.hookedFish = null;
        }
    }

    // 낚시줄 세그먼트 업데이트
    updateLineSegments() {
        if (this.lineSegments.length === 0) return;

        // 첫 번째 세그먼트는 낚시바늘 위치
        this.lineSegments[0].x = this.x;
        this.lineSegments[0].y = this.y;

        // 나머지 세그먼트들은 이전 세그먼트를 따라감
        for (let i = 1; i < this.lineSegments.length; i++) {
            const prev = this.lineSegments[i - 1];
            const current = this.lineSegments[i];

            // 목표 위치 계산
            current.targetX = prev.x;
            current.targetY = prev.y;

            // 부드러운 이동
            current.x += (current.targetX - current.x) * this.lineTension;
            current.y += (current.targetY - current.y) * this.lineTension;

            // 파도 효과 추가
            current.y += Math.sin(this.waveEffect + i * 0.3) * 2;
        }
    }

    // 물고기와의 상호작용 업데이트
    updateFishInteraction() {
        if (!this.hookedFish && !this.isCasting) {
            // 물고기와의 충돌 감지
            // 이 부분은 게임 메인 로직에서 처리됨
        }
    }

    // 물고기 걸기
    hookFish(fish) {
        if (this.hookedFish || this.isCasting) return false;

        this.hookedFish = fish;
        fish.hook(this);

        // 물고기 걸림 효과
        this.createHookEffect(this.x, this.y);

        return true;
    }

    // 물고기 놓치기
    releaseFish() {
        if (this.hookedFish) {
            this.hookedFish.escape();
            this.hookedFish = null;
        }
    }

    // 낚시줄 리셋
    resetHook() {
        this.isCasting = false;
        this.isReeling = false;
        this.x = this.castStartX;
        this.y = this.castStartY;
        this.lineLength = 0;
        this.velocityX = 0;
        this.velocityY = 0;

        if (this.hookedFish) {
            this.hookedFish.escape();
            this.hookedFish = null;
        }
    }

    // 파티클 효과 생성
    createSplashEffect(x, y) {
        for (let i = 0; i < 8; i++) {
            this.splashParticles.push(Utils.createParticle(x, y, '#87CEEB'));
        }
    }

    // 물결 효과 생성
    createRippleEffect(x, y) {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: x,
                y: y,
                radius: 5 + i * 3,
                life: 1.0,
                decay: 0.02,
                type: 'ripple'
            });
        }
    }

    // 낚시바늘 걸림 효과
    createHookEffect(x, y) {
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: Utils.random(-3, 3),
                vy: Utils.random(-3, 3),
                life: 1.0,
                decay: 0.03,
                color: '#FFD700',
                size: Utils.random(3, 6),
                type: 'hook'
            });
        }
    }

    // 파티클 업데이트
    updateParticles(deltaTime) {
        // 스플래시 파티클
        this.splashParticles = this.splashParticles.filter(particle => {
            return Utils.updateParticle(particle);
        });

        // 일반 파티클
        this.particles = this.particles.filter(particle => {
            if (particle.type === 'ripple') {
                particle.radius += 2;
                particle.life -= particle.decay;
            } else if (particle.type === 'hook') {
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.life -= particle.decay;
            }
            return particle.life > 0;
        });
    }

    // 낚시줄 그리기
    draw(ctx) {
        // 낚시줄 세그먼트 그리기
        this.drawLine(ctx);

        // 낚시바늘 그리기
        this.drawHook(ctx);

        // 파티클 효과 그리기
        this.drawParticles(ctx);
    }

    // 낚시줄 그리기
    drawLine(ctx) {
        if (this.lineSegments.length === 0) return;

        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(this.castStartX, this.castStartY);

        // 세그먼트를 따라 선 그리기
        for (let i = 0; i < this.lineSegments.length; i++) {
            const segment = this.lineSegments[i];
            ctx.lineTo(segment.x, segment.y);
        }

        ctx.stroke();

        // 낚시줄 그림자 효과
        ctx.strokeStyle = 'rgba(139, 69, 19, 0.3)';
        ctx.lineWidth = 5;
        ctx.globalAlpha = 0.5;
        ctx.stroke();
        ctx.globalAlpha = 1.0;
    }

    // 낚시바늘 그리기
    drawHook(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // 낚시바늘 몸체
        ctx.fillStyle = '#C0C0C0';
        ctx.strokeStyle = '#808080';
        ctx.lineWidth = 2;

        // 낚시바늘 모양
        ctx.beginPath();
        ctx.moveTo(0, -this.hookRadius);
        ctx.lineTo(this.hookRadius * 0.5, -this.hookRadius * 0.5);
        ctx.lineTo(this.hookRadius * 0.3, 0);
        ctx.lineTo(this.hookRadius * 0.5, this.hookRadius * 0.5);
        ctx.lineTo(0, this.hookRadius);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 낚시바늘 고리
        ctx.beginPath();
        ctx.arc(0, -this.hookRadius * 1.2, this.hookRadius * 0.3, 0, Math.PI * 2);
        ctx.stroke();

        // 물고기가 걸려있으면 특별한 표시
        if (this.hookedFish) {
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.hookRadius * 1.5, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();
    }

    // 파티클 효과 그리기
    drawParticles(ctx) {
        // 스플래시 파티클
        this.splashParticles.forEach(particle => {
            Utils.drawParticle(ctx, particle);
        });

        // 일반 파티클
        this.particles.forEach(particle => {
            if (particle.type === 'ripple') {
                ctx.save();
                ctx.globalAlpha = particle.life;
                ctx.strokeStyle = '#87CEEB';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            } else if (particle.type === 'hook') {
                Utils.drawParticle(ctx, particle);
            }
        });
    }

    // 화면 밖으로 나갔는지 확인
    isOffScreen() {
        return Utils.isOffScreen(this.x, this.y, this.hookRadius * 2, this.hookRadius * 2, this.canvasWidth, this.canvasHeight);
    }

    // 낚시줄이 물에 닿았는지 확인
    isInWater() {
        return this.y >= this.canvasHeight - 50;
    }

    // 낚시줄이 캐스팅 중인지 확인
    isCastingInProgress() {
        return this.isCasting;
    }

    // 낚시줄이 감기고 있는지 확인
    isReelingInProgress() {
        return this.isReeling;
    }
}

// 전역으로 사용할 수 있도록 window 객체에 추가
window.Hook = Hook;
