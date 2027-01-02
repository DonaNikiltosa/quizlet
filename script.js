const STORAGE_KEY = "quizlet-set";

const setsList = document.querySelector("#sets-list");
const setsEmpty = document.querySelector("#sets-empty");

const screenView = document.querySelector("#screen-view");
const viewSetName = document.querySelector("#view-set-name");
const viewSetMeta = document.querySelector("#view-set-meta");
const viewPairs = document.querySelector("#view-pairs");
const viewEmpty = document.querySelector("#view-empty");
const viewBackBtn = document.querySelector("#view-back-btn");

const viewDeleteBtn = document.querySelector("#view-delete-btn");
const confirmDialog = document.querySelector("#confirm-dialog ");
const confirmText = document.querySelector("#confirm-text");
const confirmYesBtn = document.querySelector("#confirm-yes-btn");
const confirmNoBtn = document.querySelector("#confirm-no-btn");

const screenForm = document.querySelector("#screen-form");
const createSetBtn = document.querySelector("#create-set-btn");
const viewEditBtn = document.querySelector("#view-edit-btn");
const formTitle = document.querySelector("#form-title");
const setNameInput = document.querySelector("#set-name-input");
const pairsEditorRows = document.querySelector("#pairs-editor-rows");
const addPairBtn = document.querySelector("#add-pair-btn");
const formError = document.querySelector("#form-error");
const formSaveBtn = document.querySelector("#form-save-btn");
const formCancelBtn = document.querySelector("#form-cancel-btn");
const formBackBtn = document.querySelector("#form-back-btn");
const pairRowTemplate = document.querySelector("#pair-row-template");

let currentSetId = null;
let editingSetId = null;

function loadSets() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveSets(sets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sets));
}

function getSetById(id) {
  const sets = loadSets();
  return sets.find(set => set.id === id) || null;
}

function showScreen(screenId) {
  const screens = document.querySelectorAll(".screen");
  screens.forEach(screen => screen.hidden = true);

  document.querySelector(`#${screenId}`).hidden = false;
}

function initDeafault() {
  if(localStorage.getItem(STORAGE_KEY) === null) {
    const sets = [
      {
        id: crypto.randomUUID(),
        name: "Английский язык",
        createdAt: Date.now(),
        pairs: [
          { term: "apple", definition: "яблоко"},
          { term: "cat", definition: "кот"},
        ],
      }
    ];
    saveSets(sets);
  }
}

function renderSetsList() {
  const sets = loadSets();
  setsList.replaceChildren();

  if(sets.length === 0) {
    setsEmpty.hidden = false;
    return;
  } else {
    setsEmpty.hidden = true;
  }

  sets.forEach(set => {
    const date = new Date(set.createdAt).toLocaleString("ru-RU");

    const div = document.createElement("div");
    div.classList.add("set-card");
    div.dataset.id = set.id;

    const cardName = document.createElement("div");
    cardName.classList.add("set-card__name");
    cardName.textContent = set.name;

    const cardMeta = document.createElement("div");
    cardMeta.classList.add("set-card__meta");
    cardMeta.textContent = `${set.pairs.length} терминов • ${date}`;

    div.append(cardName, cardMeta);
    setsList.append(div);
  });
}

function renderSetView(id) {
  const set = getSetById(id);
  if(!set) return;

  const date = new Date(set.createdAt).toLocaleString("ru-RU");

  viewSetName.textContent = set.name;
  viewSetMeta.textContent = `${set.pairs.length} терминов • ${date}`;

  viewPairs.replaceChildren();

  if(set.pairs.length === 0) {
    viewEmpty.hidden = false;
    return;
  } else {
    viewEmpty.hidden = true;
  }

  set.pairs.forEach(pair => {
    const li = document.createElement("li");
    li.classList.add("pairs-view__item");

    const pairsViewTerm = document.createElement("span");
    pairsViewTerm.classList.add("pairs-view__term");
    pairsViewTerm.textContent = pair.term;

    const pairsViewArrow = document.createElement("span");
    pairsViewArrow.classList.add("pairs-view__arrow");
    pairsViewArrow.textContent = "↔";

    const pairsViewDef = document.createElement("span");
    pairsViewDef.classList.add("pairs-view__def");
    pairsViewDef.textContent = pair.definition;

    li.append(pairsViewTerm, pairsViewArrow, pairsViewDef);
    viewPairs.append(li);
  });
}

setsList.addEventListener("click", (e) => {
  const card = e.target.closest(".set-card");
  if(!card) return;

  currentSetId = card.dataset.id;

  renderSetView(currentSetId);
  showScreen("screen-view");
});

viewBackBtn.addEventListener("click", () => {
  renderSetsList();
  showScreen("screen-list");
});

function askConfirm(message) {
  confirmText.textContent = message;
  confirmDialog.showModal();

  return new Promise((resolve) => {
    confirmYesBtn.onclick = () => {
      confirmDialog.close();
      resolve(true);
    };
    confirmNoBtn.onclick = () => {
      confirmDialog.close();
      resolve(false);
    };
  });
}

 viewDeleteBtn.addEventListener("click", async() => {
  const isConfirmed = await askConfirm("Удалить этот набор?");
  if (!isConfirmed) return;

  const sets = loadSets();
  const filteredSets = sets.filter(set => set.id !== currentSetId);

  saveSets(filteredSets);
  currentSetId = null;

  renderSetsList();
  showScreen("screen-list");
 });

 function addPairRow(term = "", definition = "") {
  const clone = pairRowTemplate.content.cloneNode(true);

  clone.querySelector('[data-field="term"]').value = term;
  clone.querySelector('[data-field="definition"]').value = definition;

  pairsEditorRows.append(clone);
 }

 pairsEditorRows.addEventListener("click", (e) => {
    const removeBtn = e.target.closest('[data-action="remove-pair"]');
    if (!removeBtn) return;
    removeBtn.closest(".pair-row").remove();
  });

 function openForm(set = null) {
  formError.hidden = true;
  pairsEditorRows.replaceChildren();

  if(set === null) {
    editingSetId = null;
    formTitle.textContent = "Создать набор";
    setNameInput.value = "";
    addPairRow(); 
    addPairRow();
  } else {
    editingSetId = set.id;
    formTitle.textContent = "Редактировать набор";
    setNameInput.value = set.name;
    
    if (set.pairs.length === 0) {
      addPairRow();
    } else {
      set.pairs.forEach(pair => addPairRow(pair.term, pair.definition));
    }
  } 
  showScreen("screen-form");
 }

addPairBtn.addEventListener("click", () => addPairRow());

createSetBtn.addEventListener("click", () => {
  openForm();
});

viewEditBtn.addEventListener("click", () => {
  const set = getSetById(currentSetId);
  openForm(set);
});

formCancelBtn.addEventListener("click", closeForm);
formBackBtn.addEventListener("click", closeForm);

function closeForm() {
  if(editingSetId !== null) {
    renderSetView(editingSetId);
    showScreen("screen-view");
  } else {
    renderSetsList();
    showScreen("screen-list");
  }
}

formSaveBtn.addEventListener("click", () => {
  const name = setNameInput.value.trim();
  if(!name) {
    formError.textContent = "Введи название набора";
    formError.hidden = false;
    return;
  }

  const pairs = [];
  const rows = pairsEditorRows.querySelectorAll(".pair-row");
  rows.forEach(row => {
    const term = row.querySelector('[data-field="term"]').value.trim();
    const definition = row.querySelector('[data-field="definition"]').value.trim();

    if (term && definition) {
      pairs.push({ term, definition });
    }
  });
  
  const sets = loadSets();
  if(editingSetId === null) {
    const newSet = {
      id: `set-${crypto.randomUUID()}`,
      name,
      createdAt: Date.now(),
      pairs
    };
    sets.push(newSet);
    currentSetId = newSet.id;
  } else {
    const existingSet = sets.find(s => s.id === editingSetId);
    existingSet.name = name; 
    existingSet.pairs = pairs;
  }
  saveSets(sets);
  renderSetView(currentSetId);
  showScreen("screen-view");
});

initDeafault();
renderSetsList();