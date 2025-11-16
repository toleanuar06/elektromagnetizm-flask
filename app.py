import os
from flask import Flask, render_template, jsonify, request, redirect, url_for, flash
from flask_sqlalchemy import SQLAlchemy
# Flask-WTF кітапханаларын импорттау
from flask_wtf import FlaskForm
from wtforms import StringField, TextAreaField, SubmitField
from wtforms.validators import DataRequired, Email

# === ДЕРЕКҚОРДЫ КОНФИГУРАЦИЯЛАУ ===
basedir = os.path.abspath(os.path.dirname(__file__))

app = Flask(__name__)

# --- ЖАҢАДАН ҚОСЫЛДЫ: Форма қауіпсіздігі (CSRF) үшін 'SECRET_KEY' ---
# Бұл кез келген құпия сөз болуы мүмкін
app.config['SECRET_KEY'] = 'my_super_secret_key_12345'
# ---

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'site.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)


# === ДЕРЕКҚОР МОДЕЛЬДЕРІ (КЕСТЕЛЕР) ===

class Question(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(500), nullable=False)
    options = db.relationship('Option', backref='question', lazy=True)

    def __repr__(self):
        return f'<Question {self.id}: {self.text}>'


class Option(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(200), nullable=False)
    is_correct = db.Column(db.Boolean, nullable=False, default=False)
    question_id = db.Column(db.Integer, db.ForeignKey('question.id'), nullable=False)

    def __repr__(self):
        return f'<Option {self.id}: {self.text}>'


# --- ЖАҢАДАН ҚОСЫЛДЫ: Кері байланыс (Feedback) кестесі ---
class Feedback(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), nullable=False)
    message = db.Column(db.Text, nullable=False)

    def __repr__(self):
        return f'<Feedback {self.id}: {self.name}>'


# ---

# === FLASK ФОРМАЛАРЫ (WTForms) ===

# --- ЖАҢАДАН ҚОСЫЛДЫ: Кері байланыс формасының класы ---
class ContactForm(FlaskForm):
    # DataRequired - "Бұл жолды толтыру міндетті" дегенді білдіреді
    # Email - "Дұрыс email форматын тексеру"
    name = StringField('Атыңыз:', validators=[DataRequired()])
    email = StringField('E-mail:', validators=[DataRequired(), Email(message='E-mail адресін дұрыс енгізіңіз.')])
    message = TextAreaField('Хабарлама:', validators=[DataRequired()])
    submit = SubmitField('Жіберу')


# ---

# === БЕТТЕРДІҢ ROUTES (БАҒЫТТАРЫ) ===

@app.route('/')
def home():
    return render_template('index.html')


@app.route('/darister')
def darister():
    return render_template('darister.html')


@app.route('/simulyatsiya')
def simulyatsiya():
    return render_template('simulyatsiya.html')


@app.route('/testter')
def testter():
    all_questions = Question.query.all()
    questions_for_js = []
    for q in all_questions:
        options_list = []
        correct_answer = ""
        for opt in q.options:
            options_list.append(opt.text)
            if opt.is_correct:
                correct_answer = opt.text

        question_dict = {
            "question": q.text,
            "options": options_list,
            "answer": correct_answer
        }
        questions_for_js.append(question_dict)

    return render_template('testter.html', questions=questions_for_js)


@app.route('/faq')
def faq():
    return render_template('faq.html')


# --- ЖАҢАДАН ҚОСЫЛДЫ: Кері байланыс бетінің логикасы ---
@app.route('/contact', methods=['GET', 'POST'])
def contact():
    form = ContactForm()

    # Eгер қолданушы форманы толтырып, "Жіберу" батырмасын басса (POST сұрауы)
    if form.validate_on_submit():
        # 1. Формадан деректерді алу
        name = form.name.data
        email = form.email.data
        message = form.message.data

        # 2. Деректерді дерекқорға сақтау
        new_feedback = Feedback(name=name, email=email, message=message)
        db.session.add(new_feedback)
        db.session.commit()

        # 3. Қолданушыға хабарлама көрсету
        flash('Хабарыңыз сәтті жіберілді! Жақында жауап береміз.', 'success')

        # 4. Бетті қайта жүктеу (форманы тазалау үшін)
        return redirect(url_for('contact'))

    # Eгер бет бірінші рет ашылса (GET сұрауы), форманы көрсету
    return render_template('contact.html', form=form)


# ---

if __name__ == '__main__':
    app.run(debug=True)