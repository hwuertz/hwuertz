// Reading Racer - Interactive Learning Tool
class ReadingRacer {
    constructor() {
        this.currentGame = 'letters';
        this.scores = {
            letters: 0,
            words: 0,
            matching: 0
        };
        
        // Game data
        this.letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        this.easyWords = [
            { word: 'CAR', image: '🏎️' },
            { word: 'BAT', image: '🦇' },
            { word: 'CAT', image: '🐱' },
            { word: 'DOG', image: '🐶' },
            { word: 'SUN', image: '☀️' },
            { word: 'BUS', image: '🚌' },
            { word: 'RED', image: '🔴' },
            { word: 'WEB', image: '🕸️' },
            { word: 'HAT', image: '👒' },
            { word: 'BOX', image: '📦' }
        ];
        
        // Current game states
        this.currentLetter = '';
        this.currentWord = null;
        this.builtWord = [];
        this.selectedMatchLetter = null;
        this.matchedPairs = [];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.initLetterGame();
        this.checkSpeechSupport();
    }
    
    checkSpeechSupport() {
        if ('speechSynthesis' in window) {
            console.log('Text-to-speech supported!');
        } else {
            console.log('Text-to-speech not supported');
        }
    }
    
    speak(text, rate = 0.8) {
        if ('speechSynthesis' in window) {
            // Cancel any ongoing speech
            speechSynthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = rate;
            utterance.pitch = 1.2;
            utterance.volume = 0.8;
            
            // Try to find a child-friendly voice or clear voice
            const voices = speechSynthesis.getVoices();
            const preferredVoice = voices.find(voice => 
                voice.name.includes('Google') || 
                voice.name.includes('Alex') || 
                voice.name.includes('Samantha')
            );
            
            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }
            
            speechSynthesis.speak(utterance);
        }
    }
    
    setupEventListeners() {
        // Game navigation
        document.querySelectorAll('.game-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchGame(e.target.dataset.game);
            });
        });
        
        // Speak buttons
        document.getElementById('speak-letter').addEventListener('click', () => {
            this.speak(this.currentLetter);
        });
        
        document.getElementById('speak-word').addEventListener('click', () => {
            if (this.currentWord) {
                this.speak(this.currentWord.word);
            }
        });
        
        // Word building clear button
        document.getElementById('clear-word').addEventListener('click', () => {
            this.clearBuiltWord();
        });
        
        // Play again button
        document.getElementById('play-again').addEventListener('click', () => {
            this.hideCelebration();
            this.initCurrentGame();
        });
        
        // Close celebration on background click
        document.getElementById('celebration').addEventListener('click', (e) => {
            if (e.target.id === 'celebration') {
                this.hideCelebration();
                this.initCurrentGame();
            }
        });
    }
    
    switchGame(gameName) {
        // Update active button
        document.querySelectorAll('.game-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-game="${gameName}"]`).classList.add('active');
        
        // Hide all games
        document.querySelectorAll('.game-container').forEach(container => {
            container.classList.add('hidden');
        });
        
        // Show selected game
        document.getElementById(`${gameName}-game`).classList.remove('hidden');
        
        this.currentGame = gameName;
        this.initCurrentGame();
    }
    
    initCurrentGame() {
        switch(this.currentGame) {
            case 'letters':
                this.initLetterGame();
                break;
            case 'words':
                this.initWordGame();
                break;
            case 'matching':
                this.initMatchingGame();
                break;
        }
    }
    
    // LETTER RECOGNITION GAME
    initLetterGame() {
        this.generateNewLetter();
        this.generateLetterOptions();
    }
    
    generateNewLetter() {
        // Focus on first 10 letters for 3-year-old
        const easyLetters = this.letters.slice(0, 10);
        this.currentLetter = easyLetters[Math.floor(Math.random() * easyLetters.length)];
        document.getElementById('target-letter').textContent = this.currentLetter;
        
        // Auto-speak the letter after a short delay
        setTimeout(() => {
            this.speak(this.currentLetter);
        }, 500);
    }
    
    generateLetterOptions() {
        const letterGrid = document.querySelector('.letter-grid');
        letterGrid.innerHTML = '';
        
        // Include the correct letter and 5 random others
        const options = [this.currentLetter];
        const easyLetters = this.letters.slice(0, 10);
        
        while (options.length < 6) {
            const randomLetter = easyLetters[Math.floor(Math.random() * easyLetters.length)];
            if (!options.includes(randomLetter)) {
                options.push(randomLetter);
            }
        }
        
        // Shuffle options
        options.sort(() => Math.random() - 0.5);
        
        options.forEach(letter => {
            const button = document.createElement('button');
            button.className = 'letter-option';
            button.textContent = letter;
            button.addEventListener('click', () => this.checkLetterAnswer(letter, button));
            letterGrid.appendChild(button);
        });
    }
    
    checkLetterAnswer(selectedLetter, buttonElement) {
        const isCorrect = selectedLetter === this.currentLetter;
        
        if (isCorrect) {
            buttonElement.classList.add('correct');
            this.scores.letters += 10;
            this.updateScore('letter-score', this.scores.letters);
            this.speak('Great job!', 1.0);
            this.animateSuccess();
            
            setTimeout(() => {
                if (this.scores.letters % 50 === 0) { // Celebrate every 5 correct answers
                    this.showCelebration();
                } else {
                    this.generateNewLetter();
                    this.generateLetterOptions();
                }
            }, 1500);
        } else {
            buttonElement.classList.add('wrong');
            this.speak(`Try again! Look for ${this.currentLetter}`, 0.9);
            
            setTimeout(() => {
                buttonElement.classList.remove('wrong');
            }, 600);
        }
    }
    
    // WORD BUILDING GAME
    initWordGame() {
        this.generateNewWord();
        this.clearBuiltWord();
        this.generateLetterBank();
    }
    
    generateNewWord() {
        this.currentWord = this.easyWords[Math.floor(Math.random() * this.easyWords.length)];
        document.getElementById('target-word').textContent = this.currentWord.word;
        
        // Update the word image (using emoji)
        const wordImage = document.querySelector('.word-image');
        wordImage.textContent = this.currentWord.image;
        wordImage.style.fontSize = '4rem';
        wordImage.style.background = 'none';
        wordImage.style.border = 'none';
        wordImage.style.boxShadow = 'none';
        
        // Auto-speak the word
        setTimeout(() => {
            this.speak(this.currentWord.word);
        }, 500);
    }
    
    generateLetterBank() {
        const letterBank = document.querySelector('.letter-bank');
        letterBank.innerHTML = '';
        
        // Include all letters from the word plus some extras
        const wordLetters = [...this.currentWord.word];
        const extraLetters = ['A', 'E', 'I', 'O', 'U', 'L', 'M', 'N', 'S', 'T'];
        const allLetters = [...wordLetters];
        
        // Add some extra letters that aren't in the word
        let extrasAdded = 0;
        while (extrasAdded < 3) {
            const extraLetter = extraLetters[Math.floor(Math.random() * extraLetters.length)];
            if (!allLetters.includes(extraLetter)) {
                allLetters.push(extraLetter);
                extrasAdded++;
            }
        }
        
        // Shuffle letters
        allLetters.sort(() => Math.random() - 0.5);
        
        allLetters.forEach((letter, index) => {
            const button = document.createElement('button');
            button.className = 'bank-letter';
            button.textContent = letter;
            button.dataset.letter = letter;
            button.dataset.index = index;
            button.addEventListener('click', () => this.addLetterToWord(letter, button));
            letterBank.appendChild(button);
        });
    }
    
    addLetterToWord(letter, buttonElement) {
        if (buttonElement.classList.contains('used')) return;
        
        this.builtWord.push({letter, element: buttonElement});
        buttonElement.classList.add('used');
        
        this.updateBuiltWordDisplay();
        this.speak(letter, 1.2);
        
        // Check if word is complete
        if (this.builtWord.length === this.currentWord.word.length) {
            setTimeout(() => this.checkWordComplete(), 500);
        }
    }
    
    updateBuiltWordDisplay() {
        const builtLettersContainer = document.getElementById('built-letters');
        builtLettersContainer.innerHTML = '';
        
        this.builtWord.forEach(({letter}) => {
            const letterSpan = document.createElement('span');
            letterSpan.className = 'built-letter';
            letterSpan.textContent = letter;
            builtLettersContainer.appendChild(letterSpan);
        });
    }
    
    checkWordComplete() {
        const builtWordStr = this.builtWord.map(item => item.letter).join('');
        const isCorrect = builtWordStr === this.currentWord.word;
        
        if (isCorrect) {
            this.scores.words += 20;
            this.updateScore('word-score', this.scores.words);
            this.speak(`Perfect! You spelled ${this.currentWord.word}!`, 0.9);
            this.animateSuccess();
            
            setTimeout(() => {
                if (this.scores.words % 60 === 0) { // Celebrate every 3 words
                    this.showCelebration();
                } else {
                    this.initWordGame();
                }
            }, 2000);
        } else {
            this.speak('Not quite right. Try again!', 0.9);
            setTimeout(() => {
                this.clearBuiltWord();
            }, 1000);
        }
    }
    
    clearBuiltWord() {
        this.builtWord = [];
        document.getElementById('built-letters').innerHTML = '';
        
        // Reset all letter bank buttons
        document.querySelectorAll('.bank-letter').forEach(btn => {
            btn.classList.remove('used');
        });
    }
    
    // LETTER MATCHING GAME
    initMatchingGame() {
        this.selectedMatchLetter = null;
        this.matchedPairs = [];
        this.generateMatchingLetters();
    }
    
    generateMatchingLetters() {
        // Use first 5 letters for 3-year-old
        const gameLetters = this.letters.slice(0, 5);
        
        const uppercaseRow = document.getElementById('uppercase-row');
        const lowercaseRow = document.getElementById('lowercase-row');
        
        uppercaseRow.innerHTML = '';
        lowercaseRow.innerHTML = '';
        
        // Shuffle the letters for each row
        const shuffledUpper = [...gameLetters].sort(() => Math.random() - 0.5);
        const shuffledLower = [...gameLetters].map(l => l.toLowerCase()).sort(() => Math.random() - 0.5);
        
        // Create uppercase buttons
        shuffledUpper.forEach(letter => {
            const button = document.createElement('button');
            button.className = 'match-letter';
            button.textContent = letter;
            button.dataset.letter = letter.toLowerCase();
            button.addEventListener('click', () => this.selectMatchLetter(letter.toLowerCase(), button));
            uppercaseRow.appendChild(button);
        });
        
        // Create lowercase buttons
        shuffledLower.forEach(letter => {
            const button = document.createElement('button');
            button.className = 'match-letter';
            button.textContent = letter;
            button.dataset.letter = letter;
            button.addEventListener('click', () => this.selectMatchLetter(letter, button));
            lowercaseRow.appendChild(button);
        });
    }
    
    selectMatchLetter(letter, buttonElement) {
        if (buttonElement.classList.contains('matched')) return;
        
        if (this.selectedMatchLetter === null) {
            // First selection
            this.selectedMatchLetter = {letter, element: buttonElement};
            buttonElement.classList.add('selected');
            this.speak(letter.toUpperCase(), 1.2);
        } else {
            // Second selection
            const isMatch = this.selectedMatchLetter.letter === letter;
            
            if (isMatch && this.selectedMatchLetter.element !== buttonElement) {
                // Correct match!
                this.selectedMatchLetter.element.classList.remove('selected');
                this.selectedMatchLetter.element.classList.add('matched');
                buttonElement.classList.add('matched');
                
                this.matchedPairs.push(letter);
                this.scores.matching += 15;
                this.updateScore('match-score', this.scores.matching);
                this.speak('Perfect match!', 1.0);
                
                this.selectedMatchLetter = null;
                
                // Check if all pairs are matched
                if (this.matchedPairs.length === 5) {
                    setTimeout(() => {
                        this.showCelebration();
                    }, 1000);
                }
            } else {
                // Wrong match or same button
                this.speak('Try again!', 0.9);
                this.selectedMatchLetter.element.classList.remove('selected');
                this.selectedMatchLetter = null;
            }
        }
    }
    
    // UTILITY FUNCTIONS
    updateScore(elementId, score) {
        document.getElementById(elementId).textContent = score;
    }
    
    animateSuccess() {
        // Animate F1 car
        const car = document.getElementById('player-car');
        if (car) {
            car.style.transform = 'translateX(300px) scale(1.2)';
            setTimeout(() => {
                car.style.transform = '';
            }, 1000);
        }
        
        // Animate Spiderman
        const spiderman = document.getElementById('spiderman');
        if (spiderman) {
            spiderman.style.transform = 'translateY(-30px) rotate(360deg) scale(1.2)';
            setTimeout(() => {
                spiderman.style.transform = '';
            }, 1000);
        }
    }
    
    showCelebration() {
        const modal = document.getElementById('celebration');
        modal.classList.remove('hidden');
        this.speak('Wow! You are amazing! You are a reading champion!', 0.8);
        
        // Add some confetti effect with emojis
        this.createConfetti();
    }
    
    hideCelebration() {
        document.getElementById('celebration').classList.add('hidden');
    }
    
    createConfetti() {
        const confettiEmojis = ['🎉', '🎊', '⭐', '🏆', '🎈', '🌟', '💫', '✨'];
        const container = document.body;
        
        for (let i = 0; i < 15; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.textContent = confettiEmojis[Math.floor(Math.random() * confettiEmojis.length)];
                confetti.style.position = 'fixed';
                confetti.style.left = Math.random() * 100 + '%';
                confetti.style.top = '-50px';
                confetti.style.fontSize = '2rem';
                confetti.style.zIndex = '10000';
                confetti.style.pointerEvents = 'none';
                confetti.style.transition = 'all 3s ease-out';
                
                container.appendChild(confetti);
                
                // Animate falling
                setTimeout(() => {
                    confetti.style.top = '100vh';
                    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
                    confetti.style.opacity = '0';
                }, 100);
                
                // Remove element
                setTimeout(() => {
                    container.removeChild(confetti);
                }, 3200);
            }, i * 200);
        }
    }
}

// Initialize the game when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait for voices to load
    if ('speechSynthesis' in window) {
        speechSynthesis.onvoiceschanged = () => {
            console.log('Voices loaded');
        };
    }
    
    new ReadingRacer();
});

// Add some fun sound effects using Web Audio API
class SoundEffects {
    constructor() {
        this.audioContext = null;
        this.init();
    }
    
    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }
    
    playSuccess() {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C5
        oscillator.frequency.setValueAtTime(659.25, this.audioContext.currentTime + 0.1); // E5
        oscillator.frequency.setValueAtTime(783.99, this.audioContext.currentTime + 0.2); // G5
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.5);
    }
}

// Initialize sound effects
const soundEffects = new SoundEffects();