// Firebase 설정
const firebaseConfig = {
    apiKey: "AIzaSyBXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX", // 실제 Firebase 프로젝트 키로 교체 필요
    authDomain: "multiplication-game-xxxxx.firebaseapp.com",
    databaseURL: "https://multiplication-game-xxxxx-default-rtdb.firebaseio.com",
    projectId: "multiplication-game-xxxxx",
    storageBucket: "multiplication-game-xxxxx.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdefghijklmnop"
};

// Firebase 초기화
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// 게임 상태 관리
class MultiplicationGame {
    constructor() {
        this.currentLevel = 1;
        this.score = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.currentProblem = null;
        this.gameStarted = false;
        this.soundEnabled = true;
        this.playerName = '게스트';
        this.playerId = this.generatePlayerId();
        this.currentRank = 0;
        this.rankingData = {};
        this.currentTab = 'total';
        
        this.initializeElements();
        this.attachEventListeners();
        this.showNicknameModal();
    }

    initializeElements() {
        // DOM 요소들
        this.elements = {
            character: document.getElementById('mainCharacter'),
            characterSpeech: document.getElementById('characterSpeech'),
            playerName: document.getElementById('playerName'),
            score: document.getElementById('score'),
            level: document.getElementById('level'),
            streak: document.getElementById('streak'),
            problemText: document.getElementById('problemText'),
            problemType: document.getElementById('problemType'),
            answerInput: document.getElementById('answerInput'),
            submitBtn: document.getElementById('submitBtn'),
            choicesSection: document.getElementById('choicesSection'),
            feedbackMessage: document.getElementById('feedbackMessage'),
            explanation: document.getElementById('explanation'),
            newProblemBtn: document.getElementById('newProblemBtn'),
            hintBtn: document.getElementById('hintBtn'),
            rankingBtn: document.getElementById('rankingBtn'),
            resetBtn: document.getElementById('resetBtn'),
            nicknameModal: document.getElementById('nicknameModal'),
            nicknameInput: document.getElementById('nicknameInput'),
            nicknameSubmitBtn: document.getElementById('nicknameSubmitBtn'),
            levelModal: document.getElementById('levelModal'),
            rankingModal: document.getElementById('rankingModal'),
            rankingList: document.getElementById('rankingList'),
            refreshRankingBtn: document.getElementById('refreshRankingBtn'),
            closeRankingBtn: document.getElementById('closeRankingBtn'),
            gameOverModal: document.getElementById('gameOverModal'),
            finalScore: document.getElementById('finalScore'),
            maxStreak: document.getElementById('maxStreak'),
            currentRank: document.getElementById('currentRank'),
            playAgainBtn: document.getElementById('playAgainBtn'),
            correctSound: document.getElementById('correctSound'),
            wrongSound: document.getElementById('wrongSound'),
            buttonSound: document.getElementById('buttonSound')
        };

        // 캐릭터 감정 표현 배열
        this.characterEmotions = {
            happy: ['🐻', '🐰', '🐱', '🐶', '🦊'],
            sad: ['😢', '😔', '😞'],
            thinking: ['🤔', '💭', '🧠'],
            excited: ['🎉', '🌟', '✨', '🎊']
        };

        // 문제 타입별 설정
        this.problemTypes = {
            1: { // 쉬움: 몇십 × 몇
                name: '몇십 × 몇',
                generate: () => this.generateTensBySingle(),
                explanation: (problem) => this.explainTensBySingle(problem)
            },
            2: { // 보통: 몇십 × 몇십
                name: '몇십 × 몇십',
                generate: () => this.generateTensByTens(),
                explanation: (problem) => this.explainTensByTens(problem)
            },
            3: { // 어려움: 세자리수 × 한자리수
                name: '세자리수 × 한자리수',
                generate: () => this.generateThreeBySingle(),
                explanation: (problem) => this.explainThreeBySingle(problem)
            },
            4: { // 매우 어려움: 세자리수 × 두자리수
                name: '세자리수 × 두자리수',
                generate: () => this.generateThreeByTwo(),
                explanation: (problem) => this.explainThreeByTwo(problem)
            }
        };
    }

    attachEventListeners() {
        // 답안 제출
        this.elements.submitBtn.addEventListener('click', () => this.submitAnswer());
        this.elements.answerInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.submitAnswer();
        });

        // 게임 컨트롤
        this.elements.newProblemBtn.addEventListener('click', () => this.generateNewProblem());
        this.elements.hintBtn.addEventListener('click', () => this.showHint());
        this.elements.rankingBtn.addEventListener('click', () => this.showRanking());
        this.elements.resetBtn.addEventListener('click', () => this.resetGame());

        // 닉네임 입력
        this.elements.nicknameSubmitBtn.addEventListener('click', () => this.submitNickname());
        this.elements.nicknameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.submitNickname();
        });

        // 레벨 선택
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentLevel = parseInt(e.currentTarget.dataset.level);
                this.startGame();
            });
        });

        // 랭킹 탭
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchRankingTab(e.currentTarget.dataset.tab);
            });
        });

        // 랭킹 컨트롤
        this.elements.refreshRankingBtn.addEventListener('click', () => this.loadRanking());
        this.elements.closeRankingBtn.addEventListener('click', () => this.hideModal('rankingModal'));

        // 다시 플레이
        this.elements.playAgainBtn.addEventListener('click', () => {
            this.hideModal('gameOverModal');
            this.resetGame();
            this.showLevelModal();
        });

        // 캐릭터 클릭 이벤트
        this.elements.character.addEventListener('click', () => this.characterInteraction());
    }

    // 문제 생성 함수들
    generateTensBySingle() {
        const tens = Math.floor(Math.random() * 9 + 1) * 10; // 10, 20, 30, ..., 90
        const single = Math.floor(Math.random() * 9 + 1); // 1, 2, 3, ..., 9
        const answer = tens * single;
        
        return {
            num1: tens,
            num2: single,
            answer: answer,
            display: `${tens} × ${single} = ?`,
            type: 'tensBySingle'
        };
    }

    generateTensByTens() {
        const tens1 = Math.floor(Math.random() * 9 + 1) * 10; // 10, 20, 30, ..., 90
        const tens2 = Math.floor(Math.random() * 9 + 1) * 10; // 10, 20, 30, ..., 90
        const answer = tens1 * tens2;
        
        return {
            num1: tens1,
            num2: tens2,
            answer: answer,
            display: `${tens1} × ${tens2} = ?`,
            type: 'tensByTens'
        };
    }

    generateThreeBySingle() {
        const three = Math.floor(Math.random() * 900 + 100); // 100, 101, 102, ..., 999
        const single = Math.floor(Math.random() * 9 + 1); // 1, 2, 3, ..., 9
        const answer = three * single;
        
        return {
            num1: three,
            num2: single,
            answer: answer,
            display: `${three} × ${single} = ?`,
            type: 'threeBySingle'
        };
    }

    generateThreeByTwo() {
        const three = Math.floor(Math.random() * 900 + 100); // 100, 101, 102, ..., 999
        const two = Math.floor(Math.random() * 90 + 10); // 10, 11, 12, ..., 99
        const answer = three * two;
        
        return {
            num1: three,
            num2: two,
            answer: answer,
            display: `${three} × ${two} = ?`,
            type: 'threeByTwo'
        };
    }

    // 해설 함수들
    explainTensBySingle(problem) {
        const { num1, num2, answer } = problem;
        return `💡 해설: ${num1} × ${num2} = ${answer}\n\n${num1}은 ${num1/10}십이므로, ${num1/10}십 × ${num2} = ${answer/10}십 = ${answer}입니다.`;
    }

    explainTensByTens(problem) {
        const { num1, num2, answer } = problem;
        return `💡 해설: ${num1} × ${num2} = ${answer}\n\n${num1}은 ${num1/10}십, ${num2}는 ${num2/10}십이므로, ${num1/10}십 × ${num2/10}십 = ${answer/100}백 = ${answer}입니다.`;
    }

    explainThreeBySingle(problem) {
        const { num1, num2, answer } = problem;
        const hundreds = Math.floor(num1 / 100);
        const tens = Math.floor((num1 % 100) / 10);
        const ones = num1 % 10;
        
        return `💡 해설: ${num1} × ${num2} = ${answer}\n\n${num1} = ${hundreds}백 + ${tens}십 + ${ones}이므로,\n(${hundreds}백 × ${num2}) + (${tens}십 × ${num2}) + (${ones} × ${num2}) = ${hundreds * num2 * 100} + ${tens * num2 * 10} + ${ones * num2} = ${answer}입니다.`;
    }

    explainThreeByTwo(problem) {
        const { num1, num2, answer } = problem;
        const tens = Math.floor(num2 / 10);
        const ones = num2 % 10;
        
        return `💡 해설: ${num1} × ${num2} = ${answer}\n\n${num2} = ${tens}십 + ${ones}이므로,\n${num1} × ${num2} = ${num1} × (${tens}십 + ${ones}) = (${num1} × ${tens}십) + (${num1} × ${ones}) = ${num1 * tens * 10} + ${num1 * ones} = ${answer}입니다.`;
    }

    // Firebase 관련 함수들
    generatePlayerId() {
        return 'player_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    submitNickname() {
        const nickname = this.elements.nicknameInput.value.trim();
        if (nickname.length < 2) {
            alert('닉네임은 2자 이상 입력해주세요!');
            return;
        }
        
        this.playerName = nickname;
        this.elements.playerName.textContent = nickname;
        this.hideModal('nicknameModal');
        this.showLevelModal();
    }

    showNicknameModal() {
        this.elements.nicknameModal.style.display = 'flex';
        this.elements.nicknameInput.focus();
    }

    // 랭킹 관련 함수들
    showRanking() {
        this.playSound('buttonSound');
        this.showModal('rankingModal');
        this.loadRanking();
    }

    switchRankingTab(tab) {
        this.currentTab = tab;
        
        // 탭 버튼 활성화 상태 변경
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        
        this.displayRanking();
    }

    async loadRanking() {
        try {
            this.elements.rankingList.innerHTML = '<div class="loading">랭킹을 불러오는 중...</div>';
            
            // Firebase에서 랭킹 데이터 가져오기
            const snapshot = await database.ref('players').once('value');
            const players = snapshot.val() || {};
            
            // 데이터 정리 및 정렬
            this.rankingData = this.processRankingData(players);
            this.displayRanking();
            
        } catch (error) {
            console.error('랭킹 로드 실패:', error);
            this.elements.rankingList.innerHTML = '<div class="loading">랭킹을 불러올 수 없습니다.</div>';
        }
    }

    processRankingData(players) {
        const processed = {
            total: [],
            level1: [],
            level2: [],
            level3: [],
            level4: []
        };

        Object.values(players).forEach(player => {
            if (player.totalScore > 0) {
                processed.total.push(player);
            }
            if (player.levelScores && player.levelScores[1] > 0) {
                processed.level1.push({...player, score: player.levelScores[1]});
            }
            if (player.levelScores && player.levelScores[2] > 0) {
                processed.level2.push({...player, score: player.levelScores[2]});
            }
            if (player.levelScores && player.levelScores[3] > 0) {
                processed.level3.push({...player, score: player.levelScores[3]});
            }
            if (player.levelScores && player.levelScores[4] > 0) {
                processed.level4.push({...player, score: player.levelScores[4]});
            }
        });

        // 각 카테고리별로 점수 순으로 정렬
        Object.keys(processed).forEach(key => {
            processed[key].sort((a, b) => {
                const scoreA = key === 'total' ? a.totalScore : a.score;
                const scoreB = key === 'total' ? b.totalScore : b.score;
                return scoreB - scoreA;
            });
        });

        return processed;
    }

    displayRanking() {
        const data = this.rankingData[this.currentTab] || [];
        
        if (data.length === 0) {
            this.elements.rankingList.innerHTML = '<div class="loading">아직 랭킹 데이터가 없습니다.</div>';
            return;
        }

        let html = '';
        data.forEach((player, index) => {
            const rank = index + 1;
            const isCurrentPlayer = player.id === this.playerId;
            const score = this.currentTab === 'total' ? player.totalScore : player.score;
            const levelName = this.getLevelName(this.currentTab);
            
            html += `
                <div class="ranking-item ${isCurrentPlayer ? 'current-player' : ''}">
                    <div class="rank-number ${rank <= 3 ? `rank${rank}` : ''}">${rank}</div>
                    <div class="player-info">
                        <div class="player-name">${player.name}</div>
                        <div class="player-stats">
                            <span>최고 연속: ${player.maxStreak}문제</span>
                            <span>플레이 횟수: ${player.playCount || 0}회</span>
                        </div>
                    </div>
                    <div class="score-info">
                        <div class="total-score">${score.toLocaleString()}</div>
                        <div class="level-info">${levelName}</div>
                    </div>
                </div>
            `;
        });

        this.elements.rankingList.innerHTML = html;
    }

    getLevelName(tab) {
        const levelNames = {
            'total': '전체',
            'level1': '쉬움',
            'level2': '보통',
            'level3': '어려움',
            'level4': '매우어려움'
        };
        return levelNames[tab] || '전체';
    }

    async saveScore() {
        try {
            const playerData = {
                id: this.playerId,
                name: this.playerName,
                totalScore: this.score,
                maxStreak: this.maxStreak,
                currentLevel: this.currentLevel,
                lastPlayed: Date.now(),
                playCount: 1
            };

            // 기존 데이터가 있는지 확인
            const existingPlayer = await database.ref(`players/${this.playerId}`).once('value');
            if (existingPlayer.exists()) {
                const existing = existingPlayer.val();
                playerData.totalScore = Math.max(existing.totalScore || 0, this.score);
                playerData.maxStreak = Math.max(existing.maxStreak || 0, this.maxStreak);
                playerData.playCount = (existing.playCount || 0) + 1;
                playerData.levelScores = existing.levelScores || {};
            } else {
                playerData.levelScores = {};
            }

            // 현재 레벨 점수 업데이트
            playerData.levelScores[this.currentLevel] = Math.max(
                playerData.levelScores[this.currentLevel] || 0,
                this.score
            );

            // Firebase에 저장
            await database.ref(`players/${this.playerId}`).set(playerData);
            
            // 현재 플레이어의 랭킹 계산
            this.calculateCurrentRank();
            
        } catch (error) {
            console.error('점수 저장 실패:', error);
        }
    }

    async calculateCurrentRank() {
        try {
            const snapshot = await database.ref('players').once('value');
            const players = snapshot.val() || {};
            
            const sortedPlayers = Object.values(players)
                .filter(p => p.totalScore > 0)
                .sort((a, b) => b.totalScore - a.totalScore);
            
            const playerIndex = sortedPlayers.findIndex(p => p.id === this.playerId);
            this.currentRank = playerIndex >= 0 ? playerIndex + 1 : 0;
            
        } catch (error) {
            console.error('랭킹 계산 실패:', error);
        }
    }

    // 게임 진행 함수들
    startGame() {
        this.hideModal('levelModal');
        this.gameStarted = true;
        this.updateCharacter('excited', '게임을 시작해보자!');
        this.generateNewProblem();
    }

    generateNewProblem() {
        this.playSound('buttonSound');
        this.clearFeedback();
        
        const problemType = this.problemTypes[this.currentLevel];
        this.currentProblem = problemType.generate();
        
        this.elements.problemText.textContent = this.currentProblem.display;
        this.elements.problemType.textContent = problemType.name;
        this.elements.answerInput.value = '';
        this.elements.answerInput.focus();
        
        this.updateCharacter('thinking', '이 문제를 풀어보자!');
        
        // 난이도에 따라 선택지 표시
        if (this.currentLevel <= 2) {
            this.showChoices();
        } else {
            this.hideChoices();
        }
    }

    showChoices() {
        const choices = this.generateChoices();
        const choiceButtons = this.elements.choicesSection.querySelectorAll('.choice-btn');
        
        choiceButtons.forEach((btn, index) => {
            btn.textContent = choices[index];
            btn.dataset.answer = choices[index];
            btn.addEventListener('click', (e) => this.selectChoice(e.target.dataset.answer));
        });
        
        this.elements.choicesSection.style.display = 'block';
    }

    hideChoices() {
        this.elements.choicesSection.style.display = 'none';
    }

    generateChoices() {
        const correctAnswer = this.currentProblem.answer;
        const choices = [correctAnswer];
        
        // 오답 선택지 생성
        while (choices.length < 4) {
            let wrongAnswer;
            if (this.currentLevel <= 2) {
                // 쉬운 문제는 ±10~50 범위
                wrongAnswer = correctAnswer + (Math.random() - 0.5) * 100;
            } else {
                // 어려운 문제는 ±100~500 범위
                wrongAnswer = correctAnswer + (Math.random() - 0.5) * 1000;
            }
            
            wrongAnswer = Math.max(0, Math.round(wrongAnswer));
            if (!choices.includes(wrongAnswer)) {
                choices.push(wrongAnswer);
            }
        }
        
        return this.shuffleArray(choices);
    }

    selectChoice(selectedAnswer) {
        this.playSound('buttonSound');
        const isCorrect = parseInt(selectedAnswer) === this.currentProblem.answer;
        this.checkAnswer(isCorrect, parseInt(selectedAnswer));
    }

    submitAnswer() {
        const userAnswer = parseInt(this.elements.answerInput.value);
        if (isNaN(userAnswer)) {
            this.showFeedback('숫자를 입력해주세요!', 'wrong');
            return;
        }
        
        this.playSound('buttonSound');
        const isCorrect = userAnswer === this.currentProblem.answer;
        this.checkAnswer(isCorrect, userAnswer);
    }

    checkAnswer(isCorrect, userAnswer) {
        if (isCorrect) {
            this.handleCorrectAnswer();
        } else {
            this.handleWrongAnswer(userAnswer);
        }
    }

    handleCorrectAnswer() {
        this.score += this.getScoreForLevel();
        this.streak++;
        this.maxStreak = Math.max(this.maxStreak, this.streak);
        
        this.updateScore();
        this.showFeedback('🎉 정답입니다! 잘했어요!', 'correct');
        this.updateCharacter('happy', '와! 정말 잘했어!');
        this.playSound('correctSound');
        
        // 연속 정답에 따른 특별 효과
        if (this.streak % 5 === 0) {
            this.showCelebration();
            this.updateCharacter('excited', `${this.streak}문제 연속 정답! 대단해!`);
        }
        
        // 게임 종료 조건 (레벨별로 다른 목표 점수)
        const targetScores = [100, 200, 300, 500]; // 쉬움, 보통, 어려움, 매우어려움
        const targetScore = targetScores[this.currentLevel - 1];
        
        if (this.score >= targetScore) {
            setTimeout(() => this.endGame(), 2000);
        } else {
            setTimeout(() => this.generateNewProblem(), 2000);
        }
    }

    handleWrongAnswer(userAnswer) {
        this.streak = 0;
        this.updateScore();
        this.showFeedback(`❌ 틀렸습니다. 정답은 ${this.currentProblem.answer}입니다.`, 'wrong');
        this.updateCharacter('sad', '괜찮아! 다시 해보자!');
        this.playSound('wrongSound');
        
        // 해설 표시
        const problemType = this.problemTypes[this.currentLevel];
        this.showExplanation(problemType.explanation(this.currentProblem));
        
        setTimeout(() => this.generateNewProblem(), 3000);
    }

    getScoreForLevel() {
        const baseScore = [10, 20, 30, 50];
        const streakBonus = Math.floor(this.streak / 3) * 5;
        return baseScore[this.currentLevel - 1] + streakBonus;
    }

    showFeedback(message, type) {
        this.elements.feedbackMessage.textContent = message;
        this.elements.feedbackMessage.className = `feedback-message ${type}`;
    }

    showExplanation(explanation) {
        this.elements.explanation.textContent = explanation;
        this.elements.explanation.style.display = 'block';
    }

    clearFeedback() {
        this.elements.feedbackMessage.textContent = '';
        this.elements.feedbackMessage.className = 'feedback-message';
        this.elements.explanation.style.display = 'none';
    }

    updateScore() {
        this.elements.score.textContent = this.score;
        this.elements.level.textContent = this.currentLevel;
        this.elements.streak.textContent = this.streak;
    }

    updateCharacter(emotion, message) {
        const emotions = this.characterEmotions[emotion];
        const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
        
        this.elements.character.textContent = randomEmotion;
        this.elements.character.className = `character ${emotion}`;
        this.elements.characterSpeech.textContent = message;
        
        // 3초 후 기본 상태로 복귀
        setTimeout(() => {
            this.elements.character.textContent = '🐻';
            this.elements.character.className = 'character';
        }, 3000);
    }

    characterInteraction() {
        const messages = [
            '힘내! 곱셈은 연습하면 쉬워져!',
            '정답을 맞추면 점수가 올라가!',
            '연속으로 맞추면 보너스 점수가 있어!',
            '틀려도 괜찮아! 해설을 보고 다시 해보자!',
            '난이도를 바꿔서 도전해보자!'
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        this.updateCharacter('happy', randomMessage);
    }

    showHint() {
        if (!this.currentProblem) return;
        
        this.playSound('buttonSound');
        const { num1, num2, answer } = this.currentProblem;
        
        let hint = '';
        switch (this.currentProblem.type) {
            case 'tensBySingle':
                hint = `힌트: ${num1}은 ${num1/10}십이에요!`;
                break;
            case 'tensByTens':
                hint = `힌트: ${num1}은 ${num1/10}십, ${num2}는 ${num2/10}십이에요!`;
                break;
            case 'threeBySingle':
                hint = `힌트: ${num1}을 백, 십, 일의 자리로 나누어 계산해보세요!`;
                break;
            case 'threeByTwo':
                hint = `힌트: ${num2}를 십의 자리와 일의 자리로 나누어 계산해보세요!`;
                break;
        }
        
        this.updateCharacter('thinking', hint);
    }

    showCelebration() {
        const celebration = document.createElement('div');
        celebration.className = 'celebration';
        document.body.appendChild(celebration);
        
        // 색종이 효과
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'][Math.floor(Math.random() * 5)];
            confetti.style.animationDelay = Math.random() * 3 + 's';
            celebration.appendChild(confetti);
        }
        
        setTimeout(() => {
            document.body.removeChild(celebration);
        }, 3000);
    }

    resetGame() {
        this.score = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.currentProblem = null;
        this.gameStarted = false;
        
        this.updateScore();
        this.clearFeedback();
        this.updateCharacter('happy', '게임을 다시 시작해보자!');
    }

    async endGame() {
        // 점수 저장
        await this.saveScore();
        
        // 게임 오버 모달 표시
        this.elements.finalScore.textContent = this.score;
        this.elements.maxStreak.textContent = this.maxStreak;
        this.elements.currentRank.textContent = this.currentRank > 0 ? `${this.currentRank}위` : '-';
        
        this.showModal('gameOverModal');
        this.updateCharacter('excited', `총 ${this.score}점을 획득했어!`);
    }

    showLevelModal() {
        this.elements.levelModal.style.display = 'flex';
    }

    showModal(modalId) {
        this.elements[modalId].style.display = 'flex';
    }

    hideModal(modalId) {
        this.elements[modalId].style.display = 'none';
    }

    playSound(soundId) {
        if (this.soundEnabled) {
            const sound = this.elements[soundId];
            sound.currentTime = 0;
            sound.play().catch(e => console.log('소리 재생 실패:', e));
        }
    }

    // 유틸리티 함수
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    const game = new MultiplicationGame();
    
    // 키보드 단축키
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && game.elements.answerInput === document.activeElement) {
            game.submitAnswer();
        }
        if (e.key === 'n' || e.key === 'N') {
            game.generateNewProblem();
        }
        if (e.key === 'h' || e.key === 'H') {
            game.showHint();
        }
        if (e.key === 'r' || e.key === 'R') {
            game.resetGame();
        }
    });
});
