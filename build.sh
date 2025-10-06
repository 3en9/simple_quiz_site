python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
export FLASK_APP=app.py
sudo flask run --host=0.0.0.0 --port=80