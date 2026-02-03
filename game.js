// === ИГРОВЫЕ ДАННЫЕ ===
let player = {
    sila: 10,
    lovk: 10,
    vinos: 10,
    avtoritet: 0,
    energy: 100,
    maxEnergy: 100,
    hunger: 100,
    maxHunger: 100,
    money: 0,
    maska: 'Новичок',
    inventory: [],
    day: 1
};

let currentLocation = 'block';
let inFight = false;
let opponent = null;

// === ЛОКАЦИИ И ДЕЙСТВИЯ ===
const locations = {
    block: {
        name: 'Блок',
        actions: [
            { id: 'sleep', name: 'Поспать', icon: '😴', cost: 0, effect: 'sleep' },
            { id: 'rest', name: 'Отдохнуть', icon: '🛋️', cost: 0, effect: 'rest' },
            { id: 'toilet', name: 'Сходить в туалет', icon: '🚽', cost: 0, effect: 'toilet' }
        ]
    },
    workout: {
        name: 'Спортплощадка',
        actions: [
            { id: 'gym', name: 'Качалка (+сила)', icon: '🏋️', cost: 20, effect: 'train_sila' },
            { id: 'run', name: 'Бег (+ловкость)', icon: '🏃', cost: 15, effect: 'train_lovk' },
            { id: 'pullup', name: 'Подтягивания (+выносливость)', icon: '🤸', cost: 15, effect: 'train_vinos' }
        ]
    },
    kitchen: {
        name: 'Столовая',
        actions: [
            { id: 'eat_free', name: 'Поесть (бесплатно)', icon: '🍞', cost: 0, effect: 'eat_free' },
            { id: 'eat_good', name: 'Нормально поесть (-20₽)', icon: '🍖', cost: 0, effect: 'eat_good' },
            { id: 'work_kitchen', name: 'Работать поваром', icon: '👨‍🍳', cost: 30, effect: 'work_kitchen' }
        ]
    },
    shop: {
        name: 'Ларек',
        actions: [
            { id: 'buy_food', name: 'Купить еду (-10₽)', icon: '🥫', cost: 0, effect: 'buy_food' },
            { id: 'buy_cigarettes', name: 'Купить сигареты (-50₽)', icon: '🚬', cost: 0, effect: 'buy_cigs' },
            { id: 'buy_knife', name: 'Купить заточку (-200₽)', icon: '🔪', cost: 0, effect: 'buy_knife' }
        ]
    },
    fight: {
        name: 'Место для "разговоров"',
        actions: [
            { id: 'find_opponent', name: 'Найти соперника', icon: '👀', cost: 10, effect: 'find_opponent' },
            { id: 'intimidate', name: 'Запугать (+авторитет)', icon: '😠', cost: 5, effect: 'intimidate' }
        ]
    },
    work: {
        name: 'Производство',
        actions: [
            { id: 'work_easy', name: 'Легкая работа', icon: '📦', cost: 20, effect: 'work_easy' },
            { id: 'work_hard', name: 'Тяжелая работа', icon: '🔧', cost: 40, effect: 'work_hard' },
            { id: 'work_shady', name: 'Сомнительная работа', icon: '💼', cost: 30, effect: 'work_shady' }
        ]
    }
};

// === ИНИЦИАЛИЗАЦИЯ ===
function init() {
    updateUI();
    renderActions();
    setInterval(regeneration, 5000); // Регенерация каждые 5 сек
}

// === ОБНОВЛЕНИЕ ИНТЕРФЕЙСА ===
function updateUI() {
    document.getElementById('sila').textContent = player.sila;
    document.getElementById('lovk').textContent = player.lovk;
    document.getElementById('vinos').textContent = player.vinos;
    document.getElementById('avtoritet').textContent = player.avtoritet;
    document.getElementById('maska').textContent = player.maska;
    document.getElementById('money').textContent = player.money + ' ₽';
    
    document.getElementById('energy').textContent = `${player.energy}/${player.maxEnergy}`;
    document.getElementById('energy-bar').style.width = (player.energy / player.maxEnergy * 100) + '%';
    
    document.getElementById('hunger').textContent = `${player.hunger}/${player.maxHunger}`;
    document.getElementById('hunger-bar').style.width = (player.hunger / player.maxHunger * 100) + '%';
    
    updateMaska();
}

function updateMaska() {
    if (player.avtoritet >= 1000) player.maska = 'Блатной';
    else if (player.avtoritet >= 500) player.maska = 'Мужик';
    else if (player.avtoritet >= 100) player.maska = 'Пацан';
    else if (player.avtoritet >= 50) player.maska = 'Знающий';
    else player.maska = 'Новичок';
}

// === ПЕРЕХОД МЕЖДУ ЛОКАЦИЯМИ ===
function goTo(loc) {
    currentLocation = loc;
    document.getElementById('current-loc').textContent = 'Вы в: ' + locations[loc].name;
    renderActions();
    log(`Вы перешли в: ${locations[loc].name}`);
}

function renderActions() {
    const grid = document.getElementById('actions-grid');
    grid.innerHTML = '';
    
    locations[currentLocation].actions.forEach(action => {
        const btn = document.createElement('button');
        btn.className = 'action-btn';
        btn.innerHTML = `
            <span class="action-icon">${action.icon}</span>
            <span>${action.name}</span>
        `;
        btn.onclick = () => doAction(action);
        btn.disabled = action.cost > player.energy;
        grid.appendChild(btn);
    });
}

// === ВЫПОЛНЕНИЕ ДЕЙСТВИЙ ===
function doAction(action) {
    if (action.cost > player.energy) {
        log('Недостаточно энергии!');
        return;
    }
    
    player.energy -= action.cost;
    
    switch(action.effect) {
        case 'sleep':
            player.energy = player.maxEnergy;
            player.hunger -= 20;
            log('Вы выспались. Энергия восстановлена!');
            break;
            
        case 'rest':
            player.energy = Math.min(player.maxEnergy, player.energy + 30);
            log('Вы отдохнули. +30 энергии');
            break;
            
        case 'toilet':
            log('Вы сходили в туалет. Удобство +100');
            break;
            
        case 'train_sila':
            player.sila += 1;
            player.avtoritet += 1;
            log('Вы покачались! +1 сила, +1 авторитет');
            break;
            
        case 'train_lovk':
            player.lovk += 1;
            player.avtoritet += 1;
            log('Вы побегали! +1 ловкость, +1 авторитет');
            break;
            
        case 'train_vinos':
            player.vinos += 1;
            player.avtoritet += 1;
            log('Вы подтянулись! +1 выносливость, +1 авторитет');
            break;
            
        case 'eat_free':
            player.hunger = Math.min(player.maxHunger, player.hunger + 30);
            log('Вы поели в столовой. +30 сытости');
            break;
            
        case 'eat_good':
            if (player.money >= 20) {
                player.money -= 20;
                player.hunger = Math.min(player.maxHunger, player.hunger + 60);
                log('Вы нормально поели. +60 сытости');
            } else {
                log('Недостаточно денег!');
            }
            break;
            
        case 'work_kitchen':
            player.money += 30;
            player.hunger -= 10;
            log('Вы поработали поваром. +30₽, -10 сытости');
            break;
            
        case 'buy_food':
            if (player.money >= 10) {
                player.money -= 10;
                player.hunger = Math.min(player.maxHunger, player.hunger + 40);
                log('Купили еду. +40 сытости');
            } else {
                log('Недостаточно денег!');
            }
            break;
            
        case 'buy_cigs':
            if (player.money >= 50) {
                player.money -= 50;
                player.inventory.push('Сигареты');
                log('Купили сигареты. Можно обменять на авторитет');
            } else {
                log('Недостаточно денег!');
            }
            break;
            
        case 'buy_knife':
            if (player.money >= 200) {
                player.money -= 200;
                player.inventory.push('Заточка');
                log('Купили заточку! +50 к силе в драке');
            } else {
                log('Недостаточно денег!');
            }
            break;
            
        case 'find_opponent':
            startFight();
            break;
            
        case 'intimidate':
            player.avtoritet += 5;
            log('Вы кого-то запугали. +5 авторитета');
            break;
            
        case 'work_easy':
            player.money += 20;
            log('Легкая работа выполнена. +20₽');
            break;
            
        case 'work_hard':
            player.money += 50;
            player.energy -= 10;
            log('Тяжелая работа выполнена. +50₽, -10 энергии');
            break;
            
        case 'work_shady':
            const luck = Math.random();
            if (luck > 0.3) {
                player.money += 80;
                log('Удачная сделка! +80₽');
            } else {
                player.avtoritet -= 10;
                log('Вас кинули! -10 авторитета');
            }
            break;
    }
    
    // Проверка голода
    if (player.hunger <= 0) {
        player.energy -= 10;
        log('Вы голодаете! -10 энергии');
    }
    
    updateUI();
    renderActions();
}

// === СИСТЕМА ДРАК ===
function startFight() {
    const names = ['Шестерка', 'Бычок', 'Малой', 'Старичок', 'Чужой'];
    const name = names[Math.floor(Math.random() * names.length)];
    
    opponent = {
        name: name,
        hp: 50 + Math.floor(Math.random() * 50),
        maxHp: 50 + Math.floor(Math.random() * 50),
        sila: Math.floor(Math.random() * 20) + 5,
        avtoritet: Math.floor(Math.random() * 30) + 10
    };
    
    inFight = true;
    document.getElementById('fight-modal').classList.add('active');
    updateFightUI();
}

function updateFightUI() {
    const info = document.getElementById('opponent-info');
    info.innerHTML = `
        <h3>${opponent.name}</h3>
        <p>Здоровье: ${opponent.hp}/${opponent.maxHp}</p>
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${opponent.hp/opponent.maxHp*100}%"></div>
        </div>
        <p>Сила: ${opponent.sila}</p>
    `;
}

function fightAction(type) {
    const logDiv = document.getElementById('fight-log');
    
    if (type === 'attack') {
        // Игрок бьет
        const damage = Math.floor(player.sila * (0.8 + Math.random() * 0.4));
        opponent.hp -= damage;
        logDiv.innerHTML += `<p>Вы ударили на ${damage} урона!</p>`;
        
        if (opponent.hp <= 0) {
            winFight();
            return;
        }
        
        // Ответный удар
        setTimeout(() => {
            const enemyDamage = Math.floor(opponent.sila * (0.5 + Math.random() * 0.5));
            player.energy -= enemyDamage;
            logDiv.innerHTML += `<p>${opponent.name} ударил на ${enemyDamage}!</p>`;
            logDiv.scrollTop = logDiv.scrollHeight;
            
            if (player.energy <= 0) {
                loseFight();
            }
            updateUI();
        }, 500);
        
    } else if (type === 'defend') {
        const heal = 10;
        player.energy = Math.min(player.maxEnergy, player.energy + heal);
        logDiv.innerHTML += `<p>Вы защищаетесь и восстанавливаете ${heal} энергии</p>`;
        
        setTimeout(() => {
            const enemyDamage = Math.floor(opponent.sila * 0.3);
            player.energy -= enemyDamage;
            logDiv.innerHTML += `<p>${opponent.name} ударил слабо на ${enemyDamage}</p>`;
            logDiv.scrollTop = logDiv.scrollHeight;
            updateUI();
        }, 500);
    }
    
    updateFightUI();
}

function winFight() {
    const reward = opponent.avtoritet;
    player.avtoritet += reward;
    player.money += Math.floor(Math.random() * 50);
    
    document.getElementById('fight-log').innerHTML += 
        `<p style="color: #4ecca3; font-weight: bold;">Победа! +${reward} авторитета</p>`;
    
    setTimeout(() => {
        closeModal();
        log(`Вы победили ${opponent.name}! +${reward} авторитета`);
        inFight = false;
    }, 1500);
}

function loseFight() {
    player.avtoritet = Math.max(0, player.avtoritet - 20);
    document.getElementById('fight-log').innerHTML += 
        `<p style="color: #e94560; font-weight: bold;">Поражение! -20 авторитета</p>`;
    
    setTimeout(() => {
        closeModal();
        log('Вас побили... -20 авторитета');
        inFight = false;
        player.energy = 20;
    }, 1500);
}

function closeModal() {
    document.getElementById('fight-modal').classList.remove('active');
    document.getElementById('fight-log').innerHTML = '';
    inFight = false;
}

// === ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ===
function log(message) {
    const logPanel = document.getElementById('log-panel');
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    logPanel.insertBefore(entry, logPanel.firstChild);
    
    // Ограничить количество записей
    while (logPanel.children.length > 20) {
        logPanel.removeChild(logPanel.lastChild);
    }
}

function regeneration() {
    if (!inFight && currentLocation === 'block') {
        player.energy = Math.min(player.maxEnergy, player.energy + 5);
        player.hunger = Math.max(0, player.hunger - 2);
        updateUI();
    }
}

// Запуск игры
init();