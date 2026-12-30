const STORAGE_KEY = "quizlet_sets";
const setsList = document.querySelector("#sets-list");
const setsEmpty = document.querySelector("#sets-empty");
const viewSetName = document.querySelector("#view-set-name");
const viewSetMeta = document.querySelector("#view-set-meta");
const viewPairs = document.querySelector("#view-pairs");
const viewEmpty = document.querySelector("#view-empty");
const viewBackBtn = document.querySelector("#view-back-btn");
const viewDeleteBtn = document.querySelector("#view-delete-btn");

let currentSetId = null;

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
    const foundSet = sets.find(set => set.id === id);
    return foundSet || null;
}

function initDefaultSet() {
    if (localStorage.getItem(STORAGE_KEY) === null) {
        const sets = [
            {id: "set-" + Date.now(), name: "Английский базовый", createdAt: Date.now(), pairs: [{term: 'apple', definition: 'яблоко'}, {term: 'cat', definition: 'кошка'}]}
        ];
        saveSets(sets);
    }
}

function showScreen(screenId) {
    const screens = document.querySelectorAll(".screen");

    screens.forEach(screen => screen.hidden = true);
    document.querySelector(`#${screenId}`).hidden = false
}

function renderSetsList() {
    const sets = loadSets();
    setsList.innerHTML = "";

    if(sets.length === 0) {
        setsEmpty.hidden = false;
        return;
    } else {
        setsEmpty.hidden = true;
    }

    sets.forEach(set => {  
        const div = document.createElement("div");
        div.classList.add("set-card");
        div.dataset.id = set.id;
        const date = new Date(set.createdAt).toLocaleDateString("ru-RU");

        div.innerHTML = `
            <div class="set-card__name">${set.name}</div>
            <div class="set-card__meta">${set.pairs.length} терминов • ${date}</div>
        `;

        setsList.append(div);
    });
}

setsList.addEventListener("click", (e) => { 
    const card = e.target.closest(".set-card");
    if (!card) return;

    currentSetId = card.dataset.id;
    renderSetView(currentSetId);
    showScreen("screen-view");

 })

 function renderSetView(id) {
    const set = getSetById(id);
    if (!set) return;

    viewSetName.textContent = set.name;
    const date = new Date(set.createdAt).toLocaleDateString("ru-RU");
    viewSetMeta.textContent = `${set.pairs.length} терминов • ${date}`;

    viewPairs.innerHTML = "";

    if(set.pairs.length === 0) {
        viewEmpty.hidden = false;
        return;
    } else {
        viewEmpty.hidden = true;
    }

    set.pairs.forEach(pair => {
        const li = document.createElement("li");
        li.classList.add("pairs-view__item");

        li.innerHTML = `
            <span class="pairs-view__term">${pair.term}</span>
            <span class="pairs-view__arrow">↔</span>
            <span class="pairs-view__def">${pair.definition}</span>
        `;
        viewPairs.append(li);
    });
 }

viewBackBtn.addEventListener("click", () => {
    renderSetsList();
    showScreen("screen-list");
});

viewDeleteBtn.addEventListener("click", () => { 
    if (!confirm("Удалить этот набор?")) return;

    const sets = loadSets();
    const filteredSets = sets.filter(set => set.id !== currentSetId);

    saveSets(filteredSets);

    renderSetsList();
    showScreen("screen-list");
 });

initDefaultSet();
renderSetsList();