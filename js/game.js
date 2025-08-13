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

        // 새로운 시스템들
        this.equipmentSystem = new EquipmentSystem();
        this.scoringSystem = new ScoringSystem();
        this.environmentSystem = new EnvironmentSystem();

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

        // 낚시 관련 타이머
        this.castStartTime = 0;
        this.catchStartTime = 0;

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

        // 시스템 이벤트 리스너 설정
        this.setupSystemEventListeners();

        // 게임 시작
        this.showStartScreen();
    }

    // 시스템 이벤트 리스너 설정
    setupSystemEventListeners() {
        // 점수 시스템 이벤트
        this.scoringSystem.addEventListener('combo_increased', (data) => {
            this.createComboEffect(data.combo);
        });

        this.scoringSystem.addEventListener('special_combo', (data) => {
            this.createSpecialComboEffect(data.combo, data.multiplier);
        });

        this.scoringSystem.addEventListener('achievement_unlocked', (data) => {
            this.createAchievementEffect(data);
        });

        // 환경 시스템 이벤트
        this.environmentSystem.addEventListener('weather_changed', (data) => {
            this.createWeatherChangeEffect(data.weather);
        });

        this.environmentSystem.addEventListener('special_event_started', (data) => {
            this.createSpecialEventEffect(data);
        });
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
        document.getElementById('upgrade-btn').addEventListener('click', () => this.showUpgradeScreen());
        document.getElementById('achievements-btn').addEventListener('click', () => this.showAchievementsScreen());
        document.getElementById('settings-btn').addEventListener('click', () => this.showSettingsScreen());
        document.getElementById('play-again-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('view-achievements-btn').addEventListener('click', () => this.showAchievementsScreen());
        document.getElementById('back-to-menu-btn').addEventListener('click', () => this.showStartScreen());

        // 업그레이드 화면 버튼들
        document.getElementById('back-to-game-btn').addEventListener('click', () => this.showGameScreen());
        document.getElementById('upgrade-rod-btn').addEventListener('click', () => this.upgradeEquipment('rod'));
        document.getElementById('upgrade-bait-btn').addEventListener('click', () => this.upgradeEquipment('bait'));
        document.getElementById('upgrade-net-btn').addEventListener('click', () => this.upgradeEquipment('net'));

        // 성취도 화면 버튼
        document.getElementById('back-from-achievements-btn').addEventListener('click', () => this.showGameScreen());

        // 설정 화면 버튼들
        document.getElementById('back-from-settings-btn').addEventListener('click', () => this.showGameScreen());
        document.getElementById('game-time-slider').addEventListener('input', (e) => this.updateGameTime(e.target.value));
        document.getElementById('spawn-rate').addEventListener('change', (e) => this.updateSpawnRate(e.target.value));
        document.getElementById('bgm-toggle').addEventListener('change', (e) => this.toggleBGM(e.target.checked));
        document.getElementById('sfx-toggle').addEventListener('change', (e) => this.toggleSFX(e.target.checked));
        document.getElementById('particles-toggle').addEventListener('change', (e) => this.toggleParticles(e.target.checked));
        document.getElementById('auto-reel-toggle').addEventListener('change', (e) => this.toggleAutoReel(e.target.checked));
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
            this.catchStartTime = Date.now();
        } else if (!this.hook.isReelingInProgress()) {
            // 낚시줄 캐스팅
            if (this.player.castLine(this.input.mouseX, this.input.mouseY)) {
                this.hook.startCast(this.input.mouseX, this.input.mouseY);
                this.castStartTime = Date.now();
            }
        }
    }

    // 게임 시작
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.fishCaught = 0;
        this.timeRemaining = this.gameTime;

        // 시스템 리셋
        this.scoringSystem.resetScore();
        this.environmentSystem.reset();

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

        // 시스템 업데이트
        this.environmentSystem.update(deltaTime);
        this.scoringSystem.updateCombo(deltaTime);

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
            const spawnRate = this.fishSpawnRate * this.environmentSystem.getFishSpawnModifier();

            if (Math.random() < spawnRate) {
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

        // 환경에 따른 물고기 등급 조정
        const rarityModifier = this.environmentSystem.getRarityModifier();
        if (rarityModifier > 1.0 && Math.random() < 0.3) {
            // 더 높은 등급의 물고기 출현 확률 증가
            if (Math.random() < 0.1) {
                fish.rarity = 'legendary';
            } else if (Math.random() < 0.2) {
                fish.rarity = 'epic';
            } else if (Math.random() < 0.3) {
                fish.rarity = 'rare';
            }
        }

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

            // 점수 계산
            const catchTime = Date.now() - this.catchStartTime;
            const catchDistance = Utils.distance(
                this.player.hookStartX,
                this.player.hookStartY,
                fish.x,
                fish.y
            );

            const environmentInfo = this.environmentSystem.getEnvironmentInfo();
            const scoreResult = this.scoringSystem.calculateCatchScore(
                fish,
                catchTime,
                catchDistance,
                environmentInfo.weather,
                environmentInfo.timeOfDay
            );

            // 점수 업데이트
            this.score = this.scoringSystem.score;
            this.fishCaught++;

            // 물고기 제거
            this.fishes = this.fishes.filter(f => f !== fish);
            this.hook.hookedFish = null;

            // 경험치 획득
            this.player.gainExperience(scoreResult.finalScore);

            // 점수 효과
            this.createScoreEffect(fish.x, fish.y, scoreResult);
        }
    }

    // 물고기 잡기 효과 생성
    createCatchEffect(x, y) {
        for (let i = 0; i < 10; i++) {
            this.particles.push(Utils.createParticle(x, y, '#FFD700'));
        }
    }

    // 점수 효과 생성
    createScoreEffect(x, y, scoreResult) {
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
            text: `+${scoreResult.finalScore}`,
            fontSize: 16,
            bonuses: scoreResult.bonuses
        });
    }

    // 콤보 효과 생성
    createComboEffect(combo) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        this.particles.push({
            x: centerX,
            y: centerY,
            vx: 0,
            vy: 0,
            life: 3.0,
            decay: 0.01,
            color: '#FF6B6B',
            size: 30,
            type: 'combo',
            text: `${combo}콤보!`,
            fontSize: 24
        });
    }

    // 특별 콤보 효과 생성
    createSpecialComboEffect(combo, multiplier) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        // 여러 개의 파티클로 특별한 효과
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const distance = 50;
            const x = centerX + Math.cos(angle) * distance;
            const y = centerY + Math.sin(angle) * distance;

            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * 2,
                vy: Math.sin(angle) * 2,
                life: 2.0,
                decay: 0.02,
                color: '#FFD700',
                size: 15,
                type: 'special_combo',
                text: `${combo}콤보! x${multiplier}`,
                fontSize: 18
            });
        }
    }

    // 성취도 효과 생성
    createAchievementEffect(achievement) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        this.particles.push({
            x: centerX,
            y: centerY,
            vx: 0,
            vy: 0,
            life: 4.0,
            decay: 0.01,
            color: '#FFD700',
            size: 40,
            type: 'achievement',
            text: `🏆 ${achievement.name}`,
            fontSize: 20,
            description: achievement.description
        });
    }

    // 날씨 변화 효과 생성
    createWeatherChangeEffect(weather) {
        const centerX = this.canvas.width / 2;
        const centerY = 100;

        const weatherTexts = {
            'clear': '☀️ 맑음',
            'cloudy': '☁️ 흐림',
            'rain': '🌧️ 비',
            'storm': '⛈️ 폭풍'
        };

        this.particles.push({
            x: centerX,
            y: centerY,
            vx: 0,
            vy: 0,
            life: 3.0,
            decay: 0.01,
            color: '#87CEEB',
            size: 25,
            type: 'weather',
            text: weatherTexts[weather],
            fontSize: 18
        });
    }

    // 특별 이벤트 효과 생성
    createSpecialEventEffect(event) {
        const centerX = this.canvas.width / 2;
        const centerY = 150;

        this.particles.push({
            x: centerX,
            y: centerY,
            vx: 0,
            vy: 0,
            life: 5.0,
            decay: 0.01,
            color: '#FFD700',
            size: 35,
            type: 'special_event',
            text: `✨ ${event.name}`,
            fontSize: 20,
            description: event.description
        });
    }

    // 전기 파티클 생성
    createElectricParticle(x, y) {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: x + Utils.random(-10, 10),
                y: y + Utils.random(-10, 10),
                vx: Utils.random(-3, 3),
                vy: Utils.random(-3, 3),
                life: 1.0,
                decay: 0.05,
                color: '#00FFFF',
                size: Utils.random(3, 6),
                type: 'electric'
            });
        }
    }

    // 독성 파티클 생성
    createPoisonParticle(x, y) {
        for (let i = 0; i < 3; i++) {
            this.particles.push({
                x: x + Utils.random(-5, 5),
                y: y + Utils.random(-5, 5),
                vx: Utils.random(-1, 1),
                vy: Utils.random(-1, 1),
                life: 2.0,
                decay: 0.03,
                color: '#00FF00',
                size: Utils.random(4, 8),
                type: 'poison'
            });
        }
    }

    // UI 업데이트
    updateUI() {
        const scoreInfo = this.scoringSystem.getScoreInfo();
        const comboInfo = this.scoringSystem.getComboInfo();
        const envInfo = this.environmentSystem.getEnvironmentInfo();
        const equipmentInfo = this.equipmentSystem.getEquipmentInfo();

        // 게임 상태 UI 업데이트
        if (document.getElementById('score')) {
            document.getElementById('score').textContent = scoreInfo.currentScore;
        }
        if (document.getElementById('time')) {
            document.getElementById('time').textContent = Math.ceil(this.timeRemaining);
        }
        if (document.getElementById('fish-count')) {
            document.getElementById('fish-count').textContent = scoreInfo.stats.totalFishCaught;
        }
        if (document.getElementById('combo')) {
            document.getElementById('combo').textContent = comboInfo.current;
        }

        // 환경 정보 UI 업데이트
        if (document.getElementById('weather-icon')) {
            const weatherIcons = {
                'clear': '🌞',
                'cloudy': '☁️',
                'rainy': '🌧️',
                'stormy': '⛈️',
                'foggy': '🌫️'
            };
            document.getElementById('weather-icon').textContent = weatherIcons[envInfo.weather] || '🌞';
        }

        if (document.getElementById('weather-text')) {
            const weatherTexts = {
                'clear': '맑음',
                'cloudy': '흐림',
                'rainy': '비',
                'stormy': '폭풍',
                'foggy': '안개'
            };
            document.getElementById('weather-text').textContent = weatherTexts[envInfo.weather] || '맑음';
        }

        if (document.getElementById('time-icon')) {
            const timeIcons = {
                'dawn': '🌅',
                'morning': '🌄',
                'noon': '☀️',
                'afternoon': '🌇',
                'evening': '🌆',
                'night': '🌙'
            };
            document.getElementById('time-icon').textContent = timeIcons[envInfo.timeOfDay] || '🌅';
        }

        if (document.getElementById('time-text')) {
            const timeTexts = {
                'dawn': '새벽',
                'morning': '오전',
                'noon': '정오',
                'afternoon': '오후',
                'evening': '저녁',
                'night': '밤'
            };
            document.getElementById('time-text').textContent = timeTexts[envInfo.timeOfDay] || '오전';
        }

        // 장비 정보 UI 업데이트
        if (document.getElementById('rod-level')) {
            document.getElementById('rod-level').textContent = `Lv.${equipmentInfo.rod.level}`;
        }

        if (document.getElementById('bait-level')) {
            document.getElementById('bait-level').textContent = equipmentInfo.bait.type;
        }

        if (document.getElementById('net-level')) {
            document.getElementById('net-level').textContent = equipmentInfo.net.size;
        }

        // 콤보 표시 업데이트
        this.updateComboDisplay(comboInfo);
    }

    // 콤보 표시 업데이트
    updateComboDisplay(comboInfo) {
        // 기존 콤보 표시 제거
        const existingCombo = document.getElementById('combo-display');
        if (existingCombo) {
            existingCombo.remove();
        }

        // 콤보가 있을 때만 표시
        if (comboInfo.current > 0) {
            const comboDisplay = document.createElement('div');
            comboDisplay.id = 'combo-display';
            comboDisplay.style.cssText = `
                position: absolute;
                top: 100px;
                right: 20px;
                background: rgba(255, 107, 107, 0.9);
                color: white;
                padding: 10px 15px;
                border-radius: 20px;
                font-size: 18px;
                font-weight: bold;
                z-index: 1000;
                animation: comboPulse 0.5s ease-in-out;
            `;
            comboDisplay.innerHTML = `
                ${comboInfo.current}콤보!<br>
                <small>x${comboInfo.multiplier.toFixed(1)}</small>
            `;

            document.body.appendChild(comboDisplay);

            // 3초 후 자동 제거
            setTimeout(() => {
                if (comboDisplay.parentNode) {
                    comboDisplay.remove();
                }
            }, 3000);
        }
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

        // 최종 점수 계산
        const finalScore = this.scoringSystem.calculateFinalScore();
        this.score = finalScore;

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

        // 환경 효과 그리기
        this.drawEnvironmentEffects();
    }

    // 배경 그리기
    drawBackground() {
        const envInfo = this.environmentSystem.getRenderInfo();

        // 시간대별 하늘 색상
        let skyColor1, skyColor2;
        switch(envInfo.timeOfDay) {
            case 'morning':
                skyColor1 = '#FFB347';
                skyColor2 = '#87CEEB';
                break;
            case 'noon':
                skyColor1 = '#87CEEB';
                skyColor2 = '#4682B4';
                break;
            case 'evening':
                skyColor1 = '#FF6B6B';
                skyColor2 = '#FFB347';
                break;
            case 'night':
                skyColor1 = '#1E3A8A';
                skyColor2 = '#000033';
                break;
        }

        const skyGradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        skyGradient.addColorStop(0, skyColor1);
        skyGradient.addColorStop(1, skyColor2);

        this.ctx.fillStyle = skyGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 구름 그리기
        this.drawClouds();

        // 바다 그리기
        this.drawOcean();

        // 파도 효과
        this.drawWaves(envInfo.waveIntensity);

        // 날씨 효과
        this.drawWeatherEffects(envInfo.weather);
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
    drawWaves(intensity) {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 2;

        const time = Date.now() * 0.001;

        for (let i = 0; i < 3; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, this.canvas.height - 150 + i * 20);

            for (let x = 0; x < this.canvas.width; x += 10) {
                const y = this.canvas.height - 150 + i * 20 +
                         Math.sin(x * 0.02 + time * (1 + i * 0.5)) * 10 * intensity;
                this.ctx.lineTo(x, y);
            }

            this.ctx.stroke();
        }
    }

    // 날씨 효과 그리기
    drawWeatherEffects(weather) {
        switch(weather) {
            case 'rain':
                this.drawRain();
                break;
            case 'storm':
                this.drawStorm();
                break;
            case 'cloudy':
                this.drawCloudy();
                break;
        }
    }

    // 비 효과 그리기
    drawRain() {
        this.ctx.strokeStyle = 'rgba(135, 206, 235, 0.6)';
        this.ctx.lineWidth = 1;

        const time = Date.now() * 0.001;

        for (let i = 0; i < 50; i++) {
            const x = (i * 20) % this.canvas.width;
            const y = (i * 15 + time * 100) % this.canvas.height;

            this.ctx.beginPath();
            this.ctx.moveTo(x, y);
            this.ctx.lineTo(x + 2, y + 10);
            this.ctx.stroke();
        }
    }

    // 폭풍 효과 그리기
    drawStorm() {
        // 번개 효과
        if (Math.random() < 0.01) {
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.lineWidth = 3;

            const startX = Utils.random(0, this.canvas.width);
            const startY = 0;
            const endX = Utils.random(0, this.canvas.width);
            const endY = this.canvas.height;

            this.ctx.beginPath();
            this.ctx.moveTo(startX, startY);
            this.ctx.lineTo(endX, endY);
            this.ctx.stroke();
        }

        // 강한 비
        this.drawRain();
    }

    // 흐림 효과 그리기
    drawCloudy() {
        // 추가 구름
        this.ctx.fillStyle = 'rgba(200, 200, 200, 0.6)';
        this.drawCloud(200, 60, 100);
        this.drawCloud(500, 90, 120);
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
            this.drawParticle(particle);
        });
    }

    // 파티클 그리기
    drawParticle(particle) {
        switch(particle.type) {
            case 'score':
                this.drawScoreParticle(particle);
                break;
            case 'combo':
                this.drawComboParticle(particle);
                break;
            case 'special_combo':
                this.drawSpecialComboParticle(particle);
                break;
            case 'achievement':
                this.drawAchievementParticle(particle);
                break;
            case 'weather':
                this.drawWeatherParticle(particle);
                break;
            case 'special_event':
                this.drawSpecialEventParticle(particle);
                break;
            case 'electric':
                this.drawElectricParticle(particle);
                break;
            case 'poison':
                this.drawPoisonParticle(particle);
                break;
            default:
                Utils.drawParticle(this.ctx, particle);
        }
    }

    // 점수 파티클 그리기
    drawScoreParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life;
        this.ctx.fillStyle = particle.color;
        this.ctx.font = `${particle.fontSize}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(particle.text, particle.x, particle.y);

        // 보너스 정보 표시
        if (particle.bonuses && particle.bonuses.length > 0) {
            this.ctx.font = '12px Arial';
            particle.bonuses.forEach((bonus, index) => {
                this.ctx.fillText(bonus, particle.x, particle.y + 20 + index * 15);
            });
        }

        this.ctx.restore();
    }

    // 콤보 파티클 그리기
    drawComboParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life;
        this.ctx.fillStyle = particle.color;
        this.ctx.font = `${particle.fontSize}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(particle.text, particle.x, particle.y);
        this.ctx.restore();
    }

    // 특별 콤보 파티클 그리기
    drawSpecialComboParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life;
        this.ctx.fillStyle = particle.color;
        this.ctx.font = `${particle.fontSize}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(particle.text, particle.x, particle.y);
        this.ctx.restore();
    }

    // 성취도 파티클 그리기
    drawAchievementParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life;
        this.ctx.fillStyle = particle.color;
        this.ctx.font = `${particle.fontSize}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(particle.text, particle.x, particle.y);

        // 설명 표시
        if (particle.description) {
            this.ctx.font = '14px Arial';
            this.ctx.fillText(particle.description, particle.x, particle.y + 25);
        }

        this.ctx.restore();
    }

    // 날씨 파티클 그리기
    drawWeatherParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life;
        this.ctx.fillStyle = particle.color;
        this.ctx.font = `${particle.fontSize}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(particle.text, particle.x, particle.y);
        this.ctx.restore();
    }

    // 특별 이벤트 파티클 그리기
    drawSpecialEventParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life;
        this.ctx.fillStyle = particle.color;
        this.ctx.font = `${particle.fontSize}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(particle.text, particle.x, particle.y);

        // 설명 표시
        if (particle.description) {
            this.ctx.font = '14px Arial';
            this.ctx.fillText(particle.description, particle.x, particle.y + 25);
        }

        this.ctx.restore();
    }

    // 전기 파티클 그리기
    drawElectricParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life;
        this.ctx.fillStyle = particle.color;
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
    }

    // 독성 파티클 그리기
    drawPoisonParticle(particle) {
        this.ctx.save();
        this.ctx.globalAlpha = particle.life;
        this.ctx.fillStyle = particle.color;
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
    }

    // 환경 효과 그리기
    drawEnvironmentEffects() {
        const envInfo = this.environmentSystem.getEnvironmentInfo();

        // 특별 이벤트 표시
        envInfo.specialEvents.forEach(event => {
            this.drawSpecialEventIndicator(event);
        });
    }

    // 특별 이벤트 표시기 그리기
    drawSpecialEventIndicator(event) {
        const centerX = this.canvas.width / 2;
        const centerY = 50;

        this.ctx.save();
        this.ctx.globalAlpha = 0.8;
        this.ctx.fillStyle = '#FFD700';
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`✨ ${event.name}`, centerX, centerY);
        this.ctx.fillText(event.description, centerX, centerY + 20);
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

        // 환경 정보 표시
        this.drawEnvironmentInfo();
    }

    // 환경 정보 표시
    drawEnvironmentInfo() {
        const envInfo = this.environmentSystem.getEnvironmentInfo();
        const timeTexts = {
            'morning': '🌅 아침',
            'noon': '☀️ 정오',
            'evening': '🌆 저녁',
            'night': '🌙 밤'
        };

        const weatherTexts = {
            'clear': '☀️ 맑음',
            'cloudy': '☁️ 흐림',
            'rain': '🌧️ 비',
            'storm': '⛈️ 폭풍'
        };

        const seasonTexts = {
            'spring': '🌸 봄',
            'summer': '☀️ 여름',
            'autumn': '🍂 가을',
            'winter': '❄️ 겨울'
        };

        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.font = '14px Arial';
        this.ctx.textAlign = 'left';

        let y = 120;
        this.ctx.fillText(`${timeTexts[envInfo.timeOfDay]}`, 20, y);
        y += 20;
        this.ctx.fillText(`${weatherTexts[envInfo.weather]}`, 20, y);
        y += 20;
        this.ctx.fillText(`${seasonTexts[envInfo.season]} ${envInfo.seasonDay}일`, 20, y);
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
        document.getElementById('upgrade-screen').classList.add('hidden');
        document.getElementById('achievements-screen').classList.add('hidden');
        document.getElementById('settings-screen').classList.add('hidden');
        document.getElementById('gameover-screen').classList.remove('hidden');

        // 최종 점수 표시
        const finalScore = this.scoringSystem.calculateFinalScore();
        document.getElementById('final-score').textContent = finalScore;
        document.getElementById('final-fish-count').textContent = this.fishCaught;
        document.getElementById('final-max-combo').textContent = this.scoringSystem.getMaxCombo();
        document.getElementById('final-rare-fish').textContent = this.scoringSystem.getRareFishCount();

        // 잡은 물고기 컬렉션 표시
        this.displayCaughtFish();

        // 새로운 성취도 표시
        this.displayNewAchievements();
    }

    showUpgradeScreen() {
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('game-screen').classList.add('hidden');
        document.getElementById('upgrade-screen').classList.remove('hidden');
        document.getElementById('achievements-screen').classList.add('hidden');
        document.getElementById('settings-screen').classList.add('hidden');
        document.getElementById('gameover-screen').classList.add('hidden');

        // 업그레이드 정보 업데이트
        this.updateUpgradeUI();
    }

    showAchievementsScreen() {
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('game-screen').classList.add('hidden');
        document.getElementById('upgrade-screen').classList.add('hidden');
        document.getElementById('achievements-screen').classList.remove('hidden');
        document.getElementById('settings-screen').classList.add('hidden');
        document.getElementById('gameover-screen').classList.add('hidden');

        // 성취도 목록 업데이트
        this.updateAchievementsUI();
    }

    showSettingsScreen() {
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('game-screen').classList.add('hidden');
        document.getElementById('upgrade-screen').classList.add('hidden');
        document.getElementById('achievements-screen').classList.add('hidden');
        document.getElementById('settings-screen').classList.remove('hidden');
        document.getElementById('gameover-screen').classList.add('hidden');

        // 설정 값들 업데이트
        this.updateSettingsUI();
    }

    // 성취도 표시
    displayAchievements() {
        const scoreInfo = this.scoringSystem.getScoreInfo();
        const unlockedAchievements = Object.values(scoreInfo.achievements).filter(a => a.unlocked);

        if (unlockedAchievements.length > 0) {
            const achievementsDiv = document.createElement('div');
            achievementsDiv.className = 'achievements';
            achievementsDiv.innerHTML = '<h3>🏆 달성한 성취도</h3>';

            unlockedAchievements.forEach(achievement => {
                achievementsDiv.innerHTML += `
                    <div class="achievement">
                        <span class="achievement-name">${achievement.name}</span>
                        <span class="achievement-reward">+${achievement.reward}점</span>
                    </div>
                `;
            });

            document.querySelector('.final-stats').appendChild(achievementsDiv);
        }
    }

    // UI 업데이트 메서드들
    updateUpgradeUI() {
        const equipment = this.equipmentSystem.getEquipmentInfo();

        // 낚시대 업그레이드 정보
        document.getElementById('rod-current-level').textContent = equipment.rod.level;
        document.getElementById('rod-upgrade-cost').textContent = equipment.rod.upgradeCost;

        // 미끼 업그레이드 정보
        document.getElementById('bait-current-level').textContent = equipment.bait.type;
        document.getElementById('bait-upgrade-cost').textContent = equipment.bait.upgradeCost;

        // 그물 업그레이드 정보
        document.getElementById('net-current-level').textContent = equipment.net.size;
        document.getElementById('net-upgrade-cost').textContent = equipment.net.upgradeCost;

        // 버튼 활성화/비활성화
        this.updateUpgradeButtons();
    }

    updateUpgradeButtons() {
        const currentScore = this.scoringSystem.getScore();
        const equipment = this.equipmentSystem.getEquipmentInfo();

        document.getElementById('upgrade-rod-btn').disabled = currentScore < equipment.rod.upgradeCost;
        document.getElementById('upgrade-bait-btn').disabled = currentScore < equipment.bait.upgradeCost;
        document.getElementById('upgrade-net-btn').disabled = currentScore < equipment.net.upgradeCost;
    }

    updateAchievementsUI() {
        const achievements = this.scoringSystem.getAllAchievements();
        const achievementsList = document.getElementById('achievements-list');

        achievementsList.innerHTML = '';

        achievements.forEach(achievement => {
            const achievementElement = document.createElement('div');
            achievementElement.className = `achievement-item ${achievement.unlocked ? 'completed' : ''}`;

            achievementElement.innerHTML = `
                <div class="achievement-icon">${achievement.icon || '🏆'}</div>
                <h4>${achievement.name}</h4>
                <p class="achievement-desc">${achievement.description}</p>
                <div class="achievement-progress">${achievement.progress}/${achievement.target}</div>
            `;

            achievementsList.appendChild(achievementElement);
        });
    }

    updateSettingsUI() {
        document.getElementById('game-time-slider').value = this.gameTime;
        document.getElementById('game-time-value').textContent = this.gameTime;

        // 기타 설정값들 복원
        if (localStorage.getItem('fishingGame_spawnRate')) {
            document.getElementById('spawn-rate').value = localStorage.getItem('fishingGame_spawnRate');
        }

        if (localStorage.getItem('fishingGame_bgm')) {
            document.getElementById('bgm-toggle').checked = localStorage.getItem('fishingGame_bgm') === 'true';
        }

        if (localStorage.getItem('fishingGame_sfx')) {
            document.getElementById('sfx-toggle').checked = localStorage.getItem('fishingGame_sfx') === 'true';
        }

        if (localStorage.getItem('fishingGame_particles')) {
            document.getElementById('particles-toggle').checked = localStorage.getItem('fishingGame_particles') === 'true';
        }

        if (localStorage.getItem('fishingGame_autoReel')) {
            document.getElementById('auto-reel-toggle').checked = localStorage.getItem('fishingGame_autoReel') === 'true';
        }
    }

    displayCaughtFish() {
        const caughtFishDisplay = document.getElementById('caught-fish-display');
        const caughtFish = this.scoringSystem.getCaughtFish();

        caughtFishDisplay.innerHTML = '';

        caughtFish.forEach(fish => {
            const fishElement = document.createElement('div');
            fishElement.className = `fish-item ${fish.rarity}`;

            fishElement.innerHTML = `
                <div>${fish.emoji || '🐟'}</div>
                <div>${fish.name}</div>
                <div>${fish.points}점</div>
            `;

            caughtFishDisplay.appendChild(fishElement);
        });
    }

    displayNewAchievements() {
        const newAchievements = this.scoringSystem.getNewAchievements();
        const newAchievementsDiv = document.getElementById('new-achievements');
        const newAchievementsList = document.getElementById('new-achievements-list');

        if (newAchievements.length > 0) {
            newAchievementsDiv.style.display = 'block';
            newAchievementsList.innerHTML = '';

            newAchievements.forEach(achievement => {
                const achievementElement = document.createElement('div');
                achievementElement.className = 'new-achievement-item';
                achievementElement.innerHTML = `
                    <span>${achievement.icon || '🏆'} ${achievement.name}</span>
                    <span>+${achievement.reward}점</span>
                `;
                newAchievementsList.appendChild(achievementElement);
            });
        } else {
            newAchievementsDiv.style.display = 'none';
        }
    }

    // 장비 업그레이드 처리
    upgradeEquipment(type) {
        const currentScore = this.scoringSystem.getScore();
        const equipment = this.equipmentSystem.getEquipmentInfo();

        let upgradeCost = 0;
        let success = false;

        switch(type) {
            case 'rod':
                upgradeCost = equipment.rod.upgradeCost;
                if (currentScore >= upgradeCost) {
                    success = this.equipmentSystem.upgradeRod();
                }
                break;
            case 'bait':
                upgradeCost = equipment.bait.upgradeCost;
                if (currentScore >= upgradeCost) {
                    success = this.equipmentSystem.upgradeBait();
                }
                break;
            case 'net':
                upgradeCost = equipment.net.upgradeCost;
                if (currentScore >= upgradeCost) {
                    success = this.equipmentSystem.upgradeNet();
                }
                break;
        }

        if (success) {
            this.scoringSystem.spendPoints(upgradeCost);
            this.updateUpgradeUI();
            this.showNotification(`${type} 업그레이드 완료!`);
        } else {
            this.showNotification('점수가 부족합니다!');
        }
    }

    // 설정 변경 처리
    updateGameTime(value) {
        this.gameTime = parseInt(value);
        document.getElementById('game-time-value').textContent = value;
        localStorage.setItem('fishingGame_gameTime', value);
    }

    updateSpawnRate(value) {
        this.fishSpawnRate = {
            'low': 0.01,
            'normal': 0.02,
            'high': 0.03
        }[value];
        localStorage.setItem('fishingGame_spawnRate', value);
    }

    toggleBGM(enabled) {
        this.bgmEnabled = enabled;
        localStorage.setItem('fishingGame_bgm', enabled);
        // BGM 재생/정지 로직 추가
    }

    toggleSFX(enabled) {
        this.sfxEnabled = enabled;
        localStorage.setItem('fishingGame_sfx', enabled);
    }

    toggleParticles(enabled) {
        this.particlesEnabled = enabled;
        localStorage.setItem('fishingGame_particles', enabled);
    }

    toggleAutoReel(enabled) {
        this.autoReelEnabled = enabled;
        localStorage.setItem('fishingGame_autoReel', enabled);
    }

    // 알림 표시
    showNotification(message) {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notification-text');

        notificationText.textContent = message;
        notification.classList.remove('hidden');

        setTimeout(() => {
            notification.classList.add('hidden');
        }, 3000);
    }

    // 콤보 표시
    showComboDisplay(combo, multiplier) {
        const comboDisplay = document.getElementById('combo-display');
        const comboText = document.getElementById('combo-text');
        const comboMultiplier = document.getElementById('combo-multiplier');

        comboText.textContent = `${combo} 콤보!`;
        comboMultiplier.textContent = `x${multiplier}`;

        comboDisplay.classList.remove('hidden');

        setTimeout(() => {
            comboDisplay.classList.add('hidden');
        }, 2000);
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
