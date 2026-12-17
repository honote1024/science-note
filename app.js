"use strict";

const APP_TITLE = "りかノート｜小テスト";
const QUESTIONS_PER_WIDE_PAGE = 5;
const QUESTIONS_PER_COMPACT_PAGE = 10;
const MAX_CALCULATION_ATTEMPTS = 5000;

const GROUPS = [
  { id: "all", label: "総合" },
  { id: "physics", label: "物理" },
  { id: "chemistry", label: "化学" },
  { id: "biology", label: "生物" },
  { id: "earth", label: "地学" },
];

const UNITS = {
  force: { groupId: "physics", label: "力・てこ・ばね・浮力" },
  electric: { groupId: "physics", label: "電気・磁石" },
  light: { groupId: "physics", label: "光・音" },
  solution: { groupId: "chemistry", label: "水溶液・濃度・溶解度" },
  reaction: { groupId: "chemistry", label: "気体・水溶液の性質・反応" },
  heat: { groupId: "chemistry", label: "状態変化・熱" },
  plants: { groupId: "biology", label: "植物" },
  animals: { groupId: "biology", label: "動物・昆虫・生態系" },
  human: { groupId: "biology", label: "人体" },
  weather: { groupId: "earth", label: "気象" },
  astro: { groupId: "earth", label: "天体" },
  geology: { groupId: "earth", label: "地層・岩石・地震" },
};

const MODE_LABELS = {
  mixed: "ミックス",
  knowledge: "知識",
  calculation: "計算",
};

const UNIT_IDS = Object.keys(UNITS);

const state = {
  groupId: "all",
  unitId: "all",
  mode: "mixed",
  questions: [],
  showingAnswers: false,
};

const element = (id) => document.getElementById(id);

function randomInteger(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffled(items) {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = randomInteger(0, index);
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }

  return result;
}

function escapeHtml(value) {
  const entities = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  return String(value).replace(/[<>"'&]/g, (character) => entities[character]);
}

// 単元ごとに1問ずつ巡回し、総合問題が一部の単元に偏るのを防ぐ。
function drawKnowledgeQuestions(unitIds, count, excludedQuestions) {
  const buckets = unitIds.map((unitId) =>
    shuffled(
      KNOWLEDGE[unitId].filter(
        (question) => !excludedQuestions.has(question.q),
      ),
    ),
  );
  const selected = [];

  while (selected.length < count) {
    let questionWasAdded = false;

    for (const bucket of shuffled(buckets)) {
      if (bucket.length > 0 && selected.length < count) {
        selected.push(bucket.pop());
        questionWasAdded = true;
      }
    }

    if (!questionWasAdded) {
      break;
    }
  }

  return selected;
}

function buildCalculationRound(generatorPools) {
  const remainingPools = generatorPools.map((pool) => shuffled(pool));
  const round = [];

  while (remainingPools.some((pool) => pool.length > 0)) {
    for (const pool of shuffled(remainingPools)) {
      if (pool.length > 0) {
        round.push(pool.pop());
      }
    }
  }

  return round;
}

function drawCalculationQuestions(unitIds, count, excludedQuestionKeys) {
  const generatorPools = unitIds.map((unitId) =>
    CALCULATIONS[unitId].map((generate) => ({ unitId, generate })),
  );
  const seenKeys = new Set(excludedQuestionKeys);
  const selected = [];
  let currentRound = [];

  for (
    let attempt = 0;
    selected.length < count && attempt < MAX_CALCULATION_ATTEMPTS;
    attempt += 1
  ) {
    if (currentRound.length === 0) {
      currentRound = buildCalculationRound(generatorPools);
    }

    const generatorEntry = currentRound.shift();
    if (!generatorEntry) {
      break;
    }

    const { unitId, generate } = generatorEntry;
    const [question, answer, explanation, figure = ""] =
      generate(randomInteger);
    const uniqueKey = question + figure;

    if (seenKeys.has(uniqueKey)) {
      continue;
    }

    seenKeys.add(uniqueKey);
    selected.push({
      q: question,
      a: answer,
      e: explanation,
      figure,
      key: uniqueKey,
      kind: "calculation",
      unit: unitId,
    });
  }

  return selected;
}

function getQuestionTypeCounts(mode, totalCount) {
  if (mode === "calculation") {
    return { knowledge: 0, calculation: totalCount };
  }

  if (mode === "knowledge") {
    return { knowledge: totalCount, calculation: 0 };
  }

  const knowledge = Math.ceil(totalCount / 2);
  return { knowledge, calculation: totalCount - knowledge };
}

function generateQuestionSet(unitIds, mode, count, previousQuestions = []) {
  const excludedKeys = new Set(
    previousQuestions.map((question) => question.key || question.q),
  );
  const typeCounts = getQuestionTypeCounts(mode, count);

  const knowledgeQuestions = drawKnowledgeQuestions(
    unitIds,
    typeCounts.knowledge,
    excludedKeys,
  );

  // 前回分を除くと不足する場合は、今回選んだ問題との重複だけを避けて補充する。
  if (knowledgeQuestions.length < typeCounts.knowledge) {
    const selectedQuestions = new Set(
      knowledgeQuestions.map((question) => question.q),
    );
    knowledgeQuestions.push(
      ...drawKnowledgeQuestions(
        unitIds,
        typeCounts.knowledge - knowledgeQuestions.length,
        selectedQuestions,
      ),
    );
  }

  const calculationQuestions = drawCalculationQuestions(
    unitIds,
    typeCounts.calculation,
    excludedKeys,
  );

  if (calculationQuestions.length < typeCounts.calculation) {
    const selectedKeys = new Set(
      calculationQuestions.map((question) => question.key || question.q),
    );
    calculationQuestions.push(
      ...drawCalculationQuestions(
        unitIds,
        typeCounts.calculation - calculationQuestions.length,
        selectedKeys,
      ),
    );
  }

  if (
    knowledgeQuestions.length !== typeCounts.knowledge ||
    calculationQuestions.length !== typeCounts.calculation
  ) {
    throw new Error("問題数が不足しています。");
  }

  return shuffled([...knowledgeQuestions, ...calculationQuestions]);
}

function getGroupLabel(groupId = state.groupId) {
  return GROUPS.find((group) => group.id === groupId)?.label ?? "";
}

function getUnitIdsForGroup(groupId) {
  if (groupId === "all") {
    return UNIT_IDS;
  }

  return UNIT_IDS.filter((unitId) => UNITS[unitId].groupId === groupId);
}

function getEligibleUnitIds() {
  if (state.unitId !== "all") {
    return [state.unitId];
  }

  return getUnitIdsForGroup(state.groupId);
}

function getSelectionLabel() {
  if (state.unitId !== "all") {
    return UNITS[state.unitId].label;
  }

  return state.groupId === "all" ? "全分野" : `${getGroupLabel()}・全単元`;
}

function createUnitOption(unitId, showGroupLabel) {
  const unit = UNITS[unitId];
  const prefix = showGroupLabel ? `${getGroupLabel(unit.groupId)}｜` : "";
  return new Option(prefix + unit.label, unitId);
}

function updateUnitOptions() {
  const unitSelect = element("unit");
  const availableUnitIds = getUnitIdsForGroup(state.groupId);
  const allUnitsLabel =
    state.groupId === "all" ? "全単元" : `全単元（${getGroupLabel()}）`;

  unitSelect.replaceChildren(new Option(allUnitsLabel, "all"));

  for (const unitId of availableUnitIds) {
    unitSelect.add(createUnitOption(unitId, state.groupId === "all"));
  }

  unitSelect.value = state.unitId;
}

function updateQuestionCountOptions() {
  const countSelect = element("count");
  const maximumCount =
    state.mode === "knowledge"
      ? getEligibleUnitIds().reduce(
          (total, unitId) => total + KNOWLEDGE[unitId].length,
          0,
        )
      : Infinity;

  for (const option of countSelect.options) {
    option.disabled = Number(option.value) > maximumCount;
  }

  if (countSelect.selectedOptions[0]?.disabled) {
    const enabledOptions = [...countSelect.options].filter(
      (option) => !option.disabled,
    );
    countSelect.value = enabledOptions.at(-1).value;
  }
}

function renderQuestion(question, questionNumber, showAnswer) {
  const figureClass = question.figure ? " withFigure" : "";
  const figureMarkup = question.figure
    ? `<div class="figure">${question.figure}</div>`
    : "";
  const answerMarkup = showAnswer
    ? `<div class="solution">
        ${question.e ? `<div class="work">${escapeHtml(question.e)}</div>` : ""}
        <div class="answer"><b>答え</b>${escapeHtml(question.a)}</div>
      </div>`
    : `<div class="blank">
        <div class="workline"></div>
        <div class="answerline">答え<span></span></div>
      </div>`;

  return `<div class="q${figureClass}">
    <span class="num">${questionNumber}.</span>
    <div class="qbody">
      <p class="prompt">${escapeHtml(question.q)}</p>
      ${figureMarkup}
      ${answerMarkup}
    </div>
  </div>`;
}

function renderPage(
  pageQuestions,
  questionOffset,
  pageCount,
  pageIndex,
  showAnswers,
  compact,
) {
  const questionMarkup = pageQuestions
    .map((question, index) =>
      renderQuestion(question, questionOffset + index + 1, showAnswers),
    )
    .join("");
  const pageClasses = [
    showAnswers ? "answerPage" : "",
    compact ? "compactPage" : "widePage",
  ]
    .filter(Boolean)
    .join(" ");
  const rowCount = compact ? Math.ceil(pageQuestions.length / 2) : 5;

  return `<article class="${pageClasses}">
    <header>
      <h1>${APP_TITLE}${showAnswers ? "　解答" : ""}</h1>
      ${showAnswers ? "" : '<span class="name">名前　________________</span>'}
    </header>
    <div class="meta">
      <b>${escapeHtml(getSelectionLabel())}　｜　${escapeHtml(MODE_LABELS[state.mode])}</b>
      <span class="pageNo">${state.questions.length}問　${pageIndex + 1} / ${pageCount}</span>
    </div>
    <section class="qs" style="--rows:${rowCount}">${questionMarkup}</section>
    <footer>
      <span>RIKA NOTE / 入試基礎・標準</span>
      <span>${showAnswers ? "解答" : "問題"}</span>
    </footer>
  </article>`;
}

function renderPages(showAnswers) {
  const compact =
    state.mode === "knowledge" &&
    !state.questions.some((question) => question.figure);
  const questionsPerPage = compact
    ? QUESTIONS_PER_COMPACT_PAGE
    : QUESTIONS_PER_WIDE_PAGE;
  const pageCount = Math.ceil(state.questions.length / questionsPerPage);
  const pageMarkup = [];

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const questionOffset = pageIndex * questionsPerPage;
    const pageQuestions = state.questions.slice(
      questionOffset,
      questionOffset + questionsPerPage,
    );

    pageMarkup.push(
      renderPage(
        pageQuestions,
        questionOffset,
        pageCount,
        pageIndex,
        showAnswers,
        compact,
      ),
    );
  }

  return pageMarkup.join("");
}

function preparePrintPages() {
  const printMode = element("printMode").value;
  const questionPages = printMode !== "answers" ? renderPages(false) : "";
  const answerPages = printMode !== "questions" ? renderPages(true) : "";

  element("paper").innerHTML = questionPages + answerPages;
}

function updatePressedButtons(containerId, dataAttribute, selectedValue) {
  for (const button of element(containerId).querySelectorAll("button")) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset[dataAttribute] === selectedValue),
    );
  }
}

function renderApplication() {
  updatePressedButtons("domains", "group", state.groupId);
  updatePressedButtons("modes", "mode", state.mode);

  const showButton = element("show");
  showButton.textContent = state.showingAnswers ? "問題を表示" : "解答を表示";
  showButton.setAttribute("aria-pressed", String(state.showingAnswers));

  element("view").innerHTML = renderPages(state.showingAnswers);
  element("status").textContent =
    `${state.questions.length}問 ｜ ` +
    `知識 ${state.questions.filter((question) => question.kind === "knowledge").length}・` +
    `計算 ${state.questions.filter((question) => question.kind === "calculation").length}`;

  preparePrintPages();
}

function generateNewSet(excludeCurrentQuestions = false) {
  updateQuestionCountOptions();

  const previousQuestions = excludeCurrentQuestions ? state.questions : [];
  state.questions = generateQuestionSet(
    getEligibleUnitIds(),
    state.mode,
    Number(element("count").value),
    previousQuestions,
  );
  state.showingAnswers = false;

  renderApplication();
}

function createGroupButtons() {
  const domainNavigation = element("domains");

  GROUPS.forEach((group, index) => {
    const button = document.createElement("button");
    button.dataset.group = group.id;
    button.innerHTML =
      `<small>${String(index).padStart(2, "0")}</small>` + group.label;
    button.addEventListener("click", () => {
      if (state.groupId === group.id) {
        return;
      }

      state.groupId = group.id;
      state.unitId = "all";
      updateUnitOptions();
      generateNewSet();
    });
    domainNavigation.append(button);
  });
}

function attachEventListeners() {
  element("unit").addEventListener("change", (event) => {
    state.unitId = event.target.value;
    generateNewSet();
  });

  for (const button of element("modes").querySelectorAll("button")) {
    button.addEventListener("click", () => {
      if (state.mode === button.dataset.mode) {
        return;
      }

      state.mode = button.dataset.mode;
      generateNewSet();
    });
  }

  element("count").addEventListener("change", () => generateNewSet());
  element("show").addEventListener("click", () => {
    state.showingAnswers = !state.showingAnswers;
    renderApplication();
  });
  element("printMode").addEventListener("change", preparePrintPages);
  element("print").addEventListener("click", () => {
    preparePrintPages();
    window.print();
  });
  element("reset").addEventListener("click", () => {
    const shouldReset = window.confirm(
      "現在の問題を新しい問題に入れ替えますか？",
    );
    if (shouldReset) {
      generateNewSet(true);
    }
  });
  window.addEventListener("beforeprint", preparePrintPages);
}

function initializeApplication() {
  createGroupButtons();
  updateUnitOptions();
  attachEventListeners();
  generateNewSet();
}

if (typeof document !== "undefined") {
  initializeApplication();
}
