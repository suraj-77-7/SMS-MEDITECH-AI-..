function generateAIInsights() {
    const insights = [];
    const totalDoses = Object.values(adherenceLogs).reduce((sum, log) => sum + log.taken + log.missed, 0);
    
    if (totalDoses === 0) {
        return '<p>Add your first medication to receive personalized insights!</p>';
    }
    
    const totalTaken = Object.values(adherenceLogs).reduce((sum, log) => sum + log.taken, 0);
    const adherenceRate = (totalTaken / totalDoses * 100).toFixed(1);
    
    if (adherenceRate >= 90) {
        insights.push('🎉 <strong>Excellent adherence!</strong> You\'re doing great at staying on track. Keep it up!');
    } else if (adherenceRate >= 75) {
        insights.push('👍 <strong>Good adherence!</strong> You\'re maintaining a solid routine. Small improvements can make it perfect.');
    } else if (adherenceRate >= 50) {
        insights.push('⚠️ <strong>Moderate adherence.</strong> Consider setting more reminders or adjusting medication times.');
    } else {
        insights.push('🚨 <strong>Low adherence detected.</strong> Please consult your healthcare provider and consider using voice commands for easier tracking.');
    }
    
    Object.entries(adherenceLogs).forEach(([med, log]) => {
        if (log.missed > log.taken) {
            insights.push(`💊 You're missing doses of <strong>${med}</strong> frequently. Try changing the scheduled time to when you're more available.`);
        }
        if (log.taken > 10 && log.missed === 0) {
            insights.push(`⭐ Perfect adherence for <strong>${med}</strong>! You haven't missed a single dose.`);
        }
        if (log.notes && log.notes.length > 0) {
            insights.push(`📝 You've logged ${log.notes.length} notes for <strong>${med}</strong>. Great job tracking side effects!`);
        }
    });
    
    const now = new Date().getHours();
    if (now >= 20) {
        insights.push('🌙 <strong>Evening reminder:</strong> Don\'t forget your bedtime medications!');
    } else if (now >= 12 && now < 17) {
        insights.push('☀️ <strong>Afternoon check:</strong> Have you taken your midday doses?');
    } else if (now >= 6 && now < 12) {
        insights.push('🌅 <strong>Good morning!</strong> Start your day by taking your morning medications.');
    }
    
    const streak = parseInt(localStorage.getItem('streak') || '0');
    if (streak >= 7) {
        insights.push(`🔥 Amazing! You've maintained a <strong>${streak}-day streak</strong>. Consistency is key to better health outcomes.`);
    }
    
    return insights.map(insight => `<div class="insight-item">${insight}</div>`).join('');
}

function updateAIInsights() {
    document.getElementById('ai-recommendations').innerHTML = generateAIInsights();
}
