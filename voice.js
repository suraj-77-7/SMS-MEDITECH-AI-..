let recognition;

if ('webkitSpeechRecognition' in window) {
    recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    
    recognition.onresult = function(event) {
        const command = event.results[0][0].transcript.toLowerCase();
        document.getElementById('voice-status').textContent = `Heard: "${command}"`;
        processVoiceCommand(command);
    };
    
    recognition.onerror = function(event) {
        document.getElementById('voice-status').textContent = 'Voice recognition error. Try again.';
    };
    
    recognition.onend = function() {
        setTimeout(() => {
            document.getElementById('voice-status').textContent = '';
        }, 3000);
    };
}

function startVoiceCommand() {
    if (recognition) {
        document.getElementById('voice-status').textContent = '🎤 Listening...';
        recognition.start();
    } else {
        alert('Voice recognition not supported in this browser. Please use Chrome or Edge.');
    }
}

function processVoiceCommand(command) {
    if (command.includes('add') || command.includes('new medication')) {
        document.getElementById('med-name').focus();
        document.getElementById('voice-status').textContent = '✅ Opening add medication form...';
    } else if (command.includes('taken') || command.includes('took')) {
        const firstMed = meds[0];
        if (firstMed) {
            markTaken(firstMed.name);
            document.getElementById('voice-status').textContent = `✅ Marked ${firstMed.name} as taken!`;
        } else {
            document.getElementById('voice-status').textContent = '❌ No medications found.';
        }
    } else if (command.includes('report') || command.includes('status') || command.includes('show report')) {
        scrollToElement('adherence-report');
        document.getElementById('voice-status').textContent = '✅ Showing adherence report...';
    } else if (command.includes('demo') || command.includes('load demo')) {
        loadDemoData();
        document.getElementById('voice-status').textContent = '✅ Demo data loaded!';
    } else {
        document.getElementById('voice-status').textContent = '❌ Command not recognized. Try: "mark taken", "show report", or "load demo"';
    }
}

function scrollToElement(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}
