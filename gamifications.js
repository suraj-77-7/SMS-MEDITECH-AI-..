const badges = [
    { id: 'first-dose', name: 'First Steps', icon: '🎯', condition: (stats) => stats.totalTaken >= 1 },
    { id: 'week-warrior', name: 'Week Warrior', icon: '📅', condition: (stats) => stats.streak >= 7 },
    { id: 'perfect-10', name: 'Perfect 10', icon: '💯', condition: (stats) => stats.totalTaken >= 10 && stats.totalMissed === 0 },
    { id: 'consistency-king', name: 'Consistency King', icon: '👑', condition: (stats) => stats.adherenceRate >= 95 },
    { id: 'note-taker', name: 'Diligent Tracker', icon: '📝', condition: (stats) => stats.totalNotes >= 5 },
    { id: 'month-master', name: 'Month Master', icon: '🏆', condition: (stats) => stats.streak >= 30 }
];

function calculateStats() {
    const totalTaken = Object.values(adherenceLogs).reduce((sum, log) => sum + log.taken, 0);
    const totalMissed = Object.values(adherenceLogs).reduce((sum, log) => sum + log.missed, 0);
    const totalNotes = Object.values(adherenceLogs).reduce((sum, log) => sum + (log.notes ? log.notes.length : 0), 0);
    const totalDoses = totalTaken + totalMissed;
    const adherenceRate = totalDoses > 0 ? (totalTaken / totalDoses * 100) : 0;
    const streak = parseInt(localStorage.getItem('streak') || '0');
    
    return { totalTaken, totalMissed, totalNotes, totalDoses, adherenceRate, streak };
}

function updateStreakCounter() {
    const lastDate = localStorage.getItem('lastDoseDate');
    const today = new Date().toDateString();
    let streak = parseInt(localStorage.getItem('streak') || '0');
    
    if (lastDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastDate === yesterday.toDateString()) {
            streak++;
        } else if (lastDate) {
            streak = 1;
        } else {
            streak = 1;
        }
        
        localStorage.setItem('streak', streak);
        localStorage.setItem('lastDoseDate', today);
    }
    
    document.getElementById('streak-count').textContent = streak;
}

function checkAndUnlockBadges() {
    const stats = calculateStats();
    const unlockedBadges = JSON.parse(localStorage.getItem('unlockedBadges') || '[]');
    
    badges.forEach(badge => {
        if (badge.condition(stats) && !unlockedBadges.includes(badge.id)) {
            unlockedBadges.push(badge.id);
            showBadgeUnlockAnimation(badge);
        }
    });
    
    localStorage.setItem('unlockedBadges', JSON.stringify(unlockedBadges));
    renderBadges(unlockedBadges);
    document.getElementById('badge-count').textContent = unlockedBadges.length;
}

function renderBadges(unlockedBadges) {
    const container = document.getElementById('badges-container');
    container.innerHTML = badges.map(badge => `
        <div class="badge-item ${unlockedBadges.includes(badge.id) ? 'unlocked' : 'locked'}">
            <div class="badge-icon">${badge.icon}</div>
            <strong>${badge.name}</strong>
            ${unlockedBadges.includes(badge.id) ? '<div style="color: #667eea; font-size: 0.9rem; margin-top: 5px;">✓ Unlocked</div>' : '<div style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 5px;">🔒 Locked</div>'}
        </div>
    `).join('');
}

function showBadgeUnlockAnimation(badge) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        animation: fadeIn 0.3s ease-out;
    `;
    
    modal.innerHTML = `
        <div style="background: white; padding: 40px; border-radius: 20px; text-align: center; max-width: 400px; animation: scaleIn 0.3s ease-out;">
            <div style="font-size: 5rem; margin-bottom: 20px; animation: bounce 0.5s ease-out;">${badge.icon}</div>
            <h2 style="color: #667eea; margin-bottom: 10px;">Badge Unlocked!</h2>
            <h3 style="color: #2d3748; margin-bottom: 20px;">${badge.name}</h3>
            <button onclick="this.parentElement.parentElement.remove()" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 12px 30px; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 1rem;">
                Awesome!
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    setTimeout(() => {
        modal.remove();
    }, 5000);
}

function updateDashboardStats() {
    const stats = calculateStats();
    document.getElementById('total-taken').textContent = stats.totalTaken;
    document.getElementById('adherence-rate').textContent = stats.adherenceRate.toFixed(1) + '%';
}

const badgeStyles = document.createElement('style');
badgeStyles.textContent = `
    @keyframes scaleIn {
        from {
            transform: scale(0.5);
            opacity: 0;
        }
        to {
            transform: scale(1);
            opacity: 1;
        }
    }
`;
document.head.appendChild(badgeStyles);
function updateDailyChallenge() {
    const taken = Object.values(adherenceLogs).reduce((sum, log) => sum + log.taken, 0);
    const total = meds.length || 3;
    const progress = Math.min((taken / total) * 100, 100);
    
    document.getElementById('challenge-progress').style.width = progress + '%';
    document.getElementById('challenge-status').textContent = `${Math.min(taken, total)}/${total} completed`;
    
    if (progress >= 100) {
        document.getElementById('claim-btn').disabled = false;
    }
}

function claimReward() {
    const rewards = ['50 Points', '🏆 Gold Star', '💎 Health Crystal', '⭐ Bonus Badge'];
    const reward = rewards[Math.floor(Math.random() * rewards.length)];
    
    alert(`🎉 Congratulations! You've earned: ${reward}`);
    document.getElementById('claim-btn').disabled = true;
}
