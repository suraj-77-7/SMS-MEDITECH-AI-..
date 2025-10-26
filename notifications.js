if ('Notification' in window) {
    Notification.requestPermission();
}

function scheduleReminders() {
    meds.forEach(med => {
        const now = new Date();
        const [hr, min] = med.time.split(':').map(Number);
        const reminderTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hr, min, 0, 0);
        
        let delay = reminderTime.getTime() - now.getTime();
        
        if (delay < 0) {
            delay += 24 * 60 * 60 * 1000;
        }
        
        setTimeout(() => sendReminder(med), delay);
    });
}

function sendReminder(med) {
    if ('Notification' in window && Notification.permission === "granted") {
        new Notification('MediTrack Reminder 💊', {
            body: `Time to take: ${med.name} (${med.dose}mg)`,
            icon: 'https://img.icons8.com/fluency/96/000000/pills.png',
            tag: med.name,
            requireInteraction: true
        });
        
        playReminderSound();
    }
}

function playReminderSound() {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

scheduleReminders();
