// Car-themed words for each letter of the alphabet
const carWords = {
    'A': { word: 'AMBULANCE', emoji: '🚑' },
    'B': { word: 'BUS', emoji: '🚌' },
    'C': { word: 'CAR', emoji: '🚗' },
    'D': { word: 'DUMP TRUCK', emoji: '🚛' },
    'E': { word: 'ENGINE', emoji: '🚂' },
    'F': { word: 'FIRE TRUCK', emoji: '🚒' },
    'G': { word: 'GARAGE', emoji: '🏠' },
    'H': { word: 'HELICOPTER', emoji: '🚁' },
    'I': { word: 'ICE CREAM TRUCK', emoji: '🍦' },
    'J': { word: 'JEEP', emoji: '🚙' },
    'K': { word: 'KART', emoji: '🏎️' },
    'L': { word: 'LIMOUSINE', emoji: '🚐' },
    'M': { word: 'MOTORCYCLE', emoji: '🏍️' },
    'N': { word: 'NASCAR', emoji: '🏁' },
    'O': { word: 'OIL TRUCK', emoji: '🛢️' },
    'P': { word: 'PICKUP TRUCK', emoji: '🛻' },
    'Q': { word: 'QUAD BIKE', emoji: '🏍️' },
    'R': { word: 'RACE CAR', emoji: '🏎️' },
    'S': { word: 'SCHOOL BUS', emoji: '🚌' },
    'T': { word: 'TAXI', emoji: '🚕' },
    'U': { word: 'UTV', emoji: '🚙' },
    'V': { word: 'VAN', emoji: '🚐' },
    'W': { word: 'WAGON', emoji: '🚂' },
    'X': { word: 'X-WING', emoji: '✈️' },
    'Y': { word: 'YACHT', emoji: '⛵' },
    'Z': { word: 'ZAMBONI', emoji: '🧊' }
};

class ABCCarsApp {
    constructor() {
        this.currentLetterIndex = 0;
        this.letters = Object.keys(carWords);
        this.isPlaying = false;
        
        this.initializeApp();
        this.setupEventListeners();
        this.updateDisplay();
        this.createAlphabetGrid();
    }

    initializeApp() {
        // Check if speech synthesis is available
        this.speechSupported = 'speechSynthesis' in window;
        if (!this.speechSupported) {
            console.log('Speech synthesis not supported');
        }
    }

    setupEventListeners() {
        // Navigation buttons
        document.getElementById('prevBtn').addEventListener('click', () => {
            this.previousLetter();
        });
        
        document.getElementById('nextBtn').addEventListener('click', () => {
            this.nextLetter();
        });
        
        // Play button for speech
        document.getElementById('playBtn').addEventListener('click', () => {
            this.playLetterSound();
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowLeft':
                    this.previousLetter();
                    break;
                case 'ArrowRight':
                    this.nextLetter();
                    break;
                case ' ':
                case 'Enter':
                    e.preventDefault();
                    this.playLetterSound();
                    break;
            }
        });
    }

    createAlphabetGrid() {
        const grid = document.getElementById('alphabetGrid');
        grid.innerHTML = '';
        
        this.letters.forEach((letter, index) => {
            const letterBtn = document.createElement('button');
            letterBtn.className = 'letter-btn';
            letterBtn.textContent = letter;
            letterBtn.setAttribute('data-letter', letter);
            letterBtn.setAttribute('data-index', index);
            
            letterBtn.addEventListener('click', () => {
                this.selectLetter(index);
                this.celebrateLetterClick(letterBtn);
            });
            
            grid.appendChild(letterBtn);
        });
        
        this.updateActiveLetterInGrid();
    }

    selectLetter(index) {
        this.currentLetterIndex = index;
        this.updateDisplay();
        this.updateActiveLetterInGrid();
        this.playLetterSound();
    }

    updateDisplay() {
        const currentLetter = this.letters[this.currentLetterIndex];
        const carData = carWords[currentLetter];
        
        document.getElementById('currentLetter').textContent = currentLetter;
        document.getElementById('carWord').textContent = carData.word;
        document.getElementById('carEmoji').textContent = carData.emoji;
        
        // Add a fun animation to the letter display
        this.animateLetterChange();
    }

    updateActiveLetterInGrid() {
        // Remove active class from all letters
        document.querySelectorAll('.letter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Add active class to current letter
        const activeLetter = document.querySelector(`[data-index="${this.currentLetterIndex}"]`);
        if (activeLetter) {
            activeLetter.classList.add('active');
        }
    }

    previousLetter() {
        this.currentLetterIndex = (this.currentLetterIndex - 1 + this.letters.length) % this.letters.length;
        this.updateDisplay();
        this.updateActiveLetterInGrid();
        this.addButtonClickEffect('prevBtn');
    }

    nextLetter() {
        this.currentLetterIndex = (this.currentLetterIndex + 1) % this.letters.length;
        this.updateDisplay();
        this.updateActiveLetterInGrid();
        this.addButtonClickEffect('nextBtn');
    }

    playLetterSound() {
        if (this.isPlaying) return;
        
        this.addButtonClickEffect('playBtn');
        
        if (this.speechSupported) {
            this.isPlaying = true;
            const currentLetter = this.letters[this.currentLetterIndex];
            const carData = carWords[currentLetter];
            
            // Create speech for letter and word
            const letterText = `${currentLetter}. ${carData.word}`;
            const utterance = new SpeechSynthesisUtterance(letterText);
            
            // Configure speech
            utterance.rate = 0.8;
            utterance.pitch = 1.2;
            utterance.volume = 1.0;
            
            utterance.onend = () => {
                this.isPlaying = false;
            };
            
            utterance.onerror = () => {
                this.isPlaying = false;
                console.log('Speech synthesis error');
            };
            
            speechSynthesis.speak(utterance);
        } else {
            // Fallback: show visual feedback
            this.showVisualFeedback();
        }
        
        // Trigger car animation
        this.triggerCarAnimation();
    }

    animateLetterChange() {
        const letterDisplay = document.querySelector('.letter-display');
        letterDisplay.style.transform = 'scale(0.95)';
        letterDisplay.style.transition = 'transform 0.2s ease';
        
        setTimeout(() => {
            letterDisplay.style.transform = 'scale(1)';
        }, 200);
    }

    celebrateLetterClick(button) {
        // Add celebration animation to clicked letter
        button.style.transform = 'scale(1.3) rotate(360deg)';
        button.style.transition = 'transform 0.5s ease';
        
        setTimeout(() => {
            button.style.transform = '';
        }, 500);
        
        // Create sparkle effect
        this.createSparkleEffect(button);
    }

    createSparkleEffect(element) {
        const sparkles = ['✨', '⭐', '🌟', '💫'];
        const rect = element.getBoundingClientRect();
        
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
                sparkle.style.position = 'fixed';
                sparkle.style.left = rect.left + Math.random() * rect.width + 'px';
                sparkle.style.top = rect.top + Math.random() * rect.height + 'px';
                sparkle.style.fontSize = '20px';
                sparkle.style.pointerEvents = 'none';
                sparkle.style.zIndex = '1000';
                sparkle.style.animation = 'sparkleFloat 1s ease-out forwards';
                
                document.body.appendChild(sparkle);
                
                setTimeout(() => {
                    if (sparkle.parentNode) {
                        sparkle.parentNode.removeChild(sparkle);
                    }
                }, 1000);
            }, i * 100);
        }
    }

    addButtonClickEffect(buttonId) {
        const button = document.getElementById(buttonId);
        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = '';
        }, 150);
    }

    triggerCarAnimation() {
        const movingCar = document.querySelector('.moving-car');
        
        // Reset animation
        movingCar.style.animation = 'none';
        movingCar.offsetHeight; // Trigger reflow
        movingCar.style.animation = 'driveAcross 3s linear';
        
        // Change car emoji occasionally for fun
        const carEmojis = ['🚗', '🚕', '🚙', '🚐', '🏎️', '🚒', '🚑'];
        movingCar.textContent = carEmojis[Math.floor(Math.random() * carEmojis.length)];
    }

    showVisualFeedback() {
        const letterDisplay = document.querySelector('.current-letter');
        const originalColor = letterDisplay.style.color;
        
        letterDisplay.style.color = '#FFD93D';
        letterDisplay.style.textShadow = '0 0 20px #FFD93D';
        
        setTimeout(() => {
            letterDisplay.style.color = originalColor;
            letterDisplay.style.textShadow = '4px 4px 0px rgba(0, 0, 0, 0.3)';
        }, 500);
    }
}

// Add sparkle animation CSS
const sparkleCSS = `
@keyframes sparkleFloat {
    0% {
        transform: translateY(0) scale(0);
        opacity: 1;
    }
    50% {
        transform: translateY(-20px) scale(1);
        opacity: 1;
    }
    100% {
        transform: translateY(-40px) scale(0);
        opacity: 0;
    }
}
`;

// Add the sparkle CSS to the document
const styleSheet = document.createElement('style');
styleSheet.textContent = sparkleCSS;
document.head.appendChild(styleSheet);

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ABCCarsApp();
});

// Add some fun random events
setInterval(() => {
    const carAnimation = document.querySelector('.moving-car');
    if (carAnimation && Math.random() < 0.3) {
        // Occasionally change the car emoji in the animation
        const funCars = ['🚗', '🚕', '🚙', '🚐', '🏎️', '🚒', '🚑', '🚌', '🚛'];
        carAnimation.textContent = funCars[Math.floor(Math.random() * funCars.length)];
    }
}, 5000);

// Add touch support for mobile devices
document.addEventListener('touchstart', function() {}, {passive: true});