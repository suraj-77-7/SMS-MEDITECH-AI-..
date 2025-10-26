function switchToSignup() {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('signup-form').style.display = 'block';
    document.getElementById('form-title').textContent = 'Create Account';
    document.getElementById('form-subtitle').textContent = 'Join thousands of users tracking their health';
}

function switchToLogin() {
    document.getElementById('signup-form').style.display = 'none';
    document.getElementById('login-form').style.display = 'block';
    document.getElementById('form-title').textContent = 'Welcome Back';
    document.getElementById('form-subtitle').textContent = 'Sign in to continue to your health dashboard';
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = input.parentElement.querySelector('.toggle-password');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    const submitBtn = this.querySelector('.btn-submit');
    submitBtn.classList.add('loading');
    
    setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            const session = {
                email: user.email,
                name: user.name,
                loginTime: new Date().toISOString(),
                rememberMe: rememberMe
            };
            
            if (rememberMe) {
                localStorage.setItem('userSession', JSON.stringify(session));
            } else {
                sessionStorage.setItem('userSession', JSON.stringify(session));
            }
            
            showSuccessMessage('Login successful! Redirecting...');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            submitBtn.classList.remove('loading');
            showErrorMessage('Invalid email or password. Please try again.');
        }
    }, 1500);
});

document.getElementById('signup-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm').value;
    const termsAccepted = document.getElementById('terms-accept').checked;
    
    if (password !== confirmPassword) {
        showErrorMessage('Passwords do not match!');
        return;
    }
    
    if (password.length < 6) {
        showErrorMessage('Password must be at least 6 characters long!');
        return;
    }
    
    if (!termsAccepted) {
        showErrorMessage('Please accept the Terms & Conditions!');
        return;
    }
    
    const submitBtn = this.querySelector('.btn-submit');
    submitBtn.classList.add('loading');
    
    setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const existingUser = users.find(u => u.email === email);
        
        if (existingUser) {
            submitBtn.classList.remove('loading');
            showErrorMessage('Email already registered. Please login.');
            return;
        }
        
        const newUser = {
            name: name,
            email: email,
            password: password,
            registeredAt: new Date().toISOString()
        };
        
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        const session = {
            email: newUser.email,
            name: newUser.name,
            loginTime: new Date().toISOString(),
            rememberMe: true
        };
        
        localStorage.setItem('userSession', JSON.stringify(session));
        
        showSuccessMessage('Account created successfully! Redirecting...');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }, 1500);
});

function socialLogin(provider) {
    showSuccessMessage(`${provider.charAt(0).toUpperCase() + provider.slice(1)} login coming soon!`);
}

function demoLogin() {
    const demoSession = {
        email: 'demo@meditrack.com',
        name: 'Demo User',
        loginTime: new Date().toISOString(),
        rememberMe: false,
        isDemo: true
    };
    
    sessionStorage.setItem('userSession', JSON.stringify(demoSession));
    
    showSuccessMessage('Logging in as Demo User...');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

function showSuccessMessage(message) {
    showMessage(message, 'success');
}

function showErrorMessage(message) {
    showMessage(message, 'error');
}

function showMessage(message, type) {
    const existingMsg = document.querySelector('.auth-message');
    if (existingMsg) existingMsg.remove();
    
    const msgDiv = document.createElement('div');
    msgDiv.className = `auth-message ${type}`;
    msgDiv.textContent = message;
    msgDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 10px;
        font-weight: 600;
        z-index: 9999;
        animation: slideInRight 0.3s ease-out;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
    `;
    
    if (type === 'success') {
        msgDiv.style.background = 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)';
        msgDiv.style.color = 'white';
    } else {
        msgDiv.style.background = 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)';
        msgDiv.style.color = 'white';
    }
    
    document.body.appendChild(msgDiv);
    
    setTimeout(() => {
        msgDiv.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => msgDiv.remove(), 300);
    }, 3000);
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

window.onload = function() {
    const session = localStorage.getItem('userSession') || sessionStorage.getItem('userSession');
    if (session) {
        window.location.href = 'index.html';
    }
};
