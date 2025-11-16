// ======================================================
// 1-БӨЛІМ: ОМ ЗАҢЫ СИМУЛЯЦИЯСЫ ('simulyatsiya.html')
// ======================================================

// 'simulyatsiya.html' бетіндегі элементтерді іздеу
const voltageSlider = document.getElementById('voltage-slider');
const resistanceSlider = document.getElementById('resistance-slider');
const voltageValue = document.getElementById('voltage-value');
const resistanceValue = document.getElementById('resistance-value');
const currentOutput = document.getElementById('current-output');

/**
 * Слайдерлерден мәндерді алып, Ом заңын есептейтін функция
 */
function calculateOhmLaw() {
    // Егер бұл элементтер бетте жоқ болса (мысалы, басты бетте),
    // кодты тоқтату (қате болмауы үшін)
    if (!voltageSlider || !resistanceSlider) {
        return;
    }

    // Мәндерді алу (parseFloat - бөлшек санға айналдыру)
    let voltage = parseFloat(voltageSlider.value);
    let resistance = parseFloat(resistanceSlider.value);

    // Есептеу
    let current = voltage / resistance;

    // Нәтижені HTML-ге көрсету
    voltageValue.textContent = voltage;
    resistanceValue.textContent = resistance;

    // toFixed(3) - үтірден кейін 3 сан қалдыру
    currentOutput.textContent = current.toFixed(3);
}

// Егер симуляция элементтері бетте табылса, оларға оқиға тыңдаушы қосу
if (voltageSlider && resistanceSlider) {
    // 'input' оқиғасы - слайдерді жылжытқан кезде бірден іске қосылады
    voltageSlider.addEventListener('input', calculateOhmLaw);
    resistanceSlider.addEventListener('input', calculateOhmLaw);

    // Бет жүктелгенде бір рет есептеу (бастапқы мәндермен)
    calculateOhmLaw();
}


// ======================================================
// 2-БӨЛІМ: ТЕСТ ЛОГИКАСЫ ('testter.html')
// ======================================================

// 'testter.html' бетіндегі негізгі контейнерді іздеу
// Бұл код 'quizQuestions' айнымалысы 'testter.html' бетінде
// анықталған деп болжайды.
const quizContainer = document.getElementById('quiz-container');

// Бұл код тек 'testter.html' бетінде  LАНА жұмыс істеуі керек
// Ол үшін 'quizContainer' элементінің бар-жоғын тексереміз
if (quizContainer) {

    // HTML элементтерін табу
    const questionTitle = document.getElementById('question-title');
    const optionsContainer = document.getElementById('options-container');
    const nextButton = document.getElementById('next-button');
    const resultContainer = document.getElementById('result-container');
    const scoreEl = document.getElementById('score');
    const totalQuestionsEl = document.getElementById('total-questions');
    const restartButton = document.getElementById('restart-button');

    // Тесттің ағымдағы жағдайы (state)
    let currentQuestionIndex = 0;
    let score = 0;
    let answerSelected = false; // Бір сұраққа бір рет жауап беруді бақылау

    /**
     * Тестті бастайды немесе қайта бастайды
     */
    function startQuiz() {
        currentQuestionIndex = 0;
        score = 0;
        answerSelected = false;
        resultContainer.style.display = 'none'; // Нәтижені жасыру
        nextButton.style.display = 'none'; // Келесі батырманы жасыру
        optionsContainer.style.display = 'block'; // Нұсқаларды көрсету
        questionTitle.style.display = 'block'; // Сұрақ тақырыбын көрсету

        // 'quizQuestions' айнымалысы 'testter.html' файлында анықталған
        // Егер ол бос болса, қате туралы хабарлама көрсету
        if (typeof quizQuestions === 'undefined' || quizQuestions.length === 0) {
            questionTitle.textContent = "Тест сұрақтары табылмады. Дерекқорды тексеріңіз.";
            return;
        }

        loadQuestion(currentQuestionIndex);
    }

    /**
     * Берілген индекс бойынша сұрақты және жауап нұсқаларын жүктейді
     * @param {number} index - quizQuestions массивіндегі сұрақтың индексі
     */
    function loadQuestion(index) {
        answerSelected = false; // Жаңа сұрақ, жауап таңдалмады
        const question = quizQuestions[index];
        questionTitle.textContent = question.question;

        // Егер MathJax кітапханасы қосылса, оған жаңа формуланы қайта өңдеуді сұрау
        if (typeof MathJax !== 'undefined' && MathJax.typesetPromise) {
            MathJax.typesetPromise([questionTitle]);
        }

        optionsContainer.innerHTML = ''; // Ескі нұсқаларды тазалау

        // Әр жауап нұсқасы үшін батырма жасау
        question.options.forEach(option => {
            const button = document.createElement('button');
            button.className = 'list-group-item list-group-item-action'; // Bootstrap кластары
            button.textContent = option;

            // Жауапты басқанда не істеу керек
            button.addEventListener('click', () => selectAnswer(button, option, question.answer));

            optionsContainer.appendChild(button);
        });
    }

    /**
     * Пайдаланушы жауап нұсқасын таңдағанда іске қосылады
     * @param {HTMLElement} button - Басылған батырма
     * @param {string} selectedOption - Таңдалған жауаптың мәтіні
     * @param {string} correctAnswer - Дұрыс жауаптың мәтіні
     */
    function selectAnswer(button, selectedOption, correctAnswer) {
        if (answerSelected) return; // Егер жауап беріліп қойса, ештеңе істемеу
        answerSelected = true;

        // Барлық батырмаларды бұғаттау (екінші рет басылмауы үшін)
        Array.from(optionsContainer.children).forEach(btn => {
            btn.disabled = true;
        });

        // Тексеру
        if (selectedOption === correctAnswer) {
            score++;
            button.classList.add('list-group-item-success'); // Дұрыс (Жасыл түс)
        } else {
            button.classList.add('list-group-item-danger'); // Қате (Қызыл түс)

            // Қате болса, дұрыс жауапты көрсету
            Array.from(optionsContainer.children).forEach(btn => {
                if (btn.textContent === correctAnswer) {
                    btn.classList.add('list-group-item-success');
                }
            });
        }

        nextButton.style.display = 'block'; // "Келесі" батырмасын көрсету
    }

    /**
     * Тест аяқталғанда нәтижені көрсетеді
     */
    function showResults() {
        questionTitle.style.display = 'none'; // Сұрақ тақырыбын жасыру
        optionsContainer.style.display = 'none'; // Нұсқаларды жасыру
        nextButton.style.display = 'none'; // Батырманы жасыру

        // Нәтиже мәтінін толтыру
        scoreEl.textContent = score;
        totalQuestionsEl.textContent = quizQuestions.length; // 'quizQuestions' осы жерде де қолданылады

        // Нәтиже блогын көрсету
        resultContainer.style.display = 'block';
    }

    // "Келесі" батырмасын басқанда...
    nextButton.addEventListener('click', () => {
        currentQuestionIndex++; // Келесі сұраққа өту
        if (currentQuestionIndex < quizQuestions.length) {
            loadQuestion(currentQuestionIndex); // Келесі сұрақты жүктеу
            nextButton.style.display = 'none'; // "Келесі" батырмасын жасыру
        } else {
            showResults(); // Тест бітті, нәтижені көрсету
        }
    });

    // "Қайта бастау" батырмасын басқанда...
    restartButton.addEventListener('click', startQuiz);

    // --- Тестті ең бірінші рет іске қосу ---
    startQuiz();
}