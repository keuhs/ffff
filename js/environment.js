// 환경 시스템 클래스 (시간대, 날씨, 계절)
class EnvironmentSystem {
    constructor() {
        // 시간 시스템
        this.gameTime = 0; // 게임 시작부터의 시간 (밀리초)
        this.dayLength = 120000; // 하루 길이 (2분)
        this.currentTimeOfDay = 'morning'; // morning, noon, evening, night

        // 날씨 시스템
        this.weather = 'clear'; // clear, cloudy, rain, storm
        this.weatherTimer = 0;
        this.weatherChangeInterval = 30000; // 30초마다 날씨 변화 가능

        // 계절 시스템
        this.season = 'spring'; // spring, summer, autumn, winter
        this.seasonDay = 1; // 계절 내 일수
        this.seasonLength = 20; // 계절 길이 (게임 일수)

        // 환경 효과
        this.ambientLight = 1.0;
        this.waveIntensity = 1.0;
        this.fishSpawnRate = 1.0;

        // 이벤트 시스템
        this.specialEvents = [];
        this.eventTimer = 0;

        // 환경 변화 이벤트
        this.environmentEvents = [];
    }

    // 환경 업데이트
    update(deltaTime) {
        this.gameTime += deltaTime;

        // 시간대 업데이트
        this.updateTimeOfDay();

        // 날씨 업데이트
        this.updateWeather(deltaTime);

        // 계절 업데이트
        this.updateSeason();

        // 특별 이벤트 업데이트
        this.updateSpecialEvents(deltaTime);

        // 환경 효과 계산
        this.calculateEnvironmentEffects();
    }

    // 시간대 업데이트
    updateTimeOfDay() {
        const dayProgress = (this.gameTime % this.dayLength) / this.dayLength;

        if (dayProgress < 0.25) {
            this.currentTimeOfDay = 'morning';
        } else if (dayProgress < 0.5) {
            this.currentTimeOfDay = 'noon';
        } else if (dayProgress < 0.75) {
            this.currentTimeOfDay = 'evening';
        } else {
            this.currentTimeOfDay = 'night';
        }
    }

    // 날씨 업데이트
    updateWeather(deltaTime) {
        this.weatherTimer += deltaTime;

        if (this.weatherTimer >= this.weatherChangeInterval) {
            this.weatherTimer = 0;

            // 날씨 변화 확률
            if (Math.random() < 0.3) { // 30% 확률로 날씨 변화
                this.changeWeather();
            }
        }
    }

    // 날씨 변화
    changeWeather() {
        const weatherTypes = ['clear', 'cloudy', 'rain', 'storm'];
        const currentIndex = weatherTypes.indexOf(this.weather);

        // 인접한 날씨로만 변화 (극단적 변화 방지)
        let newIndex;
        if (Math.random() < 0.7) {
            // 인접한 날씨로 변화
            if (currentIndex === 0) {
                newIndex = 1; // clear -> cloudy
            } else if (currentIndex === weatherTypes.length - 1) {
                newIndex = currentIndex - 1; // storm -> rain
            } else {
                newIndex = Math.random() < 0.5 ? currentIndex - 1 : currentIndex + 1;
            }
        } else {
            // 랜덤 변화
            newIndex = Math.floor(Math.random() * weatherTypes.length);
        }

        this.weather = weatherTypes[newIndex];
        this.triggerWeatherChange();
    }

    // 계절 업데이트
    updateSeason() {
        const totalDays = Math.floor(this.gameTime / this.dayLength);
        const seasonProgress = Math.floor(totalDays / this.seasonLength);

        const seasons = ['spring', 'summer', 'autumn', 'winter'];
        this.season = seasons[seasonProgress % 4];
        this.seasonDay = (totalDays % this.seasonLength) + 1;
    }

    // 특별 이벤트 업데이트
    updateSpecialEvents(deltaTime) {
        this.eventTimer += deltaTime;

        // 특별 이벤트 생성
        if (this.eventTimer > 60000) { // 1분마다
            this.eventTimer = 0;
            this.checkSpecialEvent();
        }

        // 진행 중인 이벤트 업데이트
        this.specialEvents = this.specialEvents.filter(event => {
            event.duration -= deltaTime;
            return event.duration > 0;
        });
    }

    // 특별 이벤트 확인
    checkSpecialEvent() {
        const eventChance = 0.1; // 10% 확률

        if (Math.random() < eventChance) {
            this.createSpecialEvent();
        }
    }

    // 특별 이벤트 생성
    createSpecialEvent() {
        const events = [
            {
                name: '보름달',
                description: '보름달이 떠올라 희귀한 물고기가 나타납니다',
                duration: 30000, // 30초
                effects: {
                    fishSpawnRate: 2.0,
                    rareFishChance: 3.0
                }
            },
            {
                name: '해일',
                description: '강한 해일이 일어나 큰 물고기가 나타납니다',
                duration: 20000, // 20초
                effects: {
                    waveIntensity: 3.0,
                    fishSpawnRate: 1.5
                }
            },
            {
                name: '물고기 떼',
                description: '물고기 떼가 지나가며 많은 물고기가 나타납니다',
                duration: 25000, // 25초
                effects: {
                    fishSpawnRate: 2.5
                }
            },
            {
                name: '신비한 안개',
                description: '신비한 안개가 내려 전설의 물고기가 나타납니다',
                duration: 15000, // 15초
                effects: {
                    legendaryFishChance: 5.0,
                    ambientLight: 0.7
                }
            }
        ];

        const event = events[Math.floor(Math.random() * events.length)];
        this.specialEvents.push({ ...event });

        this.triggerEvent('special_event_started', event);
    }

    // 환경 효과 계산
    calculateEnvironmentEffects() {
        // 시간대별 효과
        switch (this.currentTimeOfDay) {
            case 'morning':
                this.ambientLight = 0.8;
                this.fishSpawnRate = 1.2;
                break;
            case 'noon':
                this.ambientLight = 1.0;
                this.fishSpawnRate = 1.0;
                break;
            case 'evening':
                this.ambientLight = 0.7;
                this.fishSpawnRate = 1.3;
                break;
            case 'night':
                this.ambientLight = 0.4;
                this.fishSpawnRate = 1.5;
                break;
        }

        // 날씨별 효과
        switch (this.weather) {
            case 'clear':
                this.waveIntensity = 1.0;
                break;
            case 'cloudy':
                this.waveIntensity = 1.2;
                this.ambientLight *= 0.9;
                break;
            case 'rain':
                this.waveIntensity = 1.5;
                this.ambientLight *= 0.7;
                this.fishSpawnRate *= 1.1;
                break;
            case 'storm':
                this.waveIntensity = 2.5;
                this.ambientLight *= 0.5;
                this.fishSpawnRate *= 1.3;
                break;
        }

        // 계절별 효과
        switch (this.season) {
            case 'spring':
                this.fishSpawnRate *= 1.1;
                break;
            case 'summer':
                this.fishSpawnRate *= 1.0;
                break;
            case 'autumn':
                this.fishSpawnRate *= 1.2;
                break;
            case 'winter':
                this.fishSpawnRate *= 0.8;
                break;
        }

        // 특별 이벤트 효과 적용
        this.specialEvents.forEach(event => {
            if (event.effects) {
                Object.entries(event.effects).forEach(([effect, value]) => {
                    switch (effect) {
                        case 'fishSpawnRate':
                            this.fishSpawnRate *= value;
                            break;
                        case 'waveIntensity':
                            this.waveIntensity *= value;
                            break;
                        case 'ambientLight':
                            this.ambientLight *= value;
                            break;
                    }
                });
            }
        });
    }

    // 날씨 변화 이벤트 발생
    triggerWeatherChange() {
        this.triggerEvent('weather_changed', {
            weather: this.weather,
            previousWeather: this.weather
        });
    }

    // 이벤트 리스너 추가
    addEventListener(event, callback) {
        if (!this.environmentEvents[event]) {
            this.environmentEvents[event] = [];
        }
        this.environmentEvents[event].push(callback);
    }

    // 이벤트 발생
    triggerEvent(event, data) {
        if (this.environmentEvents[event]) {
            this.environmentEvents[event].forEach(callback => {
                callback(data);
            });
        }
    }

    // 환경 정보 가져오기
    getEnvironmentInfo() {
        return {
            timeOfDay: this.currentTimeOfDay,
            weather: this.weather,
            season: this.season,
            seasonDay: this.seasonDay,
            ambientLight: this.ambientLight,
            waveIntensity: this.waveIntensity,
            fishSpawnRate: this.fishSpawnRate,
            specialEvents: this.specialEvents,
            gameTime: this.gameTime,
            dayProgress: (this.gameTime % this.dayLength) / this.dayLength
        };
    }

    // 시간대별 물고기 출현 확률 조정
    getFishSpawnModifier() {
        let modifier = 1.0;

        // 시간대별 수정
        switch (this.currentTimeOfDay) {
            case 'morning':
                modifier *= 1.1; // 아침에 물고기 활발
                break;
            case 'noon':
                modifier *= 1.0; // 정오에 평균
                break;
            case 'evening':
                modifier *= 1.2; // 저녁에 물고기 활발
                break;
            case 'night':
                modifier *= 1.3; // 밤에 물고기 가장 활발
                break;
        }

        // 날씨별 수정
        switch (this.weather) {
            case 'rain':
                modifier *= 1.2; // 비에 물고기 활발
                break;
            case 'storm':
                modifier *= 1.4; // 폭풍에 물고기 매우 활발
                break;
        }

        return modifier;
    }

    // 특정 물고기 등급 출현 확률 조정
    getRarityModifier() {
        let modifier = 1.0;

        // 특별 이벤트에 따른 수정
        this.specialEvents.forEach(event => {
            if (event.effects) {
                if (event.effects.rareFishChance) {
                    modifier *= event.effects.rareFishChance;
                }
                if (event.effects.legendaryFishChance) {
                    modifier *= event.effects.legendaryFishChance;
                }
            }
        });

        // 시간대별 수정
        if (this.currentTimeOfDay === 'night') {
            modifier *= 1.5; // 밤에 희귀 물고기 출현 확률 증가
        }

        return modifier;
    }

    // 환경 렌더링 정보 가져오기
    getRenderInfo() {
        return {
            ambientLight: this.ambientLight,
            waveIntensity: this.waveIntensity,
            timeOfDay: this.currentTimeOfDay,
            weather: this.weather,
            season: this.season
        };
    }

    // 환경 리셋
    reset() {
        this.gameTime = 0;
        this.currentTimeOfDay = 'morning';
        this.weather = 'clear';
        this.weatherTimer = 0;
        this.season = 'spring';
        this.seasonDay = 1;
        this.specialEvents = [];
        this.eventTimer = 0;
    }
}

// 전역으로 사용할 수 있도록 window 객체에 추가
window.EnvironmentSystem = EnvironmentSystem;
