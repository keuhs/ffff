// 점수 및 콤보 시스템 클래스
class ScoringSystem {
    constructor() {
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.comboMultiplier = 1.0;
        this.comboTimer = 0;
        this.comboTimeout = 5000; // 5초

        // 콤보 보너스
        this.comboBonuses = {
            3: 1.2,   // 3콤보: 20% 보너스
            5: 1.5,   // 5콤보: 50% 보너스
            10: 2.0,  // 10콤보: 100% 보너스
            20: 3.0,  // 20콤보: 200% 보너스
            50: 5.0   // 50콤보: 500% 보너스
        };

        // 특별 보너스
        this.specialBonuses = {
            'perfect_catch': 1.5,    // 완벽한 낚시
            'rare_fish': 2.0,        // 희귀 물고기
            'epic_fish': 3.0,        // 에픽 물고기
            'legendary_fish': 5.0,   // 전설 물고기
            'speed_catch': 1.3,      // 빠른 낚시
            'distance_catch': 1.2,   // 멀리서 낚시
            'night_catch': 1.4,      // 밤낚시
            'storm_catch': 1.6       // 폭풍 중 낚시
        };

        // 성취도 시스템
        this.achievements = {
            'first_catch': { name: '첫 낚시', description: '첫 번째 물고기를 잡았습니다', unlocked: false, reward: 100 },
            'combo_master': { name: '콤보 마스터', description: '10콤보를 달성했습니다', unlocked: false, reward: 500 },
            'rare_collector': { name: '희귀 수집가', description: '희귀 물고기 10마리를 잡았습니다', unlocked: false, reward: 1000 },
            'epic_hunter': { name: '에픽 헌터', description: '에픽 물고기 5마리를 잡았습니다', unlocked: false, reward: 2000 },
            'legendary_fisher': { name: '전설의 낚시꾼', description: '전설 물고기 1마리를 잡았습니다', unlocked: false, reward: 5000 },
            'speed_demon': { name: '속도의 악마', description: '5초 내에 물고기를 잡았습니다', unlocked: false, reward: 800 },
            'night_owl': { name: '밤의 올빼미', description: '밤에 물고기를 잡았습니다', unlocked: false, reward: 600 },
            'storm_chaser': { name: '폭풍 추적자', description: '폭풍 중에 물고기를 잡았습니다', unlocked: false, reward: 1200 }
        };

        // 통계
        this.stats = {
            totalFishCaught: 0,
            fishByRarity: {
                common: 0,
                uncommon: 0,
                rare: 0,
                epic: 0,
                legendary: 0
            },
            totalScore: 0,
            averageCatchTime: 0,
            longestCombo: 0,
            perfectCatches: 0
        };

        // 이벤트 리스너
        this.eventListeners = [];
    }

    // 물고기 잡기 점수 계산
    calculateCatchScore(fish, catchTime, catchDistance, weather, timeOfDay) {
        let baseScore = fish.points;
        let totalMultiplier = 1.0;
        let bonuses = [];

        // 콤보 보너스
        if (this.combo > 0) {
            const comboBonus = this.getComboBonus();
            totalMultiplier *= comboBonus;
            bonuses.push(`콤보 x${comboBonus.toFixed(1)}`);
        }

        // 특별 보너스 적용
        const specialBonus = this.calculateSpecialBonus(fish, catchTime, catchDistance, weather, timeOfDay);
        totalMultiplier *= specialBonus.multiplier;
        if (specialBonus.bonuses.length > 0) {
            bonuses.push(...specialBonus.bonuses);
        }

        // 최종 점수 계산
        const finalScore = Math.floor(baseScore * totalMultiplier);

        // 콤보 증가
        this.increaseCombo();

        // 점수 추가
        this.addScore(finalScore);

        // 통계 업데이트
        this.updateStats(fish, catchTime);

        // 성취도 확인
        this.checkAchievements();

        return {
            baseScore: baseScore,
            finalScore: finalScore,
            multiplier: totalMultiplier,
            bonuses: bonuses,
            combo: this.combo
        };
    }

    // 콤보 보너스 계산
    getComboBonus() {
        for (let i = Object.keys(this.comboBonuses).length - 1; i >= 0; i--) {
            const comboThreshold = parseInt(Object.keys(this.comboBonuses)[i]);
            if (this.combo >= comboThreshold) {
                return this.comboBonuses[comboThreshold];
            }
        }
        return 1.0;
    }

    // 특별 보너스 계산
    calculateSpecialBonus(fish, catchTime, catchDistance, weather, timeOfDay) {
        let multiplier = 1.0;
        let bonuses = [];

        // 물고기 등급 보너스
        if (fish.rarity === 'rare') {
            multiplier *= this.specialBonuses.rare_fish;
            bonuses.push('희귀 물고기 x2.0');
        } else if (fish.rarity === 'epic') {
            multiplier *= this.specialBonuses.epic_fish;
            bonuses.push('에픽 물고기 x3.0');
        } else if (fish.rarity === 'legendary') {
            multiplier *= this.specialBonuses.legendary_fish;
            bonuses.push('전설 물고기 x5.0');
        }

        // 빠른 낚시 보너스
        if (catchTime < 3000) { // 3초 내
            multiplier *= this.specialBonuses.speed_catch;
            bonuses.push('빠른 낚시 x1.3');
        }

        // 거리 보너스
        if (catchDistance > 200) {
            multiplier *= this.specialBonuses.distance_catch;
            bonuses.push('거리 보너스 x1.2');
        }

        // 시간대 보너스
        if (timeOfDay === 'night') {
            multiplier *= this.specialBonuses.night_catch;
            bonuses.push('밤낚시 x1.4');
        }

        // 날씨 보너스
        if (weather === 'storm') {
            multiplier *= this.specialBonuses.storm_catch;
            bonuses.push('폭풍 보너스 x1.6');
        }

        return { multiplier: multiplier, bonuses: bonuses };
    }

    // 콤보 증가
    increaseCombo() {
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.comboTimer = 0;

        // 콤보 이벤트 발생
        this.triggerEvent('combo_increased', { combo: this.combo });

        // 특별 콤보 달성 시 이벤트
        if (this.comboBonuses[this.combo]) {
            this.triggerEvent('special_combo', {
                combo: this.combo,
                multiplier: this.comboBonuses[this.combo]
            });
        }
    }

    // 콤보 리셋
    resetCombo() {
        if (this.combo > 0) {
            this.triggerEvent('combo_broken', { combo: this.combo });
        }
        this.combo = 0;
        this.comboTimer = 0;
    }

    // 콤보 업데이트
    updateCombo(deltaTime) {
        if (this.combo > 0) {
            this.comboTimer += deltaTime;
            if (this.comboTimer >= this.comboTimeout) {
                this.resetCombo();
            }
        }
    }

    // 점수 추가
    addScore(points) {
        this.score += points;
        this.stats.totalScore += points;

        this.triggerEvent('score_added', {
            points: points,
            totalScore: this.score
        });
    }

    // 통계 업데이트
    updateStats(fish, catchTime) {
        this.stats.totalFishCaught++;
        this.stats.fishByRarity[fish.rarity]++;

        // 평균 낚시 시간 계산
        const totalTime = this.stats.averageCatchTime * (this.stats.totalFishCaught - 1) + catchTime;
        this.stats.averageCatchTime = totalTime / this.stats.totalFishCaught;

        // 완벽한 낚시 확인 (3초 내)
        if (catchTime < 3000) {
            this.stats.perfectCatches++;
        }
    }

    // 성취도 확인
    checkAchievements() {
        // 첫 낚시
        if (!this.achievements.first_catch.unlocked && this.stats.totalFishCaught >= 1) {
            this.unlockAchievement('first_catch');
        }

        // 콤보 마스터
        if (!this.achievements.combo_master.unlocked && this.maxCombo >= 10) {
            this.unlockAchievement('combo_master');
        }

        // 희귀 수집가
        if (!this.achievements.rare_collector.unlocked && this.stats.fishByRarity.rare >= 10) {
            this.unlockAchievement('rare_collector');
        }

        // 에픽 헌터
        if (!this.achievements.epic_hunter.unlocked && this.stats.fishByRarity.epic >= 5) {
            this.unlockAchievement('epic_hunter');
        }

        // 전설의 낚시꾼
        if (!this.achievements.legendary_fisher.unlocked && this.stats.fishByRarity.legendary >= 1) {
            this.unlockAchievement('legendary_fisher');
        }

        // 속도의 악마
        if (!this.achievements.speed_demon.unlocked && this.stats.averageCatchTime < 5000) {
            this.unlockAchievement('speed_demon');
        }
    }

    // 성취도 해금
    unlockAchievement(achievementId) {
        const achievement = this.achievements[achievementId];
        if (achievement && !achievement.unlocked) {
            achievement.unlocked = true;
            this.addScore(achievement.reward);

            this.triggerEvent('achievement_unlocked', {
                id: achievementId,
                name: achievement.name,
                description: achievement.description,
                reward: achievement.reward
            });
        }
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

    // 점수 리셋
    resetScore() {
        this.score = 0;
        this.combo = 0;
        this.comboTimer = 0;
    }

    // 게임 오버 시 최종 점수 계산
    calculateFinalScore() {
        let finalScore = this.score;

        // 콤보 보너스
        if (this.maxCombo >= 20) {
            finalScore += 1000; // 20콤보 이상 보너스
        }

        // 성취도 보너스
        const unlockedAchievements = Object.values(this.achievements).filter(a => a.unlocked).length;
        finalScore += unlockedAchievements * 100;

        // 완벽한 낚시 보너스
        finalScore += this.stats.perfectCatches * 50;

        return finalScore;
    }

    // 점수 정보 가져오기
    getScoreInfo() {
        return {
            currentScore: this.score,
            combo: this.combo,
            maxCombo: this.maxCombo,
            comboMultiplier: this.getComboBonus(),
            achievements: this.achievements,
            stats: this.stats
        };
    }

    // 콤보 정보 가져오기
    getComboInfo() {
        return {
            current: this.combo,
            max: this.maxCombo,
            multiplier: this.getComboBonus(),
            timeRemaining: Math.max(0, this.comboTimeout - this.comboTimer)
        };
    }
}

// 전역으로 사용할 수 있도록 window 객체에 추가
window.ScoringSystem = ScoringSystem;
