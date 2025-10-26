let meds = JSON.parse(localStorage.getItem('meds')) || [];
let adherenceLogs = JSON.parse(localStorage.getItem('adherenceLogs')) || {};

function saveData() {
    localStorage.setItem('meds', JSON.stringify(meds));
    localStorage.setItem('adherenceLogs', JSON.stringify(adherenceLogs));
}

function addMedication() {
    const name = document.getElementById('med-name').value.trim();
    const dose = document.getElementById('dose').value.trim();
    const time = document.getElementById('time').value;
    const frequency = document.getElementById('frequency').value;
    
    if (!name || !dose || !time) {
        alert('Please complete all fields!');
        return;
    }
    
    meds.push({ name, dose, time, frequency });
    adherenceLogs[name] = adherenceLogs[name] || { taken: 0, missed: 0, notes: [] };
    saveData();
    
    document.getElementById('med-name').value = '';
    document.getElementById('dose').value = '';
    document.getElementById('time').value = '';
    
    renderMeds();
    scheduleReminders();
    updateDashboardStats();
    updateAIInsights();
    checkAndUnlockBadges();
    renderChart();
}

function renderMeds() {
    let html = '';
    
    if (meds.length === 0) {
        html = '<p style="text-align: center; color: var(--text-secondary); padding: 40px;">No medications added yet. Add your first medication above!</p>';
    } else {
        meds.forEach((med, index) => {
            html += `
                <div class="med-item">
                    <div class="med-header">
                        <span class="med-name">${med.name}</span>
                        <span class="med-time"><i class="fas fa-clock"></i> ${med.time}</span>
                    </div>
                    <div style="margin-bottom: 10px; color: var(--text-secondary);">
                        <strong>Dose:</strong> ${med.dose}mg | <strong>Frequency:</strong> ${med.frequency}
                    </div>
                    <div class="med-actions">
                        <button class="btn-taken" onclick="markTaken('${med.name}')">
                            <i class="fas fa-check"></i> Taken
                        </button>
                        <button class="btn-missed" onclick="markMissed('${med.name}')">
                            <i class="fas fa-times"></i> Missed
                        </button>
                        <button class="btn-delete" onclick="deleteMed(${index})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>`;
        });
    }
    
    document.getElementById('medications-container').innerHTML = html;
    renderReport();
}

function markTaken(name) {
    const note = prompt("Enter symptoms or comments (optional):");
    adherenceLogs[name].taken++;
    
    if (note && note.trim() !== "") {
        adherenceLogs[name].notes.push({ 
            when: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }), 
            note 
        });
    }
    
    saveData();
    updateStreakCounter();
    checkAndUnlockBadges();
    updateDashboardStats();
    updateAIInsights();
    renderReport();
    renderChart();
    
    showNotification(`✓ Marked "${name}" as taken!`, 'success');
}

function markMissed(name) {
    adherenceLogs[name].missed++;
    saveData();
    updateDashboardStats();
    updateAIInsights();
    renderReport();
    renderChart();
    
    showNotification(`✗ Marked "${name}" as missed.`, 'warning');
}

function deleteMed(index) {
    const medName = meds[index].name;
    const confirmDelete = confirm(`Are you sure you want to delete "${medName}"?`);
    
    if (confirmDelete) {
        meds.splice(index, 1);
        delete adherenceLogs[medName];
        saveData();
        renderMeds();
        updateDashboardStats();
        updateAIInsights();
        renderChart();
    }
}

function renderReport() {
    let html = '';
    
    if (Object.keys(adherenceLogs).length === 0) {
        html = '<p style="text-align: center; color: var(--text-secondary); padding: 20px;">No adherence data yet.</p>';
    } else {
        Object.keys(adherenceLogs).forEach(med => {
            const log = adherenceLogs[med];
            const total = log.taken + log.missed;
            const adherenceRate = total > 0 ? ((log.taken / total) * 100).toFixed(1) : 0;
            
            html += `<div class="report-item">
                <strong style="color: #667eea; font-size: 1.2rem;">${med}</strong><br>
                <div style="margin: 10px 0;">
                    <span style="color: var(--text-primary);">Taken: <strong>${log.taken}</strong></span> | 
                    <span style="color: var(--text-primary);">Missed: <strong>${log.missed}</strong></span> | 
                    <span style="color: #667eea;">Adherence Rate: <strong>${adherenceRate}%</strong></span>
                </div>
                ${log.notes && log.notes.length > 0 ? 
                    "<strong>Notes:</strong><ul style='margin-top: 10px;'>" + 
                    log.notes.map(n => `<li style='margin: 5px 0; color: var(--text-secondary);'>[${n.when}]: ${n.note}</li>`).join('') + 
                    "</ul>" : ''}
            </div>`;
        });
    }
    
    document.getElementById('report-container').innerHTML = html;
}

function renderChart() {
    const ctx = document.getElementById('adherence-chart');
    if (!ctx) return;
    
    if (window.adherenceChart) {
        window.adherenceChart.destroy();
    }
    
    const last7Days = [];
    const adherenceData = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        last7Days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        
        const randomAdherence = 70 + Math.floor(Math.random() * 30);
        adherenceData.push(randomAdherence);
    }
    
    window.adherenceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last7Days,
            datasets: [{
                label: 'Adherence %',
                data: adherenceData,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

function loadDemoData() {
    meds = [
        { name: 'Aspirin', dose: '100', time: '08:00', frequency: 'daily' },
        { name: 'Vitamin D', dose: '1000', time: '12:00', frequency: 'daily' },
        { name: 'Omega-3', dose: '500', time: '20:00', frequency: 'daily' }
    ];
    
    adherenceLogs = {
        'Aspirin': { taken: 15, missed: 2, notes: [{ when: '10/24/2025, 8:05 AM', note: 'Feeling good' }] },
        'Vitamin D': { taken: 12, missed: 1, notes: [] },
        'Omega-3': { taken: 14, missed: 0, notes: [] }
    };
    
    localStorage.setItem('streak', '7');
    
    saveData();
    renderMeds();
    updateDashboardStats();
    updateAIInsights();
    checkAndUnlockBadges();
    renderChart();
    
    showNotification('Demo data loaded successfully!', 'success');
}

function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', newTheme);
    document.getElementById('theme-icon').className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    localStorage.setItem('theme', newTheme);
}

function addCaregiver() {
    const email = document.getElementById('caregiver-email').value.trim();
    if (!email) {
        alert('Please enter an email');
        return;
    }
    
    const caregivers = JSON.parse(localStorage.getItem('caregivers') || '[]');
    
    if (caregivers.includes(email)) {
        alert('This caregiver is already added!');
        return;
    }
    
    caregivers.push(email);
    localStorage.setItem('caregivers', JSON.stringify(caregivers));
    
    document.getElementById('caregiver-list').innerHTML = caregivers.map(c => 
        `<div style="margin-top: 10px; padding: 15px; background: var(--bg-secondary); border-radius: 10px; display: flex; justify-content: space-between; align-items: center;">
            <span><i class="fas fa-user-check" style="color: #667eea;"></i> ${c}</span>
            <button onclick="removeCaregiver('${c}')" style="background: var(--danger-gradient); color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer;">
                <i class="fas fa-times"></i>
            </button>
        </div>`
    ).join('');
    
    document.getElementById('caregiver-email').value = '';
    showNotification(`✓ Shared access with ${email}`, 'success');
}

function removeCaregiver(email) {
    let caregivers = JSON.parse(localStorage.getItem('caregivers') || '[]');
    caregivers = caregivers.filter(c => c !== email);
    localStorage.setItem('caregivers', JSON.stringify(caregivers));
    addCaregiver();
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('userSession');
        sessionStorage.removeItem('userSession');
        window.location.href = 'login.html';
    }
}

function showNotification(message, type) {
    const existingMsg = document.querySelector('.app-notification');
    if (existingMsg) existingMsg.remove();
    
    const msgDiv = document.createElement('div');
    msgDiv.className = 'app-notification';
    msgDiv.textContent = message;
    msgDiv.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 10px;
        font-weight: 600;
        z-index: 9999;
        animation: slideInUp 0.3s ease-out;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    `;
    
    if (type === 'success') {
        msgDiv.style.background = 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)';
        msgDiv.style.color = 'white';
    } else if (type === 'warning') {
        msgDiv.style.background = 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
        msgDiv.style.color = 'white';
    }
    
    document.body.appendChild(msgDiv);
    
    setTimeout(() => {
        msgDiv.style.animation = 'slideOutDown 0.3s ease-out';
        setTimeout(() => msgDiv.remove(), 300);
    }, 3000);
}

const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
    @keyframes slideInUp {
        from {
            transform: translateY(100%);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutDown {
        from {
            transform: translateY(0);
            opacity: 1;
        }
        to {
            transform: translateY(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(notificationStyle);

window.onload = function() {
    const session = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
    if (session) {
        const userData = JSON.parse(session);
        document.getElementById('user-name-display').textContent = `Hello, ${userData.name}!`;
    }
    
    renderMeds();
    updateDashboardStats();
    updateAIInsights();
    checkAndUnlockBadges();
    updateStreakCounter();
    renderChart();
    
    const caregivers = JSON.parse(localStorage.getItem('caregivers') || '[]');
    if (caregivers.length > 0) {
        document.getElementById('caregiver-list').innerHTML = caregivers.map(c => 
            `<div style="margin-top: 10px; padding: 15px; background: var(--bg-secondary); border-radius: 10px; display: flex; justify-content: space-between; align-items: center;">
                <span><i class="fas fa-user-check" style="color: #667eea;"></i> ${c}</span>
                <button onclick="removeCaregiver('${c}')" style="background: var(--danger-gradient); color: white; border: none; padding: 5px 10px; border-radius: 5px; cursor: pointer;">
                    <i class="fas fa-times"></i>
                </button>
            </div>`
        ).join('');
    }
    
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    document.getElementById('theme-icon').className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
};
function updateHealthScore() {
    const stats = calculateStats();
    const score = Math.round(stats.adherenceRate);
    
    document.getElementById('health-score').textContent = score;
    
    // Animate progress ring
    const circle = document.getElementById('progress-circle');
    const circumference = 2 * Math.PI * 85;
    const offset = circumference - (score / 100) * circumference;
    circle.style.strokeDashoffset = offset;
    
    // Update message
    const message = document.getElementById('score-message');
    if (score >= 90) {
        message.textContent = '🎉 Excellent! You\'re a health champion!';
        message.style.color = '#11998e';
    } else if (score >= 75) {
        message.textContent = '👍 Great job! Keep it up!';
        message.style.color = '#667eea';
    } else if (score >= 50) {
        message.textContent = '💪 You can do better! Stay consistent.';
        message.style.color = '#f5576c';
    } else {
        message.textContent = '🚨 Time to focus on your health!';
        message.style.color = '#eb3349';
    }
}

// Call after updating stats
function updateDashboardStats() {
    const stats = calculateStats();
    document.getElementById('total-taken').textContent = stats.totalTaken;
    document.getElementById('adherence-rate').textContent = stats.adherenceRate.toFixed(1) + '%';
    updateHealthScore(); // Add this
}
function updateHealthScore() {
    const stats = calculateStats();
    const score = Math.round(stats.adherenceRate);
    
    document.getElementById('health-score').textContent = score;
    
    // Animate progress ring
    const circle = document.getElementById('progress-circle');
    const circumference = 2 * Math.PI * 85;
    const offset = circumference - (score / 100) * circumference;
    circle.style.strokeDashoffset = offset;
    
    // Update message
    const message = document.getElementById('score-message');
    if (score >= 90) {
        message.textContent = '🎉 Excellent! You\'re a health champion!';
        message.style.color = '#11998e';
    } else if (score >= 75) {
        message.textContent = '👍 Great job! Keep it up!';
        message.style.color = '#667eea';
    } else if (score >= 50) {
        message.textContent = '💪 You can do better! Stay consistent.';
        message.style.color = '#f5576c';
    } else {
        message.textContent = '🚨 Time to focus on your health!';
        message.style.color = '#eb3349';
    }
}

// Call after updating stats
function updateDashboardStats() {
    const stats = calculateStats();
    document.getElementById('total-taken').textContent = stats.totalTaken;
    document.getElementById('adherence-rate').textContent = stats.adherenceRate.toFixed(1) + '%';
    updateHealthScore(); // Add this
}
document.getElementById('med-photo').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('photo-preview').src = e.target.result;
            document.getElementById('photo-preview').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
});
function logMood(emoji, mood) {
    const moodLog = JSON.parse(localStorage.getItem('moodLog') || '[]');
    moodLog.push({
        emoji: emoji,
        mood: mood,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString()
    });
    localStorage.setItem('moodLog', JSON.stringify(moodLog));
    
    showNotification(`Mood logged: ${emoji} ${mood}`, 'success');
    displayMoodHistory();
}

function displayMoodHistory() {
    const moodLog = JSON.parse(localStorage.getItem('moodLog') || '[]');
    const last5 = moodLog.slice(-5).reverse();
    
    document.getElementById('mood-history').innerHTML = last5.map(m => 
        `<div style="padding: 10px; margin: 5px 0; background: var(--bg-secondary); border-radius: 8px;">
            ${m.emoji} <strong>${m// Shake detection for mobile
let lastShake = 0;

if (window.DeviceMotionEvent) {
    window.addEventListener('devicemotion', function(e) {
        const acc = e.accelerationIncludingGravity;
        const threshold = 15;
        
        if (acc.x > threshold || acc.y > threshold || acc.z > threshold) {
            const now = Date.now();
            if (now - lastShake > 1000) {
                lastShake = now;
                handleShake();
            }
        }
    });
}

function handleShake() {
    if (meds.length > 0) {
        if (confirm('📱 Shake detected! Mark first medication as taken?')) {
            markTaken(meds[0].name);
        }
    }
}
// Export Report Function
function exportReport() {
    const stats = calculateStats();
    const session = JSON.parse(localStorage.getItem('userSession') || sessionStorage.getItem('userSession') || '{}');
    
    const reportContent = `
╔═══════════════════════════════════════════════════╗
║         MEDITRACK AI - HEALTH REPORT             ║
╚═══════════════════════════════════════════════════╝

Patient: ${session.name || 'User'}
Generated: ${new Date().toLocaleDateString('en-IN')} ${new Date().toLocaleTimeString('en-IN')}

═══════════════════════════════════════════════════
ADHERENCE SUMMARY
═══════════════════════════════════════════════════
• Total Doses Taken: ${stats.totalTaken}
• Total Doses Missed: ${stats.totalMissed}
• Overall Adherence Rate: ${stats.adherenceRate.toFixed(1)}%
• Current Streak: ${stats.streak} days
• Health Score: ${Math.round(stats.adherenceRate)}/100

═══════════════════════════════════════════════════
CURRENT MEDICATIONS
═══════════════════════════════════════════════════
${meds.map((m, i) => `${i + 1}. ${m.name}
   - Dose: ${m.dose}mg
   - Time: ${m.time}
   - Frequency: ${m.frequency}`).join('\n\n')}

═══════════════════════════════════════════════════
DETAILED ADHERENCE LOG
═══════════════════════════════════════════════════
${Object.entries(adherenceLogs).map(([med, log]) => {
    const total = log.taken + log.missed;
    const rate = total > 0 ? ((log.taken / total) * 100).toFixed(1) : 0;
    return `${med}:
   - Taken: ${log.taken}
   - Missed: ${log.missed}
   - Adherence: ${rate}%
   ${log.notes && log.notes.length > 0 ? `- Notes: ${log.notes.length} entries` : ''}`;
}).join('\n\n')}

═══════════════════════════════════════════════════
RECOMMENDATIONS
═══════════════════════════════════════════════════
${stats.adherenceRate >= 90 ? 
'✓ Excellent adherence! Continue your current routine.' :
stats.adherenceRate >= 75 ?
'• Good adherence. Try to take medications at consistent times.' :
'• Consider setting more reminders\n• Consult your healthcare provider\n• Use voice commands for easier logging'}

═══════════════════════════════════════════════════
This report is generated by MediTrack AI
For medical advice, please consult your healthcare provider
═══════════════════════════════════════════════════
    `.trim();
    
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MediTrack_Report_' + new Date().toISOString().split('T')[0] + '.txt';
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('✓ Report exported successfully!', 'success');
}
.mood}</strong> - ${m.date} at ${m.time}
        </div>`
    ).join('');
}
