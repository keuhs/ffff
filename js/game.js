// 메인 게임 클래스
class FishingGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // 게임 상태
        this.gameState = 'start'; // 'start', 'playing', 'paused', 'gameover'
        this.score = 0;
        this.fishCaught = 0;
        this.gameTime = 60; // 60초 게임
        this.timeRemaining = this.gameTime;

        // 게임 객체들
        this.player = null;
        this.hook = null;
        this.fishes = [];
        this.particles = [];

        // 게임 설정
        this.maxFishes = 15;
        this.fishSpawnRate = 0.02;
        this.fishSpawnTimer = 0;

        // 입력 처리
        this.input = {
            left: false,
            right: false,
            a: false,
            d: false,
            space: false,
            mouseX: 0,
            mouseY: 0,
            mouseDown: false
        };

        // 게임 루프
        this.lastTime = 0;
        this.gameLoop = null;

        // UI 요소
        this.scoreElement = document.getElementById('score');
        this.timeElement = document.getElementById('time');
        this.fishCountElement = document.getElementById('fish-count');

        // 게임 초기화
        this.init();
    }

    // 게임 초기화
    init() {
        // 게임 객체 생성
        this.player = new Player(this.canvas.width, this.canvas.height);
        this.hook = new Hook(
            this.player.hookStartX,
            this.player.hookStartY,
            this.canvas.width,
            this.canvas.height
        );

        // 이벤트 리스너 설정
        this.setupEventListeners();

        // 게임 시작
        this.showStartScreen();
    }

    // 이벤트 리스너 설정
    setupEventListeners() {
        // 키보드 이벤트
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));

        // 마우스 이벤트
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));

        // 터치 이벤트 (모바일 지원)
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e));
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e));
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e));

        // UI 버튼 이벤트
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('pause-btn').addEventListener('click', () => this.togglePause());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('play-again-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('back-to-menu-btn').addEventListener('click', () => this.showStartScreen());
    }

    // 키보드 다운 이벤트
    handleKeyDown(e) {
        switch(e.code) {
            case 'ArrowLeft':
            case 'KeyA':
                this.input.left = true;
                this.input.a = true;
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.input.right = true;
                this.input.d = true;
                break;
            case 'Space':
                this.input.space = true;
                e.preventDefault();
                break;
        }
    }

    // 키보드 업 이벤트
    handleKeyUp(e) {
        switch(e.code) {
            case 'ArrowLeft':
            case 'KeyA':
                this.input.left = false;
                this.input.a = false;
                break;
            case 'ArrowRight':
            case 'KeyD':
                this.input.right = false;
                this.input.d = false;
                break;
            case 'Space':
                this.input.space = false;
                break;
        }
    }

    // 마우스 이동 이벤트
    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.input.mouseX = e.clientX - rect.left;
        this.input.mouseY = e.clientY - rect.top;
    }

    // 마우스 다운 이벤트
    handleMouseDown(e) {
        this.input.mouseDown = true;
        this.handleFishing();
    }

    // 마우스 업 이벤트
    handleMouseUp(e) {
        this.input.mouseDown = false;
    }

    // 터치 시작 이벤트
    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        this.input.mouseX = touch.clientX - rect.left;
        this.input.mouseY = touch.clientY - rect.top;
        this.input.mouseDown = true;
        this.handleFishing();
    }

    // 터치 이동 이벤트
    handleTouchMove(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        this.input.mouseX = touch.clientX - rect.left;
        this.input.mouseY = touch.clientY - rect.top;
    }

    // 터치 종료 이벤트
    handleTouchEnd(e) {
        e.preventDefault();
        this.input.mouseDown = false;
    }

    // 낚시 처리
    handleFishing() {
        if (this.gameState !== 'playing') return;

        if (this.hook.isCastingInProgress()) {
            // 낚시줄 감기기
            this.hook.startReeling();
        } else if (!this.hook.isReelingInProgress()) {
            // 낚시줄 캐스팅
            if (this.player.castLine(this.input.mouseX, this.input.mouseY)) {
                this.hook.startCast(this.input.mouseX, this.input.mouseY);
            }
        }
    }

    // 게임 시작
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.fishCaught = 0;
        this.timeRemaining = this.gameTime;

        // 게임 객체 초기화
        this.player = new Player(this.canvas.width, this.canvas.height);
        this.hook = new Hook(
            this.player.hookStartX,
            this.player.hookStartY,
            this.canvas.width,
            this.canvas.height
        );
        this.fishes = [];
        this.particles = [];

        // 화면 전환
        this.showGameScreen();

        // 게임 루프 시작
        this.startGameLoop();
    }

    // 게임 일시정지/재개
    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.pauseGameLoop();
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.startGameLoop();
        }
    }

    // 게임 재시작
    restartGame() {
        this.startGame();
    }

    // 게임 루프 시작
    startGameLoop() {
        if (this.gameLoop) return;

        this.lastTime = performance.now();
        this.gameLoop = requestAnimationFrame((timestamp) => this.update(timestamp));
    }

    // 게임 루프 일시정지
    pauseGameLoop() {
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
            this.gameLoop = null;
        }
    }

    // 게임 루프 정지
    stopGameLoop() {
        this.pauseGameLoop();
    }

    // 게임 업데이트
    update(currentTime) {
        if (this.gameState !== 'playing') return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // 게임 시간 업데이트
        this.updateGameTime(deltaTime);

        // 게임 객체 업데이트
        this.updateGameObjects(deltaTime);

        // 물고기 스폰
        this.updateFishSpawning(deltaTime);

        // 충돌 감지
        this.updateCollisions();

        // UI 업데이트
        this.updateUI();

        // 게임 상태 확인
        this.checkGameState();

        // 다음 프레임 요청
        this.gameLoop = requestAnimationFrame((timestamp) => this.update(timestamp));
    }

    // 게임 시간 업데이트
    updateGameTime(deltaTime) {
        this.timeRemaining -= deltaTime / 1000;

        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.endGame();
        }
    }

    // 게임 객체 업데이트
    updateGameObjects(deltaTime) {
        // 플레이어 업데이트
        this.player.update(deltaTime, this.input);

        // 낚시줄 시작점 업데이트
        this.hook.castStartX = this.player.hookStartX;
        this.hook.castStartY = this.player.hookStartY;

        // 낚시줄 업데이트
        this.hook.update(deltaTime);

        // 물고기들 업데이트
        this.fishes.forEach(fish => fish.update(deltaTime, this.hook));

        // 파티클 업데이트
        this.particles = this.particles.filter(particle => {
            return Utils.updateParticle(particle);
        });
    }

    // 물고기 스폰 업데이트
    updateFishSpawning(deltaTime) {
        this.fishSpawnTimer += deltaTime;

        if (this.fishSpawnTimer > 1000 && this.fishes.length < this.maxFishes) {
            if (Math.random() < this.fishSpawnRate) {
                this.spawnFish();
                this.fishSpawnTimer = 0;
            }
        }
    }

    // 물고기 스폰
    spawnFish() {
        const side = Math.random() < 0.5 ? 'left' : 'right';
        let x, y;

        if (side === 'left') {
            x = -50;
            y = Utils.random(100, this.canvas.height - 100);
        } else {
            x = this.canvas.width + 50;
            y = Utils.random(100, this.canvas.height - 100);
        }

        const fish = new Fish(x, y, this.canvas.width, this.canvas.height);
        this.fishes.push(fish);
    }

    // 충돌 감지 업데이트
    updateCollisions() {
        // 낚시줄과 물고기 충돌
        if (!this.hook.isCastingInProgress() && !this.hook.isReelingInProgress()) {
            this.fishes.forEach(fish => {
                if (!fish.isHooked && fish.checkCollision(this.hook.x, this.hook.y, this.hook.hookRadius)) {
                    if (this.hook.hookFish(fish)) {
                        // 물고기 걸림 효과
                        this.createCatchEffect(fish.x, fish.y);
                    }
                }
            });
        }

        // 낚시줄 감기기 완료 시 물고기 처리
        if (this.hook.hookedFish && !this.hook.isReelingInProgress()) {
            const fish = this.hook.hookedFish;
            this.score += fish.points;
            this.fishCaught++;

            // 물고기 제거
            this.fishes = this.fishes.filter(f => f !== fish);
            this.hook.hookedFish = null;

            // 경험치 획득
            this.player.gainExperience(fish.points);

            // 점수 효과
            this.createScoreEffect(fish.x, fish.y, fish.points);
        }
    }

    // 물고기 잡기 효과 생성
    createCatchEffect(x, y) {
        for (let i = 0; i < 10; i++) {
            this.particles.push(Utils.createParticle(x, y, '#FFD700'));
        }
    }

    // 점수 효과 생성
    createScoreEffect(x, y, points) {
        this.particles.push({
            x: x,
            y: y,
            vx: 0,
            vy: -2,
            life: 2.0,
            decay: 0.02,
            color: '#FFD700',
            size: 20,
            type: 'score',
            text: `+${points}`,
            fontSize: 16
        });
    }

    // UI 업데이트
    updateUI() {
        this.scoreElement.textContent = this.score;
        this.timeElement.textContent = Math.ceil(this.timeRemaining);
        this.fishCountElement.textContent = this.fishCaught;
    }

    // 게임 상태 확인
    checkGameState() {
        // 게임 오버 조건 확인
        if (this.timeRemaining <= 0) {
            this.endGame();
        }
    }

    // 게임 종료
    endGame() {
        this.gameState = 'gameover';
        this.stopGameLoop();
        this.showGameOverScreen();
    }

    // 게임 렌더링
    render() {
        // 캔버스 클리어
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 배경 그리기
        this.drawBackground();

        // 게임 객체들 그리기
        this.drawGameObjects();

        // UI 그리기
        this.drawGameUI();
    }

    // 배경 그리기
    drawBackground() {
        // 하늘 그라데이션
        const skyGradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        skyGradient.addColorStop(0, '#87CEEB');
        skyGradient.addColorStop(1, '#4682B4');

        this.ctx.fillStyle = skyGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 구름 그리기
        this.drawClouds();

        // 바다 그리기
        this.drawOcean();

        // 파도 효과
        this.drawWaves();
    }

    // 구름 그리기
    drawClouds() {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';

        // 구름 1
        this.drawCloud(100, 80, 60);
        this.drawCloud(300, 120, 80);
        this.drawCloud(600, 100, 70);
    }

    // 구름 그리기 (개별)
    drawCloud(x, y, size) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, size * 0.3, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.4, y, size * 0.4, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.8, y, size * 0.3, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.2, y - size * 0.2, size * 0.3, 0, Math.PI * 2);
        this.ctx.arc(x + size * 0.6, y - size * 0.2, size * 0.3, 0, Math.PI * 2);
        this.ctx.fill();
    }

    // 바다 그리기
    drawOcean() {
        const oceanGradient = this.ctx.createLinearGradient(0, this.canvas.height - 200, 0, this.canvas.height);
        oceanGradient.addColorStop(0, '#4682B4');
        oceanGradient.addColorStop(1, '#1E3A8A');

        this.ctx.fillStyle = oceanGradient;
        this.ctx.fillRect(0, this.canvas.height - 200, this.canvas.width, 200);
    }

    // 파도 효과 그리기
    drawWaves() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 2;

        const time = Date.now() * 0.001;

        for (let i = 0; i < 3; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, this.canvas.height - 150 + i * 20);

            for (let x = 0; x < this.canvas.width; x += 10) {
                const y = this.canvas.height - 150 + i * 20 +
                         Math.sin(x * 0.02 + time * (1 + i * 0.5)) * 10;
                this.ctx.lineTo(x, y);
            }

            this.ctx.stroke();
        }
    }

    // 게임 객체들 그리기
    drawGameObjects() {
        // 물고기들 그리기
        this.fishes.forEach(fish => fish.draw(this.ctx));

        // 낚시줄 그리기
        this.hook.draw(this.ctx);

        // 플레이어(배) 그리기
        this.player.draw(this.ctx);

        // 파티클 효과 그리기
        this.particles.forEach(particle => {
            if (particle.type === 'score') {
                this.drawScoreParticle(particle);
            } else {
                Utils.drawParticle(this.ctx, particle);
            }
        });
    }

    // 점수 파티클 그리기
    drawScoreParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life;
        this.ctx.fillStyle = particle.color;
        this.ctx.font = `${particle.fontSize}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(particle.text, particle.x, particle.y);
        this.ctx.restore();
    }

    // 게임 UI 그리기
    drawGameUI() {
        // 낚시줄 안내
        if (!this.hook.isCastingInProgress() && !this.hook.isReelingInProgress()) {
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.font = '16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('클릭하여 낚시줄을 던지세요!', this.canvas.width / 2, 50);
        }

        // 낚시줄 감기기 안내
        if (this.hook.isCastingInProgress()) {
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.font = '16px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('스페이스바를 눌러 낚시줄을 감으세요!', this.canvas.width / 2, 50);
        }
    }

    // 화면 전환 함수들
    showStartScreen() {
        this.gameState = 'start';
        document.getElementById('start-screen').classList.remove('hidden');
        document.getElementById('game-screen').classList.add('hidden');
        document.getElementById('gameover-screen').classList.add('hidden');
    }

    showGameScreen() {
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('game-screen').classList.remove('hidden');
        document.getElementById('gameover-screen').classList.add('hidden');
    }

    showGameOverScreen() {
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('game-screen').classList.add('hidden');
        document.getElementById('gameover-screen').classList.remove('hidden');

        // 최종 점수 표시
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-fish').textContent = this.fishCaught;
    }

    // 게임 정리
    cleanup() {
        this.stopGameLoop();
        this.setupEventListeners();
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    const game = new FishingGame();

    // 전역으로 게임 객체 접근 가능하도록 설정
    window.game = game;

    // 게임 렌더링 루프 시작
    function renderLoop() {
        if (game.gameState === 'playing') {
            game.render();
        }
        requestAnimationFrame(renderLoop);
    }
    renderLoop();
});
