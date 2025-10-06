import os
import json
import re
from functools import wraps
from flask import Flask, render_template, jsonify, request, Response

app = Flask(__name__)
TITLE = "РУК-ТЕСТ"
# update admin login
CONSTRUCTOR_PASSWORD = "admin"

def check_auth(username, password):
    return username == "admin" and password == CONSTRUCTOR_PASSWORD

def is_valid_test_filename(filename):
    pattern = r'^test_\d+\.json$'
    return bool(re.match(pattern, filename))

def get_current_path():
    return os.getcwd().replace('\\', '/').replace('//', '/')

def get_test_files():
    directory = f"{get_current_path()}/tests/"
    files = os.listdir(directory)
    tests_names = []
    for file_name in files:
        if is_valid_test_filename(file_name):
            tests_names.append(file_name)
    return tests_names

def get_test_file_data(file_name):
    file = f"{get_current_path()}/tests/{file_name}"
    return json.loads(open(file, encoding="utf-8").read())

def get_id_new_test():
    files = get_test_files()
    res = 0
    for file in files:
        _, num = file.replace(".json", "").split("_")
        res = max(res, int(num))
    return res + 1


def get_tests():
    tests_names = get_test_files()
    tests = []
    for test in tests_names:
        data = get_test_file_data(test)
        data["questions_count"] = len(data["questions"])
        tests.append(data)
    return tests

def requires_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth = request.authorization
        if not auth or not check_auth(auth.username, auth.password):
            return Response(
                'Authorization required', 401,
                {'WWW-Authenticate': 'Basic realm="Test Constructor"'}
            )
        return f(*args, **kwargs)
    return decorated

@app.route('/')
def index():
    return render_template('index.html', title=TITLE)

@app.route('/api/tests')
def api_tests():
    return jsonify(get_tests())

@app.route('/test/<int:test_id>')
def test(test_id):
    return render_template('test.html', title=TITLE)

@app.route('/api/test/<int:test_id>')
def api_test(test_id):
    tests = get_tests()
    test_data = next((t for t in tests if t['id'] == test_id), None)
    if not test_data:
        return jsonify({"error": "Test not found"}), 404
    return jsonify(test_data)

@app.route('/api/test/<int:test_id>/questions')
def api_test_questions(test_id):
    data = get_test_file_data(f"test_{test_id}.json")
    # тут можно перемешать варианты
    return jsonify(data)

@app.route('/constructor')
@requires_auth
def constructor():
    return render_template('constructor.html', title=TITLE)

@app.route('/del_tests')
@requires_auth
def del_tests():
    return render_template('del_tests.html', title=TITLE)

@app.route('/api/save_test', methods=['POST'])
def save_test():
    test_data = request.json
    new_id = get_id_new_test()
    test_data["id"] = new_id
    if not os.path.exists('tests'):
        os.makedirs('tests')
    
    filename = f"test_{new_id}.json"
    filepath = os.path.join('tests', filename)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(test_data, f, ensure_ascii=False, indent=2)
    
    return jsonify({"status": "success", "filename": filename})


@app.route('/api/delete_test/<int:test_id>', methods=['DELETE'])
def api_delete_test(test_id):
    filename = f"test_{test_id}.json"
    filepath = os.path.join('tests', filename)
    
    if os.path.exists(filepath):
        os.remove(filepath)
        return jsonify({"status": "success", "message": f"Тест {test_id} удален"})
    else:
        return jsonify({"error": "Test not found"}), 404


if __name__ == '__main__':
    app.run(debug=True)