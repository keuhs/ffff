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

        // 새로운 등급 시스템
        this.rarity = this.generateRarity();
        this.name = this.generateName();
        this.basePoints = Math.floor(this.size / 5) + 1;
        this.points = this.calculatePoints();
        this.specialAbility = this.generateSpecialAbility();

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
        this.escapeChance = this.calculateEscapeChance();

        // 특수 상태
        this.isRare = this.rarity === 'rare' || this.rarity === 'epic' || this.rarity === 'legendary';
        this.glowEffect = this.isRare;
        this.glowIntensity = 0;
    }

    // 물고기 등급 생성
    generateRarity() {
        const rand = Math.random();
        if (rand < 0.6) return 'common';      // 60% - 일반
        if (rand < 0.85) return 'uncommon';   // 25% - 희귀
        if (rand < 0.95) return 'rare';       // 10% - 레어
        if (rand < 0.99) return 'epic';       // 4% - 에픽
        return 'legendary';                    // 1% - 전설
    }

    // 물고기 이름 생성
    generateName() {
        const fishNames = {
            common: ['고등어', '청어', '꽁치', '정어리', '전갱이'],
            uncommon: ['도미', '우럭', '농어', '돔', '볼락'],
            rare: ['참치', '삼치', '갈치', '황새치', '문어'],
            epic: ['상어', '가오리', '복어', '돌고래', '고래'],
            legendary: ['바다의 왕', '깊은 바다의 수호자', '고대의 물고기', '신비한 바다 생물', '전설의 물고기']
        };

        const names = fishNames[this.rarity];
        return names[Utils.randomInt(0, names.length - 1)];
    }

    // 점수 계산
    calculatePoints() {
        const rarityMultiplier = {
            common: 1,
            uncommon: 2,
            rare: 5,
            epic: 10,
            legendary: 25
        };

        return this.basePoints * rarityMultiplier[this.rarity];
    }

    // 특수 능력 생성
    generateSpecialAbility() {
        if (this.rarity === 'common') return null;

        const abilities = {
            uncommon: ['빠른 움직임', '강한 저항', '미끄러운 몸'],
            rare: ['전기 방전', '독성 분비', '투명화'],
            epic: ['시간 조작', '공간 이동', '환경 변화'],
            legendary: ['바다 지배', '생명 창조', '운명 조작']
        };

        const abilityList = abilities[this.rarity];
        return abilityList[Utils.randomInt(0, abilityList.length - 1)];
    }

    // 탈출 확률 계산
    calculateEscapeChance() {
        const baseChance = 0.01;
        const rarityModifier = {
            common: 1.0,
            uncommon: 0.8,
            rare: 0.6,
            epic: 0.4,
            legendary: 0.2
        };

        return baseChance * rarityModifier[this.rarity];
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

        // 특수 효과 업데이트
        if (this.glowEffect) {
            this.glowIntensity = Math.sin(this.animationTimer * 0.005) * 0.5 + 0.5;
        }

        // 특수 능력 적용
        this.applySpecialAbility(deltaTime);
    }

    // 특수 능력 적용
    applySpecialAbility(deltaTime) {
        if (!this.specialAbility) return;

        switch(this.specialAbility) {
            case '빠른 움직임':
                this.speed = this.speed * 1.5;
                break;
            case '강한 저항':
                this.escapeChance *= 0.5;
                break;
            case '전기 방전':
                if (this.isHooked && Math.random() < 0.01) {
                    this.electricShock();
                }
                break;
            case '독성 분비':
                if (this.isHooked && Math.random() < 0.005) {
                    this.poisonEffect();
                }
                break;
        }
    }

    // 전기 방전 효과
    electricShock() {
        // 주변에 전기 효과 생성
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const distance = 30;
            const x = this.x + Math.cos(angle) * distance;
            const y = this.y + Math.sin(angle) * distance;

            // 전기 파티클 생성 (게임 메인에서 처리)
            if (window.game && window.game.createElectricParticle) {
                window.game.createElectricParticle(x, y);
            }
        }
    }

    // 독성 효과
    poisonEffect() {
        // 독성 파티클 생성
        for (let i = 0; i < 5; i++) {
            if (window.game && window.game.createPoisonParticle) {
                window.game.createPoisonParticle(this.x, this.y);
            }
        }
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
            if (Math.random() < this.escapeChance) { // 등급별 탈출 확률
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

        // 특수 효과 그리기
        if (this.glowEffect) {
            this.drawGlowEffect(ctx);
        }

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

        // 등급 표시
        this.drawRarityIndicator(ctx);

        ctx.restore();
    }

    // 빛나는 효과 그리기
    drawGlowEffect(ctx) {
        const glowRadius = this.size * 2;
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, glowRadius);

        switch(this.rarity) {
            case 'rare':
                gradient.addColorStop(0, `rgba(0, 255, 255, ${this.glowIntensity * 0.3})`);
                gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
                break;
            case 'epic':
                gradient.addColorStop(0, `rgba(255, 0, 255, ${this.glowIntensity * 0.4})`);
                gradient.addColorStop(1, 'rgba(255, 0, 255, 0)');
                break;
            case 'legendary':
                gradient.addColorStop(0, `rgba(255, 215, 0, ${this.glowIntensity * 0.5})`);
                gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
                break;
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
        ctx.fill();
    }

    // 등급 표시기 그리기
    drawRarityIndicator(ctx) {
        const rarityColors = {
            common: '#FFFFFF',
            uncommon: '#00FF00',
            rare: '#00FFFF',
            epic: '#FF00FF',
            legendary: '#FFD700'
        };

        const raritySymbols = {
            common: '●',
            uncommon: '◆',
            rare: '★',
            epic: '✦',
            legendary: '✧'
        };

        ctx.fillStyle = rarityColors[this.rarity];
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(raritySymbols[this.rarity], 0, -this.size - 10);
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

    // 물고기 정보 가져오기
    getInfo() {
        return {
            name: this.name,
            rarity: this.rarity,
            points: this.points,
            specialAbility: this.specialAbility,
            size: this.size
        };
    }
}

// 전역으로 사용할 수 있도록 window 객체에 추가
window.Fish = Fish;
