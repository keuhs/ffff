// 유틸리티 함수들
class Utils {
    // 랜덤 숫자 생성 (min ~ max)
    static random(min, max) {
        return Math.random() * (max - min) + min;
    }

    // 랜덤 정수 생성 (min ~ max)
    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // 두 점 사이의 거리 계산
    static distance(x1, y1, x2, y2) {
        return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    }

    // 각도 계산 (라디안)
    static angle(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    }

    // 각도에 따른 방향 벡터 계산
    static getDirectionVector(angle) {
        return {
            x: Math.cos(angle),
            y: Math.sin(angle)
        };
    }

    // 값이 범위 내에 있는지 확인
    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    // 선형 보간 (Lerp)
    static lerp(start, end, factor) {
        return start + (end - start) * factor;
    }

    // 부드러운 이동 (Easing)
    static easeInOut(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }

    // 파도 효과를 위한 사인 함수
    static wave(x, amplitude, frequency, time) {
        return Math.sin(x * frequency + time) * amplitude;
    }

    // 색상 생성 (바다 색상)
    static getOceanColor(depth) {
        const shallow = { r: 135, g: 206, b: 235 }; // 하늘색
        const deep = { r: 70, g: 130, b: 180 };     // 스틸블루

        const factor = Math.min(depth / 300, 1);
        return {
            r: Math.floor(Utils.lerp(shallow.r, deep.r, factor)),
            g: Math.floor(Utils.lerp(shallow.g, deep.g, factor)),
            b: Math.floor(Utils.lerp(shallow.b, deep.b, factor))
        };
    }

    // 물고기 색상 생성
    static getFishColor() {
        const colors = [
            '#FF6B6B', // 빨강
            '#4ECDC4', // 청록
            '#45B7D1', // 파랑
            '#96CEB4', // 초록
            '#FFEAA7', // 노랑
            '#DDA0DD', // 보라
            '#FFB347', // 주황
            '#87CEEB'  // 하늘색
        ];
        return colors[Utils.randomInt(0, colors.length - 1)];
    }

    // 파티클 효과 생성
    static createParticle(x, y, color) {
        return {
            x: x,
            y: y,
            vx: Utils.random(-2, 2),
            vy: Utils.random(-3, -1),
            life: 1.0,
            decay: Utils.random(0.02, 0.05),
            color: color,
            size: Utils.random(2, 5)
        };
    }

    // 파티클 업데이트
    static updateParticle(particle) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.1; // 중력
        particle.life -= particle.decay;
        return particle.life > 0;
    }

    // 파티클 그리기
    static drawParticle(ctx, particle) {
        ctx.save();
        ctx.globalAlpha = particle.life;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // 텍스트 그림자 효과
    static drawTextWithShadow(ctx, text, x, y, fontSize, color, shadowColor) {
        ctx.save();
        ctx.font = `${fontSize}px Arial`;
        ctx.fillStyle = shadowColor || 'rgba(0, 0, 0, 0.5)';
        ctx.fillText(text, x + 2, y + 2);
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
        ctx.restore();
    }

    // 둥근 사각형 그리기
    static drawRoundedRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    // 그라데이션 원 그리기
    static drawGradientCircle(ctx, x, y, radius, startColor, endColor) {
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, startColor);
        gradient.addColorStop(1, endColor);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    // 충돌 감지 (원형)
    static circleCollision(x1, y1, r1, x2, y2, r2) {
        const distance = Utils.distance(x1, y1, x2, y2);
        return distance < r1 + r2;
    }

    // 충돌 감지 (사각형)
    static rectCollision(x1, y1, w1, h1, x2, y2, w2, h2) {
        return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
    }

    // 화면 밖으로 나갔는지 확인
    static isOffScreen(x, y, width, height, canvasWidth, canvasHeight) {
        return x < -width || x > canvasWidth || y < -height || y > canvasHeight;
    }

    // 화면 경계 내로 제한
    static clampToScreen(x, y, width, height, canvasWidth, canvasHeight) {
        return {
            x: Utils.clamp(x, 0, canvasWidth - width),
            y: Utils.clamp(y, 0, canvasHeight - height)
        };
    }
}

// 전역으로 사용할 수 있도록 window 객체에 추가
window.Utils = Utils;
