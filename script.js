// NoiseIQ Application JavaScript

// Global variables
let currentUser = null;
let charts = {};

// DOM Elements
const authContainer = document.getElementById('auth-container');
const mainContainer = document.getElementById('main-container');
const loginPage = document.getElementById('login-page');
const signupPage = document.getElementById('signup-page');

// Authentication handling
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    // Check if user is logged in (simulate with localStorage)
    const savedUser = localStorage.getItem('noiseiq-user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showMainApp();
        initializeCharts();
    } else {
        showAuthScreen();
    }
}

function setupEventListeners() {
    // Auth form switching
    document.getElementById('show-signup')?.addEventListener('click', (e) => {
        e.preventDefault();
        showSignupPage();
    });

    document.getElementById('show-login')?.addEventListener('click', (e) => {
        e.preventDefault();
        showLoginPage();
    });

    // Form submissions
    document.getElementById('login-form')?.addEventListener('submit', handleLogin);
    document.getElementById('signup-form')?.addEventListener('submit', handleSignup);

    // Google auth buttons (placeholder functionality)
    document.querySelectorAll('.btn-google').forEach(btn => {
        btn.addEventListener('click', handleGoogleAuth);
    });

    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });

    // Logout
    document.getElementById('logout-btn')?.addEventListener('click', handleLogout);

    // Upload functionality
    document.getElementById('upload-btn')?.addEventListener('click', () => {
        document.getElementById('audio-upload').click();
    });

    document.getElementById('audio-upload')?.addEventListener('change', handleFileUpload);

    // Prediction form
    document.getElementById('prediction-form')?.addEventListener('submit', handlePrediction);

    // Upload area drag and drop
    const uploadArea = document.querySelector('.upload-area');
    if (uploadArea) {
        uploadArea.addEventListener('dragover', handleDragOver);
        uploadArea.addEventListener('dragleave', handleDragLeave);
        uploadArea.addEventListener('drop', handleDrop);
    }
}

// Authentication functions
function showAuthScreen() {
    authContainer.style.display = 'flex';
    mainContainer.classList.remove('active');
}

function showMainApp() {
    authContainer.style.display = 'none';
    mainContainer.classList.add('active');
    updateUserGreeting();
}

function updateUserGreeting() {
    const greetingElement = document.getElementById('user-greeting');
    if (greetingElement && currentUser) {
        greetingElement.textContent = `Hey there, ${currentUser.name}! 👋`;
    }
}

function showLoginPage() {
    loginPage.classList.add('active');
    signupPage.classList.remove('active');
    clearAuthMessages();
}

function showSignupPage() {
    loginPage.classList.remove('active');
    signupPage.classList.add('active');
    clearAuthMessages();
}

function clearAuthMessages() {
    const messages = document.querySelectorAll('.auth-message');
    messages.forEach(msg => {
        msg.style.display = 'none';
        msg.classList.remove('success', 'error');
    });
}

function showAuthMessage(type, message, isSignup = false) {
    const messageId = isSignup ? 'auth-message-signup' : 'auth-message';
    const messageEl = document.getElementById(messageId);
    if (messageEl) {
        messageEl.textContent = message;
        messageEl.className = `auth-message ${type}`;
        messageEl.style.display = 'block';
        
        setTimeout(() => {
            messageEl.style.display = 'none';
        }, 5000);
    }
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    // Simulate authentication
    if (email && password) {
        currentUser = {
            name: email.split('@')[0],
            email: email,
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('noiseiq-user', JSON.stringify(currentUser));
        showAuthMessage('success', 'Nice! Welcome back 😊 Redirecting...');
        
        setTimeout(() => {
            showMainApp();
            initializeCharts();
            showPage('home');
        }, 1500);
    } else {
        showAuthMessage('error', 'Oops! Looks like you missed a field or two 😅');
    }
}

function handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm').value;

    if (!name || !email || !password || !confirmPassword) {
        showAuthMessage('error', 'Hey, don\'t forget to fill everything out! 😉', true);
        return;
    }

    if (password !== confirmPassword) {
        showAuthMessage('error', 'Hmm, those passwords don\'t match. Try again! 🔐', true);
        return;
    }

    // Simulate user creation
    currentUser = {
        name: name,
        email: email,
        loginTime: new Date().toISOString()
    };
    
    localStorage.setItem('noiseiq-user', JSON.stringify(currentUser));
    showAuthMessage('success', 'Awesome! Your account is all set up 🎉 Redirecting...', true);
    
    setTimeout(() => {
        showMainApp();
        initializeCharts();
        showPage('home');
    }, 1500);
}

function handleGoogleAuth(e) {
    e.preventDefault();
    // Simulate Google authentication
    showAuthMessage('success', 'Google sign-in would work here! For now, let me log you in as a demo user 😎');
    
    setTimeout(() => {
        currentUser = {
            name: 'Demo User',
            email: 'demo@example.com',
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('noiseiq-user', JSON.stringify(currentUser));
        showMainApp();
        initializeCharts();
        showPage('home');
    }, 2000);
}

function handleLogout(e) {
    e.preventDefault();
    localStorage.removeItem('noiseiq-user');
    currentUser = null;
    
    // Destroy charts
    Object.values(charts).forEach(chart => {
        if (chart) chart.destroy();
    });
    charts = {};
    
    showAuthScreen();
    showLoginPage();
}

// Navigation functions
function handleNavigation(e) {
    e.preventDefault();
    const targetPage = e.target.closest('.nav-link').getAttribute('data-page');
    if (targetPage) {
        showPage(targetPage);
        updateActiveNav(e.target.closest('.nav-link'));
    }
}

function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show target page
    const targetPage = document.getElementById(`${pageId}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
        
        // Initialize charts if needed
        if (pageId === 'dashboard' && !charts.timeChart) {
            setTimeout(() => initializeDashboardCharts(), 100);
        } else if (pageId === 'health' && !charts.sleepChart) {
            setTimeout(() => initializeHealthCharts(), 100);
        }
    }
}

function updateActiveNav(activeLink) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    activeLink.classList.add('active');
}

// Chart initialization
function initializeCharts() {
    // Initialize charts when the app loads
    // Charts will be created when their respective pages are visited
}

function initializeDashboardCharts() {
    // Time series chart
    const timeCtx = document.getElementById('timeChart');
    if (timeCtx && !charts.timeChart) {
        charts.timeChart = new Chart(timeCtx, {
            type: 'line',
            data: {
                labels: ['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM', '12 AM', '3 AM'],
                datasets: [{
                    label: 'Noise Level (dB)',
                    data: [45, 72, 68, 75, 82, 65, 48, 42],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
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
                                return value + ' dB';
                            }
                        }
                    }
                }
            }
        });
    }

    // Area comparison chart
    const areaCtx = document.getElementById('areaChart');
    if (areaCtx && !charts.areaChart) {
        charts.areaChart = new Chart(areaCtx, {
            type: 'bar',
            data: {
                labels: ['Downtown', 'Residential', 'Industrial', 'Commercial', 'Suburbs'],
                datasets: [{
                    label: 'Average Noise Level (dB)',
                    data: [78, 52, 85, 69, 45],
                    backgroundColor: [
                        '#dc3545',
                        '#28a745',
                        '#dc3545',
                        '#ffc107',
                        '#28a745'
                    ],
                    borderColor: [
                        '#dc3545',
                        '#28a745',
                        '#dc3545',
                        '#ffc107',
                        '#28a745'
                    ],
                    borderWidth: 2,
                    borderRadius: 8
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
                                return value + ' dB';
                            }
                        }
                    }
                }
            }
        });
    }
}

function initializeHealthCharts() {
    // Sleep quality chart
    const sleepCtx = document.getElementById('sleepChart');
    if (sleepCtx && !charts.sleepChart) {
        charts.sleepChart = new Chart(sleepCtx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Sleep Quality vs Noise Level',
                    data: [
                        {x: 40, y: 9},
                        {x: 50, y: 8},
                        {x: 60, y: 7},
                        {x: 70, y: 5},
                        {x: 80, y: 3},
                        {x: 90, y: 2}
                    ],
                    backgroundColor: '#667eea',
                    borderColor: '#667eea',
                    pointRadius: 8,
                    pointHoverRadius: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Noise Level (dB)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Sleep Quality (1-10)'
                        },
                        min: 0,
                        max: 10
                    }
                }
            }
        });
    }

    // Stress indicators chart
    const stressCtx = document.getElementById('stressChart');
    if (stressCtx && !charts.stressChart) {
        charts.stressChart = new Chart(stressCtx, {
            type: 'bar',
            data: {
                labels: ['<50 dB', '50-60 dB', '60-70 dB', '70-80 dB', '>80 dB'],
                datasets: [{
                    label: 'Stress Level Increase (%)',
                    data: [0, 5, 15, 25, 40],
                    backgroundColor: [
                        '#28a745',
                        '#ffc107',
                        '#fd7e14',
                        '#dc3545',
                        '#6f42c1'
                    ],
                    borderRadius: 6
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
                        ticks: {
                            callback: function(value) {
                                return '+' + value + '%';
                            }
                        }
                    }
                }
            }
        });
    }
}

// File upload handling
function handleFileUpload(e) {
    const file = e.target.files[0];
    if (file) {
        simulateFileAnalysis(file);
    }
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = '#667eea';
    e.currentTarget.style.background = '#f8f9ff';
}

function handleDragLeave(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = '#dee2e6';
    e.currentTarget.style.background = '';
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = '#dee2e6';
    e.currentTarget.style.background = '';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        simulateFileAnalysis(files[0]);
    }
}

function simulateFileAnalysis(file) {
    // Simulate file analysis
    const uploadArea = document.querySelector('.upload-area');
    const originalContent = uploadArea.innerHTML;
    
    uploadArea.innerHTML = `
        <i class="fas fa-spinner fa-spin"></i>
        <h3>Working our magic... ✨</h3>
        <p>Listening to ${file.name} real carefully...</p>
    `;
    
    setTimeout(() => {
        uploadArea.innerHTML = originalContent;
        
        // Update results with random values for demo
        const noiseTypes = [
            { name: 'Traffic Chaos', icon: 'fa-car', confidence: 89 },
            { name: 'Construction Mayhem', icon: 'fa-hammer', confidence: 76 },
            { name: 'Factory Vibes', icon: 'fa-industry', confidence: 65 },
            { name: 'Sky Rumbles', icon: 'fa-plane', confidence: 43 },
            { name: 'Mystery Noise', icon: 'fa-question', confidence: 32 }
        ];
        
        const randomType = noiseTypes[Math.floor(Math.random() * noiseTypes.length)];
        
        // Update noise type
        const noiseTypeEl = document.querySelector('.noise-type');
        if (noiseTypeEl) {
            noiseTypeEl.innerHTML = `
                <i class="fas ${randomType.icon}"></i>
                <span>${randomType.name}</span>
            `;
        }
        
        // Update confidence
        const confidenceFill = document.querySelector('.confidence-fill');
        const confidenceValue = document.querySelector('.confidence-value');
        if (confidenceFill && confidenceValue) {
            confidenceFill.style.width = randomType.confidence + '%';
            confidenceValue.textContent = randomType.confidence + '%';
        }
        
        // Update source breakdown
        updateSourceBreakdown(randomType);
        
        // Show success message
        showNotification('Boom! We figured out what that sound was 🔊', 'success');
    }, 3000);
}

function updateSourceBreakdown(primaryType) {
    const breakdownItems = document.querySelectorAll('.source-item');
    const sources = ['Vehicle Traffic', 'Construction', 'Ambient/Other'];
    
    breakdownItems.forEach((item, index) => {
        const fill = item.querySelector('.source-fill');
        const percent = item.querySelector('.source-percent');
        
        let value = 0;
        if (index === 0) {
            value = primaryType.confidence;
        } else if (index === 1) {
            value = Math.floor(Math.random() * (100 - primaryType.confidence - 5)) + 2;
        } else {
            value = 100 - primaryType.confidence - parseInt(breakdownItems[1].querySelector('.source-percent').textContent);
        }
        
        fill.style.width = value + '%';
        percent.textContent = value + '%';
    });
}

// Prediction form handling
function handlePrediction(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const areaType = formData.get('area-type') || document.getElementById('area-type').value;
    const timeOfDay = formData.get('time-of-day') || document.getElementById('time-of-day').value;
    const previousNoise = formData.get('previous-noise') || document.getElementById('previous-noise').value;
    const weather = formData.get('weather') || document.getElementById('weather').value;
    
    if (!areaType || !timeOfDay) {
        showNotification('Hold up! You gotta fill in the required stuff first 😅', 'error');
        return;
    }
    
    // Simulate prediction calculation
    let baseNoise = parseInt(previousNoise) || 60;
    
    // Area type impact
    const areaImpact = {
        'residential': -5,
        'commercial': +8,
        'industrial': +15,
        'mixed': +3
    };
    
    // Time impact
    const timeImpact = {
        'morning': +12,
        'afternoon': +8,
        'evening': +15,
        'night': -10
    };
    
    // Weather impact
    const weatherImpact = {
        'clear': +2,
        'cloudy': 0,
        'rainy': -3,
        'windy': +1
    };
    
    let predictedNoise = baseNoise + 
        (areaImpact[areaType] || 0) + 
        (timeImpact[timeOfDay] || 0) + 
        (weatherImpact[weather] || 0) +
        (Math.random() * 6 - 3); // Random factor
    
    predictedNoise = Math.max(30, Math.min(120, Math.round(predictedNoise * 10) / 10));
    
    // Update prediction display
    const predictedDb = document.querySelector('.predicted-db');
    const riskIndicator = document.querySelector('.risk-indicator');
    
    if (predictedDb) {
        predictedDb.textContent = predictedNoise;
    }
    
    if (riskIndicator) {
        let riskClass = 'safe';
        let riskText = 'Safe';
        let riskIcon = 'fa-check-circle';
        
        if (predictedNoise > 85) {
            riskClass = 'high';
            riskText = 'Dangerous';
            riskIcon = 'fa-exclamation-triangle';
        } else if (predictedNoise > 70) {
            riskClass = 'high';
            riskText = 'High Risk';
            riskIcon = 'fa-exclamation-triangle';
        } else if (predictedNoise > 55) {
            riskClass = 'moderate';
            riskText = 'Moderate';
            riskIcon = 'fa-exclamation-circle';
        }
        
        riskIndicator.className = `risk-indicator ${riskClass}`;
        riskIndicator.innerHTML = `
            <i class="fas ${riskIcon}"></i>
            <span>${riskText}</span>
        `;
    }
    
    // Update accuracy randomly between 85-98%
    const accuracy = Math.floor(Math.random() * 14) + 85;
    const accuracyFill = document.querySelector('.accuracy-fill');
    const accuracyValue = document.querySelector('.accuracy-value');
    
    if (accuracyFill && accuracyValue) {
        accuracyFill.style.width = accuracy + '%';
        accuracyValue.textContent = accuracy + '%';
    }
    
    showNotification('Crystal ball activated! 🔮 Your prediction is ready!', 'success');
}

// Utility functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#d1ecf1'};
        color: ${type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#0c5460'};
        padding: 12px 20px;
        border-radius: 8px;
        border: 1px solid ${type === 'success' ? '#c3e6cb' : type === 'error' ? '#f1b0b7' : '#bee5eb'};
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: slideInRight 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 4000);
}

// Add CSS animations for notifications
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

// Demo data and interactions
function initializeDemoData() {
    // This could be called to populate with more dynamic demo data
    console.log('NoiseIQ App initialized successfully!');
}

// Initialize demo data when app loads
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initializeDemoData, 1000);
});

// Simulate real-time data updates (for demo purposes)
function simulateRealTimeUpdates() {
    if (!currentUser) return;
    
    // Update summary cards with slight variations
    const cards = document.querySelectorAll('.card-value');
    cards.forEach((card, index) => {
        if (index === 0) { // Average noise level
            const currentValue = parseFloat(card.textContent);
            const variation = (Math.random() - 0.5) * 2; // ±1 dB
            const newValue = Math.max(30, Math.min(100, currentValue + variation));
            card.textContent = newValue.toFixed(1) + ' dB';
        }
    });
}

// Start real-time simulation every 30 seconds
setInterval(simulateRealTimeUpdates, 30000);
