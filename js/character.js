// 드래곤볼 스타일 캐릭터 클래스
class Character {
    constructor(x, y, isPlayer1 = true) {
        // 기본 속성
        this.x = x;
        this.y = y;
        this.width = 60;
        this.height = 80;
        this.isPlayer1 = isPlayer1;

        // 물리 속성
        this.vx = 0;
        this.vy = 0;
        this.speed = 5;
        this.jumpPower = 15;
        this.gravity = 0.8;
        this.friction = 0.85;

        // 상태
        this.health = 100;
        this.maxHealth = 100;
        this.ki = 100;
        this.maxKi = 100;
        this.isAlive = true;
        this.isGrounded = false;
        this.isFlying = false;
        this.isCharging = false;
        this.isAttacking = false;
        this.isBlocking = false;
        this.isDashing = false;

        // 전투 속성
        this.attackPower = 10;
        this.defense = 5;
        this.attackRange = 80;
        this.attackCooldown = 0;
        this.attackCooldownMax = 20;
        this.combo = 0;
        this.maxCombo = 0;

        // 애니메이션
        this.animationTimer = 0;
        this.currentAnimation = 'idle';
        this.animationFrame = 0;
        this.animationSpeed = 0.2;

        // 색상 (플레이어별 구분)
        this.color = isPlayer1 ? '#4169E1' : '#DC143C';
        this.auraColor = isPlayer1 ? '#00BFFF' : '#FF4500';

        // 특수 능력
        this.transformationLevel = 0;
        this.maxTransformationLevel = 3;
        this.specialMoves = [];
        this.availableMoves = ['basicAttack', 'kiBlast', 'dash', 'jump'];

        // 입력 처리
        this.input = {
            left: false,
            right: false,
            up: false,
            down: false,
            attack: false,
            special: false,
            block: false,
            charge: false
        };

        // 이벤트 리스너
        this.eventListeners = [];
    }

    // 캐릭터 업데이트
    update(deltaTime, input = null) {
        if (!this.isAlive) return;

        // 입력 처리
        if (input) {
            this.input = input;
        }

        // 물리 업데이트
        this.updatePhysics(deltaTime);

        // 전투 업데이트
        this.updateCombat(deltaTime);

        // 애니메이션 업데이트
        this.updateAnimation(deltaTime);

        // 특수 능력 업데이트
        this.updateSpecialAbilities(deltaTime);

        // 경계 처리
        this.handleBoundaries();
    }

    // 물리 업데이트
    updatePhysics(deltaTime) {
        // 중력 적용
        if (!this.isGrounded && !this.isFlying) {
            this.vy += this.gravity;
        }

        // 이동 처리
        if (this.input.left) {
            this.vx = -this.speed;
            this.currentAnimation = 'walk';
        } else if (this.input.right) {
            this.vx = +this.speed;
            this.currentAnimation = 'walk';
        } else {
            this.vx *= this.friction;
            if (Math.abs(this.vx) < 0.1) this.vx = 0;
            if (this.isGrounded) this.currentAnimation = 'idle';
        }

        // 점프/비행
        if (this.input.up && (this.isGrounded || this.isFlying)) {
            this.vy = -this.jumpPower;
            this.isGrounded = false;
            this.currentAnimation = 'jump';
        }

        // 대시
        if (this.input.special && this.ki >= 10 && !this.isDashing) {
            this.dash();
        }

        // 위치 업데이트
        this.x += this.vx;
        this.y += this.vy;

        // 지면 충돌
        if (this.y >= 600) {
            this.y = 600;
            this.vy = 0;
            this.isGrounded = true;
        }
    }

    // 전투 업데이트
    updateCombat(deltaTime) {
        // 공격 쿨다운 감소
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }

        // 공격 처리
        if (this.input.attack && this.attackCooldown === 0) {
            this.attack();
        }

        // 방어 처리
        if (this.input.block) {
            this.block();
        } else {
            this.isBlocking = false;
        }

        // 기 충전
        if (this.input.charge && this.ki < this.maxKi) {
            this.chargeKi();
        }

        // 기 자동 회복
        if (!this.isCharging && this.ki < this.maxKi) {
            this.ki += 0.1;
            if (this.ki > this.maxKi) this.ki = this.maxKi;
        }
    }

    // 애니메이션 업데이트
    updateAnimation(deltaTime) {
        this.animationTimer += deltaTime;

        if (this.animationTimer > this.animationSpeed) {
            this.animationTimer = 0;
            this.animationFrame = (this.animationFrame + 1) % 4;
        }
    }

    // 특수 능력 업데이트
    updateSpecialAbilities(deltaTime) {
        // 변신 레벨에 따른 능력치 조정
        this.attackPower = 10 + (this.transformationLevel * 5);
        this.defense = 5 + (this.transformationLevel * 2);
        this.speed = 5 + (this.transformationLevel * 1);

        // 특수 기술 사용 가능 여부 확인
        this.updateAvailableMoves();
    }

    // 공격
    attack() {
        if (this.attackCooldown > 0) return;

        this.isAttacking = true;
        this.attackCooldown = this.attackCooldownMax;
        this.currentAnimation = 'attack';

        // 콤보 증가
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);

        // 공격 이벤트 발생
        this.triggerEvent('attack', {
            power: this.attackPower,
            range: this.attackRange,
            combo: this.combo
        });

        // 공격 애니메이션 후 리셋
        setTimeout(() => {
            this.isAttacking = false;
            this.currentAnimation = 'idle';
        }, 300);
    }

    // 기공파 발사
    kiBlast() {
        if (this.ki < 20) return;

        this.ki -= 20;
        this.currentAnimation = 'kiBlast';

        // 기공파 이벤트 발생
        this.triggerEvent('kiBlast', {
            power: this.attackPower * 1.5,
            ki: this.ki
        });

        // 애니메이션 리셋
        setTimeout(() => {
            this.currentAnimation = 'idle';
        }, 400);
    }

    // 대시
    dash() {
        if (this.ki < 10) return;

        this.ki -= 10;
        this.isDashing = true;
        this.currentAnimation = 'dash';

        // 대시 속도 적용
        const dashSpeed = this.speed * 3;
        if (this.input.left) {
            this.vx = -dashSpeed;
        } else if (this.input.right) {
            this.vx = dashSpeed;
        }

        // 대시 이벤트 발생
        this.triggerEvent('dash', {
            speed: dashSpeed,
            ki: this.ki
        });

        // 대시 상태 리셋
        setTimeout(() => {
            this.isDashing = false;
            this.currentAnimation = 'idle';
        }, 200);
    }

    // 점프
    jump() {
        if (!this.isGrounded && !this.isFlying) return;

        this.vy = -this.jumpPower;
        this.isGrounded = false;
        this.currentAnimation = 'jump';

        // 점프 이벤트 발생
        this.triggerEvent('jump', {
            power: this.jumpPower
        });
    }

    // 방어
    block() {
        this.isBlocking = true;
        this.currentAnimation = 'block';

        // 방어 이벤트 발생
        this.triggerEvent('block', {
            defense: this.defense * 2
        });
    }

    // 기 충전
    chargeKi() {
        if (this.ki >= this.maxKi) return;

        this.isCharging = true;
        this.currentAnimation = 'charge';

        // 기 충전
        this.ki += 0.5;
        if (this.ki > this.maxKi) this.ki = this.maxKi;

        // 충전 이벤트 발생
        this.triggerEvent('charge', {
            ki: this.ki,
            maxKi: this.maxKi
        });
    }

    // 변신
    transform() {
        if (this.transformationLevel >= this.maxTransformationLevel) return;
        if (this.ki < 50) return;

        this.transformationLevel++;
        this.ki -= 50;

        // 변신 이벤트 발생
        this.triggerEvent('transform', {
            level: this.transformationLevel,
            ki: this.ki
        });

        // 변신 효과
        this.currentAnimation = 'transform';
        setTimeout(() => {
            this.currentAnimation = 'idle';
        }, 1000);
    }

    // 피해 받기
    takeDamage(damage, attacker = null) {
        if (!this.isAlive) return;

        // 방어 상태일 때 피해 감소
        let actualDamage = damage;
        if (this.isBlocking) {
            actualDamage = Math.floor(damage * 0.3);
        }

        // 변신 레벨에 따른 방어력 적용
        actualDamage = Math.max(1, actualDamage - this.defense);

        this.health -= actualDamage;
        if (this.health <= 0) {
            this.health = 0;
            this.die();
        }

        // 콤보 리셋
        this.combo = 0;

        // 피해 이벤트 발생
        this.triggerEvent('damaged', {
            damage: actualDamage,
            health: this.health,
            attacker: attacker
        });

        // 피해 애니메이션
        this.currentAnimation = 'damaged';
        setTimeout(() => {
            if (this.isAlive) this.currentAnimation = 'idle';
        }, 500);
    }

    // 사망
    die() {
        this.isAlive = false;
        this.currentAnimation = 'death';

        // 사망 이벤트 발생
        this.triggerEvent('death', {
            position: { x: this.x, y: this.y }
        });
    }

    // 경계 처리
    handleBoundaries() {
        const margin = this.width / 2;

        if (this.x < margin) {
            this.x = margin;
            this.vx = 0;
        } else if (this.x > 1200 - margin) {
            this.x = 1200 - margin;
            this.vx = 0;
        }

        if (this.y < margin) {
            this.y = margin;
            this.vy = 0;
        }
    }

    // 사용 가능한 기술 업데이트
    updateAvailableMoves() {
        this.availableMoves = ['basicAttack', 'kiBlast', 'dash', 'jump'];

        if (this.transformationLevel >= 1) {
            this.availableMoves.push('superAttack');
        }

        if (this.transformationLevel >= 2) {
            this.availableMoves.push('ultimateAttack');
        }

        if (this.transformationLevel >= 3) {
            this.availableMoves.push('finalFlash');
        }
    }

    // 충돌 감지
    checkCollision(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const minDistance = (this.width + other.width) / 2;

        return distance < minDistance;
    }

    // 공격 범위 내에 있는지 확인
    isInAttackRange(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        return distance <= this.attackRange;
    }

    // 이벤트 리스너 추가
    addEventListener(event, callback) {
        if (!this.eventListeners[event]) {
            this.eventListeners[event] = [];
        }
        this.eventListeners[event].push(callback);
    }

    // 이벤트 발생
    triggerEvent(event, data) {
        if (this.eventListeners[event]) {
            this.eventListeners[event].forEach(callback => {
                callback(data);
            });
        }
    }

    // 캐릭터 그리기
    draw(ctx) {
        if (!this.isAlive) {
            this.drawDeath(ctx);
            return;
        }

        ctx.save();
        ctx.translate(this.x, this.y);

        // 방향에 따른 플립
        if (this.vx < 0) {
            ctx.scale(-1, 1);
        }

        // 애니메이션에 따른 그리기
        switch (this.currentAnimation) {
            case 'idle':
                this.drawIdle(ctx);
                break;
            case 'walk':
                this.drawWalk(ctx);
                break;
            case 'jump':
                this.drawJump(ctx);
                break;
            case 'attack':
                this.drawAttack(ctx);
                break;
            case 'kiBlast':
                this.drawKiBlast(ctx);
                break;
            case 'dash':
                this.drawDash(ctx);
                break;
            case 'block':
                this.drawBlock(ctx);
                break;
            case 'charge':
                this.drawCharge(ctx);
                break;
            case 'damaged':
                this.drawDamaged(ctx);
                break;
            case 'transform':
                this.drawTransform(ctx);
                break;
            default:
                this.drawIdle(ctx);
        }

        // 오라 효과
        this.drawAura(ctx);

        // 변신 레벨 표시
        this.drawTransformationLevel(ctx);

        ctx.restore();
    }

    // 기본 상태 그리기
    drawIdle(ctx) {
        // 몸체
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);

        // 얼굴
        ctx.fillStyle = '#FFE4B5';
        ctx.fillRect(-this.width/3, -this.height/2, this.width/1.5, this.height/3);

        // 눈
        ctx.fillStyle = '#000';
        ctx.fillRect(-this.width/4, -this.height/3, this.width/6, this.height/10);
        ctx.fillRect(this.width/12, -this.height/3, this.width/6, this.height/10);

        // 입
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -this.height/4, this.width/8, 0, Math.PI);
        ctx.stroke();
    }

    // 걷기 애니메이션
    drawWalk(ctx) {
        this.drawIdle(ctx);

        // 걷기 효과
        const walkOffset = Math.sin(this.animationTimer * 10) * 5;
        ctx.translate(0, walkOffset);
    }

    // 점프 애니메이션
    drawJump(ctx) {
        this.drawIdle(ctx);

        // 점프 효과
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(-this.width/2, this.height/2, this.width, 10);
    }

    // 공격 애니메이션
    drawAttack(ctx) {
        this.drawIdle(ctx);

        // 공격 효과
        ctx.fillStyle = 'rgba(255, 255, 0, 0.7)';
        ctx.fillRect(this.width/2, -this.height/4, this.width/2, this.height/2);
    }

    // 기공파 애니메이션
    drawKiBlast(ctx) {
        this.drawIdle(ctx);

        // 기공파 효과
        ctx.fillStyle = this.auraColor;
        ctx.beginPath();
        ctx.arc(this.width/2, 0, this.width/3, 0, Math.PI * 2);
        ctx.fill();
    }

    // 대시 애니메이션
    drawDash(ctx) {
        this.drawIdle(ctx);

        // 대시 효과
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fillRect(-this.width, -this.height/2, this.width, this.height);
    }

    // 방어 애니메이션
    drawBlock(ctx) {
        this.drawIdle(ctx);

        // 방어 효과
        ctx.strokeStyle = 'rgba(0, 255, 255, 0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, this.width, 0, Math.PI * 2);
        ctx.stroke();
    }

    // 충전 애니메이션
    drawCharge(ctx) {
        this.drawIdle(ctx);

        // 충전 효과
        ctx.fillStyle = 'rgba(0, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(0, 0, this.width * 1.5, 0, Math.PI * 2);
        ctx.fill();
    }

    // 피해 애니메이션
    drawDamaged(ctx) {
        this.drawIdle(ctx);

        // 피해 효과
        ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
    }

    // 변신 애니메이션
    drawTransform(ctx) {
        this.drawIdle(ctx);

        // 변신 효과
        const scale = 1 + Math.sin(this.animationTimer * 20) * 0.3;
        ctx.scale(scale, scale);

        ctx.fillStyle = 'rgba(255, 215, 0, 0.7)';
        ctx.beginPath();
        ctx.arc(0, 0, this.width * 2, 0, Math.PI * 2);
        ctx.fill();
    }

    // 사망 애니메이션
    drawDeath(ctx) {
        ctx.fillStyle = 'rgba(128, 128, 128, 0.7)';
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);

        // RIP 표시
        ctx.fillStyle = '#000';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('RIP', 0, 0);
    }

    // 오라 효과 그리기
    drawAura(ctx) {
        if (this.transformationLevel > 0) {
            const auraRadius = this.width * (1 + this.transformationLevel * 0.5);
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, auraRadius);

            gradient.addColorStop(0, `rgba(255, 215, 0, ${0.3 + this.transformationLevel * 0.2})`);
            gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 변신 레벨 표시
    drawTransformationLevel(ctx) {
        if (this.transformationLevel > 0) {
            ctx.fillStyle = '#FFD700';
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`Lv.${this.transformationLevel}`, 0, -this.height/2 - 20);
        }
    }

    // 상태 정보 가져오기
    getStatus() {
        return {
            health: this.health,
            maxHealth: this.maxHealth,
            ki: this.ki,
            maxKi: this.maxKi,
            isAlive: this.isAlive,
            transformationLevel: this.transformationLevel,
            combo: this.combo,
            maxCombo: this.maxCombo,
            position: { x: this.x, y: this.y }
        };
    }

    // 리셋
    reset() {
        this.health = this.maxHealth;
        this.ki = this.maxKi;
        this.isAlive = true;
        this.combo = 0;
        this.maxCombo = 0;
        this.transformationLevel = 0;
        this.currentAnimation = 'idle';
        this.isAttacking = false;
        this.isBlocking = false;
        this.isDashing = false;
        this.isCharging = false;
    }
}

// 전역으로 사용할 수 있도록 window 객체에 추가
window.Character = Character;
