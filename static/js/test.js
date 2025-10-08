let userAnswers = [];
let testData = {}; // Храним все данные теста
let userName = '';

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('start-test').addEventListener('click', startTest);
    document.getElementById('finish-btn').addEventListener('click', finishTest);
});

async function startTest() {
    userName = document.getElementById('user-name').value.trim();
    
    if (!userName) {
        alert('Пожалуйста, введите ваше имя');
        return;
    }
    
    // Загружаем вопросы ПЕРЕД показом теста
    await loadQuestions();
    
    document.getElementById('user-form').style.display = 'none';
    document.getElementById('test-container').style.display = 'block';
    
    showAllQuestions();
}

async function loadQuestions() {
    const testId = window.location.pathname.split('/').pop();
    const response = await fetch(`/api/test/${testId}/questions`);
    testData = await response.json(); // Сохраняем все данные
    
    // Инициализируем массив ответов
    userAnswers = new Array(testData.questions.length).fill(null);
}

function showAllQuestions() {
    document.getElementById('test-title').textContent = testData.name;
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';
    
    testData.questions.forEach((question, index) => {
        // Заголовок вопроса
        const questionTitle = document.createElement('h3');
        questionTitle.textContent = `Вопрос ${index + 1} (${question.weight} балл):`;
        questionTitle.style.marginTop = '20px';
        questionTitle.style.color = '#2c3e50';
        optionsContainer.appendChild(questionTitle);
        
        // Текст вопроса
        const questionText = document.createElement('p');
        questionText.textContent = question.text;
        questionText.style.marginBottom = '15px';
        optionsContainer.appendChild(questionText);
        
        // Варианты ответов
        question.options.forEach((option, optionIndex) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = `question-${index}`;
            radio.value = optionIndex;
            radio.checked = userAnswers[index] === optionIndex;
            
            radio.addEventListener('change', () => {
                userAnswers[index] = optionIndex;
            });
            
            const label = document.createElement('label');
            label.textContent = option;
            label.style.marginLeft = '10px';
            
            optionElement.appendChild(radio);
            optionElement.appendChild(label);
            optionsContainer.appendChild(optionElement);
        });
    });
}

function finishTest() {
    const unanswered = userAnswers.filter(answer => answer === null).length;
    
    if (unanswered > 0) {
        if (!confirm(`Вы ответили не на все вопросы. Осталось: ${unanswered}. Завершить тест?`)) {
            return;
        }
    }
    
    let totalWeight = 0;
    let earnedWeight = 0;
    let correctAnswersCount = 0;
    
    testData.questions.forEach((question, index) => {
        const weight = question.weight || 1;
        totalWeight += weight;
        
        if (userAnswers[index] === question.correct) {
            earnedWeight += weight;
            correctAnswersCount++;
        }
    });
    
    const score = Math.round((earnedWeight / totalWeight) * 100);
    
    alert(`${userName}, тест завершен!\n\nПравильных ответов: ${correctAnswersCount} из ${testData.questions.length}\nНабрано баллов: ${earnedWeight} из ${totalWeight}\nРезультат: ${score}%`);
    window.location.href = '/';
}