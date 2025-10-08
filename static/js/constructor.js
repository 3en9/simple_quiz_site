let questionCount = 0;

function addQuestion() {
    questionCount++;
    const questionsContainer = document.getElementById('questions-container');
    
    const questionBlock = document.createElement('div');
    questionBlock.className = 'question-block';
    questionBlock.innerHTML = `
        <h3>Вопрос ${questionCount}</h3>
        <textarea placeholder="Текст вопроса" style="width: 100%; height: 60px; padding: 10px; margin: 10px 0;"></textarea>
        
        <div style="display: flex; align-items: center; margin: 10px 0;">
            <label style="margin-right: 10px;">Вес вопроса:</label>
            <input type="number" class="question-weight" value="1" min="1" max="10" style="width: 80px; padding: 5px;">
            <span style="margin-left: 5px; color: #666;">(1-10 баллов)</span>
        </div>
        
        <h4>Варианты ответов:</h4>
        <div class="options-container">
            <div class="option-row">
                <input type="radio" name="correct-${questionCount}" value="0">
                <input type="text" placeholder="Вариант ответа 1">
                <button type="button" class="btn-small" onclick="removeOption(this)">×</button>
            </div>
            <div class="option-row">
                <input type="radio" name="correct-${questionCount}" value="1">
                <input type="text" placeholder="Вариант ответа 2">
                <button type="button" class="btn-small" onclick="removeOption(this)">×</button>
            </div>
        </div>
        
        <button type="button" class="btn-small" onclick="addOption(this)">+ Добавить вариант</button>
        <button type="button" class="btn-small" onclick="removeQuestion(this)" style="float: right;">Удалить вопрос</button>
    `;
    
    questionsContainer.appendChild(questionBlock);
}

function addOption(button) {
    const optionsContainer = button.previousElementSibling;
    const optionCount = optionsContainer.children.length;
    
    const optionRow = document.createElement('div');
    optionRow.className = 'option-row';
    optionRow.innerHTML = `
        <input type="radio" name="${button.closest('.question-block').querySelector('input[type="radio"]').name}" value="${optionCount}">
        <input type="text" placeholder="Вариант ответа ${optionCount + 1}">
        <button type="button" class="btn-small" onclick="removeOption(this)">×</button>
    `;
    
    optionsContainer.appendChild(optionRow);
}

function removeOption(button) {
    const optionRow = button.parentElement;
    const optionsContainer = optionRow.parentElement;
    
    if (optionsContainer.children.length > 1) {
        optionRow.remove();
        // Перенумеровать радиокнопки
        Array.from(optionsContainer.children).forEach((row, index) => {
            row.querySelector('input[type="radio"]').value = index;
        });
    }
}

function removeQuestion(button) {
    const questionBlock = button.closest('.question-block');
    const questions = document.querySelectorAll('.question-block');
    
    if (questions.length > 1) {
        questionBlock.remove();
        questionCount--;
        // Перенумеровать вопросы
        document.querySelectorAll('.question-block').forEach((block, index) => {
            block.querySelector('h3').textContent = `Вопрос ${index + 1}`;
        });
    }
}

function generateJSON() {
    const testData = {
        name: document.getElementById('test-name').value || 'Новый тест',
        questions: []
    };

    document.querySelectorAll('.question-block').forEach(block => {
        const textarea = block.querySelector('textarea');
        const questionText = textarea ? textarea.value : '';
        
        const weightInput = block.querySelector('.question-weight');
        const weight = weightInput ? parseInt(weightInput.value) : 1;
        
        const options = [];
        let correct = -1;

        block.querySelectorAll('.option-row').forEach((row, index) => {
            const input = row.querySelector('input[type="text"]');
            const optionText = input ? input.value : '';
            
            if (optionText) {
                options.push(optionText);
                const radio = row.querySelector('input[type="radio"]');
                if (radio && radio.checked) {
                    correct = index;
                }
            }
        });

        if (questionText && options.length > 0 && correct !== -1) {
            testData.questions.push({
                text: questionText,
                options: options,
                correct: correct,
                weight: weight
            });
        }
    });

    const jsonOutput = document.getElementById('json-output');
    jsonOutput.textContent = JSON.stringify(testData, null, 2);
    
    return testData;
}

function saveTest() {
    const testData = generateJSON();
    
    // Проверка на пустой тест
    if (testData.questions.length === 0) {
        alert('Добавьте хотя бы один вопрос с вариантами ответов!');
        return;
    }
    
    // Отправка на сервер
    fetch('/api/save_test', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(testData)
    })
    .then(response => response.json())
    .then(data => {
        alert('Тест сохранен!');
    })
    .catch(error => {
        console.error('Ошибка:', error);
    });
    window.location.href = '/';
}

// Добавляем первый вопрос при загрузке
document.addEventListener('DOMContentLoaded', function() {
    addQuestion();
});