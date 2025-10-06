document.addEventListener('DOMContentLoaded', function() {
    loadTests();
});

async function loadTests() {
    try {
        const response = await fetch('/api/tests');
        const tests = await response.json();
        
        const quizList = document.getElementById('quiz-list');
        quizList.innerHTML = '';
        
        tests.forEach(test => {
            const quizItem = document.createElement('div');
            quizItem.className = 'quiz-item';
            quizItem.innerHTML = `
                <div class="quiz-info">
                    <div class="quiz-title">${test.name}</div>
                    <div class="quiz-meta">${test.questions_count} вопросов</div>
                </div>
                <a href="/test/${test.id}" class="btn">Начать тест</a>
            `;
            quizList.appendChild(quizItem);
        });
    } catch (error) {
        console.error('Ошибка загрузки тестов:', error);
    }
}