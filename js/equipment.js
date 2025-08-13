// 장비 시스템 클래스
class EquipmentSystem {
    constructor() {
        this.equipment = {
            rod: {
                name: '기본 낚시대',
                level: 1,
                castDistance: 300,
                castSpeed: 1.0,
                hookChance: 0.8,
                durability: 100,
                maxDurability: 100,
                cost: 0,
                upgradeCost: 100
            },
            bait: {
                name: '기본 미끼',
                level: 1,
                fishAttraction: 1.0,
                rareFishChance: 0.05,
                duration: 60,
                cost: 0,
                upgradeCost: 50
            },
            net: {
                name: '기본 그물',
                level: 1,
                catchRadius: 50,
                catchEfficiency: 0.7,
                durability: 100,
                maxDurability: 100,
                cost: 0,
                upgradeCost: 150
            }
        };

        this.inventory = {
            rods: ['기본 낚시대'],
            baits: ['기본 미끼'],
            nets: ['기본 그물'],
            specialItems: []
        };

        this.equipped = {
            rod: '기본 낚시대',
            bait: '기본 미끼',
            net: null
        };
    }

    // 장비 업그레이드
    upgradeEquipment(type, level) {
        const equipment = this.equipment[type];
        if (!equipment) return false;

        const cost = equipment.upgradeCost * Math.pow(1.5, level - 1);
        if (this.canAfford(cost)) {
            equipment.level = level;
            this.applyUpgradeStats(type, level);
            equipment.upgradeCost = Math.floor(equipment.upgradeCost * 1.5);
            return true;
        }
        return false;
    }

    // 업그레이드 스탯 적용
    applyUpgradeStats(type, level) {
        const equipment = this.equipment[type];

        switch(type) {
            case 'rod':
                equipment.castDistance = 300 + (level - 1) * 50;
                equipment.castSpeed = 1.0 + (level - 1) * 0.1;
                equipment.hookChance = Math.min(0.95, 0.8 + (level - 1) * 0.03);
                break;
            case 'bait':
                equipment.fishAttraction = 1.0 + (level - 1) * 0.2;
                equipment.rareFishChance = Math.min(0.3, 0.05 + (level - 1) * 0.05);
                equipment.duration = 60 + (level - 1) * 10;
                break;
            case 'net':
                equipment.catchRadius = 50 + (level - 1) * 10;
                equipment.catchEfficiency = Math.min(0.95, 0.7 + (level - 1) * 0.05);
                break;
        }
    }

    // 장비 장착
    equipItem(type, itemName) {
        if (this.inventory[type + 's'].includes(itemName)) {
            this.equipped[type] = itemName;
            return true;
        }
        return false;
    }

    // 장비 효과 적용
    getEquipmentBonus(type) {
        const equippedName = this.equipped[type];
        if (!equippedName) return null;

        const equipment = this.equipment[type];
        if (equipment.name === equippedName) {
            return {
                level: equipment.level,
                stats: this.getEquipmentStats(type)
            };
        }
        return null;
    }

    // 장비 스탯 가져오기
    getEquipmentStats(type) {
        const equipment = this.equipment[type];
        if (!equipment) return null;

        switch(type) {
            case 'rod':
                return {
                    castDistance: equipment.castDistance,
                    castSpeed: equipment.castSpeed,
                    hookChance: equipment.hookChance
                };
            case 'bait':
                return {
                    fishAttraction: equipment.fishAttraction,
                    rareFishChance: equipment.rareFishChance,
                    duration: equipment.duration
                };
            case 'net':
                return {
                    catchRadius: equipment.catchRadius,
                    catchEfficiency: equipment.catchEfficiency
                };
            default:
                return null;
        }
    }

    // 장비 내구도 감소
    reduceDurability(type, amount) {
        const equipment = this.equipment[type];
        if (equipment && equipment.durability) {
            equipment.durability = Math.max(0, equipment.durability - amount);
            return equipment.durability > 0;
        }
        return true;
    }

    // 장비 수리
    repairEquipment(type) {
        const equipment = this.equipment[type];
        if (equipment && equipment.durability < equipment.maxDurability) {
            const repairCost = Math.floor((equipment.maxDurability - equipment.durability) * 0.5);
            if (this.canAfford(repairCost)) {
                equipment.durability = equipment.maxDurability;
                return true;
            }
        }
        return false;
    }

    // 특수 아이템 사용
    useSpecialItem(itemName) {
        const itemIndex = this.inventory.specialItems.indexOf(itemName);
        if (itemIndex > -1) {
            this.inventory.specialItems.splice(itemIndex, 1);
            return this.applySpecialItemEffect(itemName);
        }
        return false;
    }

    // 특수 아이템 효과 적용
    applySpecialItemEffect(itemName) {
        switch(itemName) {
            case '황금 미끼':
                return { type: 'bait_boost', duration: 30, multiplier: 2.0 };
            case '신속의 물약':
                return { type: 'speed_boost', duration: 20, multiplier: 1.5 };
            case '행운의 부적':
                return { type: 'luck_boost', duration: 60, multiplier: 1.3 };
            default:
                return null;
        }
    }

    // 구매 가능 여부 확인
    canAfford(cost) {
        // 게임의 골드 시스템과 연동 필요
        return true; // 임시로 true 반환
    }

    // 장비 정보 가져오기
    getEquipmentInfo(type) {
        return this.equipment[type];
    }

    // 인벤토리 정보 가져오기
    getInventoryInfo() {
        return this.inventory;
    }

    // 장착된 장비 정보 가져오기
    getEquippedInfo() {
        return this.equipped;
    }
}

// 전역으로 사용할 수 있도록 window 객체에 추가
window.EquipmentSystem = EquipmentSystem;
