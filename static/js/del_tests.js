async function loadTests() {
    try {
        const response = await fetch('/api/tests');
        const tests = await response.json();
        
        const testsList = document.getElementById('tests-list');
        const emptyState = document.getElementById('empty-state');
        
        if (tests.length === 0) {
            emptyState.innerHTML = 'Нет созданных тестов';
            return;
        }
        
        testsList.innerHTML = '';
        
        tests.forEach(test => {
            const testItem = document.createElement('div');
            testItem.className = 'test-item';
            testItem.innerHTML = `
                <div class="test-info">
                    <strong>${test.name}</strong>
                    <div style="font-size: 0.9em; color: #666;">
                        Вопросов: ${test.questions_count}
                    </div>
                </div>
                <div class="test-actions">
                    <button class="btn btn-danger" onclick="deleteTest(${test.id})">Удалить</button>
                </div>
            `;
            testsList.appendChild(testItem);
        });
        
    } catch (error) {
        console.error('Ошибка загрузки тестов:', error);
        document.getElementById('empty-state').innerHTML = 'Ошибка загрузки тестов';
    }
}

async function deleteTest(testId) {
    if (!confirm(`Удалить тест ${testId}? Это действие нельзя отменить.`)) {
        return;
    }
    
    try {
        const response = await fetch(`/api/delete_test/${testId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert(result.message);
            loadTests(); // Перезагружаем список
        } else {
            alert('Ошибка: ' + result.error);
        }
    } catch (error) {
        console.error('Ошибка удаления:', error);
        alert('Ошибка при удалении теста');
    }
    window.location.href = '/';
}

// Загружаем тесты при загрузке страницы
document.addEventListener('DOMContentLoaded', loadTests);