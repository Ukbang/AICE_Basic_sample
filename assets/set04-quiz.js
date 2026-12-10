    const data = JSON.parse(document.querySelector("#quiz-data").textContent);
    const state = { current: 0, results: {}, graded: false };
    const automaticQuestions = data.questions.filter((question) => !question.manual);
    const page = document.querySelector("#page");
    const questionNav = document.querySelector("#questionNav");
    const positionLabel = document.querySelector("#positionLabel");
    const scoreLabel = document.querySelector("#scoreLabel");
    const progressBar = document.querySelector("#progressBar");
    const stateMeta = document.querySelector("#stateMeta");
    document.querySelector("#sideTitle").textContent = data.title;
    document.querySelector("#sheetMeta").textContent = data.title;

    function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
    }

    function normalize(value) {
      return String(value).normalize("NFKC").trim().toLowerCase().replace(/\s+/g, "").replace(/,/g, "").replace(/[‘’“”"']/g, "");
    }

    function isCorrect(question, value) {
      const normalized = normalize(value);
      if (typeof question.numericAnswer === "number") {
        const units = (question.answerUnit == null ? ["일", "개", "행", "건"] : [question.answerUnit]).filter(Boolean).map(normalize);
        const unit = units.find((item) => normalized.endsWith(item));
        const number = unit ? normalized.slice(0, -unit.length) : normalized;
        return /^[+-]?(?:[0-9]+(?:[.][0-9]+)?|[.][0-9]+)$/.test(number) && Number(number) === question.numericAnswer;
      }
      return question.accepted.some((item) => normalize(item) === normalized);
    }

    function isQuestionCorrect(question) {
      const saved = state.results[question.number];
      return isCorrect(question, saved ? saved.value : "");
    }

    function renderNav() {
      questionNav.innerHTML = "";
      const locked = state.current === "results";
      const introButton = document.createElement("button");
      introButton.textContent = "개요";
      introButton.className = state.current === 0 ? "active" : "";
      introButton.disabled = locked;
      introButton.addEventListener("click", () => { state.current = 0; render(); });
      questionNav.appendChild(introButton);
      data.questions.forEach((question, index) => {
        const button = document.createElement("button");
        button.textContent = question.number;
        const result = state.results[question.number];
        let statusClass = "";
        if (state.graded && !question.manual) statusClass = isQuestionCorrect(question) ? "correct" : "wrong";
        else if (result && result.value.trim()) statusClass = "answered";
        button.className = [state.current === index + 1 ? "active" : "", statusClass].join(" ").trim();
        button.disabled = locked;
        button.addEventListener("click", () => { state.current = index + 1; render(); });
        questionNav.appendChild(button);
      });
    }

    function renderOverview() {
      positionLabel.textContent = "개요";
      stateMeta.textContent = "개요";
      const practice = data.practice ? `\n\n<strong>실습 안내</strong>\n${escapeHtml(data.practice)}` : "";
      page.innerHTML = `
        <h2>${escapeHtml(data.title)}</h2>
        <div class="overview">${escapeHtml(data.overview)}${practice}</div>
        <section class="column-guide" aria-labelledby="column-guide-title">
          <h3 id="column-guide-title">데이터 컬럼 설명</h3>
          ${tableMarkup(data.columns, ["컬럼명", "설명"])}
        </section>
        <div class="actions overview-actions">
          <a class="download-button" href="${escapeHtml(data.csv)}" download>실습 CSV 받기</a>
          <button class="primary" type="button" id="startButton">문항 1 시작</button>
        </div>
        <div class="source-note">
          <p><strong>데이터 출처</strong> <a href="${escapeHtml(data.sourceUrl)}">${escapeHtml(data.sourceName)}</a> · ${escapeHtml(data.sourceCredit)}</p>
          <p><strong>데이터 라이선스</strong> <a href="https://creativecommons.org/licenses/by/4.0/deed.ko">CC BY 4.0 (저작자표시 4.0 국제)</a></p>
          ${data.upstream ? `<p><strong>이전 가공</strong> <a href="${escapeHtml(data.upstream.url)}">${escapeHtml(data.upstream.name)}</a> · ${escapeHtml(data.upstream.changes)}</p>` : ""}
          <p><strong>실습용 변경</strong> ${escapeHtml(data.adaptation)}</p>
          ${data.relatedPapers ? `<p><strong>관련 논문</strong> ${data.relatedPapers.map(([label, url]) => `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`).join(" · ")}</p>` : ""}
        </div>
      `;
      document.querySelector("#startButton").addEventListener("click", () => { state.current = 1; render(); });
    }

    function tableMarkup(rows, headings) {
      const header = headings ? `<thead><tr>${headings.map(heading => `<th scope="col">${escapeHtml(heading)}</th>`).join("")}</tr></thead>` : "";
      return `<table class="overview-table">${header}<tbody>
        ${rows.map(([key, value]) => `<tr><th scope="row">${escapeHtml(key)}</th><td>${escapeHtml(value)}</td></tr>`).join("")}
      </tbody></table>`;
    }

    function renderQuestion() {
      const question = data.questions[state.current - 1];
      const saved = state.results[question.number];
      const isLast = state.current === data.questions.length;
      positionLabel.textContent = `문항 ${question.number}`;
      stateMeta.textContent = `문항 ${question.number} / ${data.questions.length}`;
      page.innerHTML = `
        <h2>문항 ${question.number}</h2>
        <div class="question-text">${escapeHtml(question.text)}</div>
        ${question.table ? tableMarkup(question.table) : ""}
        ${question.choices.length ? `<div class="choices">${question.choices.map((choice, index) => `<div class="choice">(${index + 1}) ${escapeHtml(choice)}</div>`).join("")}</div>` : ""}
        <form class="answer-panel" id="answerForm">
          <input id="answerInput" autocomplete="off" aria-label="답안" placeholder="답안 입력" value="${saved ? escapeHtml(saved.value) : ""}">
          <button class="primary" type="submit">저장</button>
        </form>
        <section class="feedback ${saved ? "show" : ""}" id="feedback">${saved ? feedbackMarkup(saved.value) : ""}</section>
        <div class="actions">
          <button class="secondary" type="button" id="prevButton">${state.current === 1 ? "개요" : "이전 문항"}</button>
          <button class="${isLast ? "primary" : "secondary"}" type="button" id="nextButton">${isLast ? "채점하기" : "다음 문항"}</button>
        </div>
      `;
      document.querySelector("#answerForm").addEventListener("submit", (event) => {
        event.preventDefault();
        const input = document.querySelector("#answerInput");
        state.results[question.number] = { value: input.value };
        state.graded = false;
        document.querySelector("#feedback").className = "feedback show";
        document.querySelector("#feedback").innerHTML = feedbackMarkup(input.value);
        updateProgress();
        renderNav();
      });
      document.querySelector("#prevButton").addEventListener("click", () => { state.current = Math.max(0, state.current - 1); render(); });
      document.querySelector("#nextButton").addEventListener("click", () => {
        state.results[question.number] = { value: document.querySelector("#answerInput").value };
        if (isLast) { state.graded = true; state.current = "results"; }
        else { state.current = state.current + 1; }
        render();
      });
    }

    function feedbackMarkup(value) {
      const hasAnswer = value.trim().length > 0;
      return `<div class="result ${hasAnswer ? "entered" : "empty"}">${hasAnswer ? "입력됨" : "입력되지 않음"}</div>`;
    }

    function renderResults() {
      positionLabel.textContent = "채점 결과";
      stateMeta.textContent = "채점 결과";
      const total = automaticQuestions.length;
      const usesCriteria = data.aiduVerified === false;
      const manualLabel = usesCriteria ? "AIDU 채점 기준" : "AIDU 결과 비교";
      const manualInstructions = usesCriteria
        ? "11~15번은 각 문항에서 AIDU 실습 채점 기준을 확인하세요."
        : "11~15번은 각 문항의 AIDU 실행 예시를 열어 확인하세요.";
      const correctCount = automaticQuestions.filter(isQuestionCorrect).length;
      const score = Math.round((correctCount / total) * 100);
      const circumference = 2 * Math.PI * 52;
      const dash = (score / 100) * circumference;
      page.innerHTML = `
        <h2>채점 결과</h2>
        <div class="score-card pass">
          <div class="donut-wrap">
            <svg viewBox="0 0 120 120">
              <circle class="donut-track" cx="60" cy="60" r="52"></circle>
              <circle class="donut-value" cx="60" cy="60" r="52" stroke-dasharray="${dash.toFixed(2)} ${circumference.toFixed(2)}"></circle>
            </svg>
            <div class="donut-center"><div class="num">${score}<span>점</span></div></div>
          </div>
          <div class="score-info">
            <div class="score-badge">자동 채점 · 1~10번</div>
            <div class="score-sub">${total}문제 중 ${correctCount}문제 정답</div>
            <div class="score-sub">${manualInstructions}</div>
          </div>
        </div>
        <div class="result-list">
          ${data.questions.map((question) => {
            const saved = state.results[question.number];
            const correct = !question.manual && isQuestionCorrect(question);
            const answered = saved && saved.value.trim().length > 0;
            const status = question.manual ? manualLabel : correct ? "정답" : "오답";
            return `
              <button type="button" aria-expanded="false" class="result-card ${question.manual ? "manual" : correct ? "correct" : "wrong"}">
                <div class="result-card-head">
                  <span class="result-card-num">문제 ${question.number}</span>
                  <span class="result-card-status">${status}</span>
                  <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg>
                </div>
                <div class="result-card-q">${escapeHtml(question.text)}</div>
                <div class="result-detail-wrap"><div class="result-detail-inner">
                  <div class="answer-line">내 답변: ${answered ? escapeHtml(saved.value) : "(입력하지 않음)"}</div>
                  ${question.manual ? "" : `<div class="answer-line">정답 ${escapeHtml(question.answer)}</div>`}
                  ${question.example ? `<div class="answer-line">AIDU 실행 예시 · ${escapeHtml(question.example)}</div>` : ""}
                  <div class="explanation">${escapeHtml(question.explanation)}</div>
                </div></div>
              </button>
            `;
          }).join("")}
        </div>
      `;
      page.querySelectorAll(".result-card").forEach((card) => {
        card.addEventListener("click", () => card.setAttribute("aria-expanded", String(card.classList.toggle("open"))));
      });
    }

    function updateProgress() {
      const answered = Object.values(state.results).filter((result) => result.value.trim().length > 0).length;
      if (state.graded) {
        const correct = automaticQuestions.filter(isQuestionCorrect).length;
        scoreLabel.textContent = `${correct} / ${automaticQuestions.length}`;
      } else {
        scoreLabel.textContent = `${answered} / ${data.questions.length}`;
      }
      progressBar.style.width = `${(answered / data.questions.length) * 100}%`;
    }

    function render() {
      renderNav();
      updateProgress();
      if (state.current === 0) renderOverview();
      else if (state.current === "results") renderResults();
      else renderQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    render();
