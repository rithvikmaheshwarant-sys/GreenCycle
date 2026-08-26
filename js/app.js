const startBtn = document.getElementById("startBtn");
const participationCountEl = document.getElementById("participationCount");
const progressBarEl = document.getElementById("progressBar");
const counterNoteEl = document.getElementById("counterNote");
const dropZone = document.getElementById("dropzone");
const dropMessageEl = document.getElementById("dropMessage");
const quickChoiceButtons = document.querySelectorAll(".quick-choice-btn");
const monitorListEl = document.getElementById("monitorList");
const resetCounterBtn = document.getElementById("resetCounterBtn");
const assistantInput = document.getElementById("assistantInput");
const assistantSendBtn = document.getElementById("assistantSendBtn");
const assistantChat = document.getElementById("assistantChat");
const assistantSuggestionButtons = document.querySelectorAll(".assistant-chip");
const assistantClearBtn = document.getElementById("assistantClearBtn");
const assistantStatsBtn = document.getElementById("assistantStatsBtn");
const imageUpload = document.getElementById("imageUpload");
const imagePreview = document.getElementById("imagePreview");
const imageShortcutBtn = document.getElementById("imageShortcutBtn");
const profileWrapperEl = document.getElementById("profileWrapper");
const loginBtnEl = document.getElementById("loginBtn");
const profileBtnEl = document.getElementById("profileBtn");
const profileInitialsEl = document.getElementById("profileInitials");
const profileGreetingEl = document.getElementById("profileGreeting");
const profileStatusEl = document.getElementById("profileStatus");
const profileMenuEl = document.getElementById("profileMenu");
const logoutBtnEl = document.getElementById("logoutBtn");
const impactEls = {
    waste: document.getElementById("waste"),
    donations: document.getElementById("donations"),
    participants: document.getElementById("participants")
};

const STORAGE_KEYS = {
    user: "greencycleUser",
    participation: "greencycleParticipationCount",
    donations: "greencycleDonationCount",
    donationLifetime: "greencycleDonationLifetimeCount",
    activity: "greencycleActivityLog"
};
const MONTHLY_GOAL = 25;
const DONATION_CYCLE_LIMIT = 100000;
const ASSISTANT_DEFAULT_MESSAGES = [
    { text: "How can I help the environment?", user: true },
    { text: "Start with small habits: carry a bottle, sort waste, use less plastic, and share what you learn with family or friends.", user: false }
];

let participationCount = getStoredNumber(STORAGE_KEYS.participation);
let donationCount = getDonationCycleCount(getDonationLifetimeCount());
const names = ["Asha", "Ravi", "Meera", "Karthik", "Nisha", "Arjun"];
const cities = ["Chennai", "Coimbatore", "Madurai", "Trichy", "Salem", "Tirunelveli"];
const items = ["plastic bottle", "paper bundle", "cardboard box", "e-waste device"];
const counterTimers = new WeakMap();
const recentActivityTimestamps = [];
const copyrightEl = document.querySelector(".copyright");

if (copyrightEl) {
    copyrightEl.textContent = "\u00A9 2026 GreenCycle. All Rights Reserved.";
}

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.user));
    } catch (error) {
        return null;
    }
}

function getStoredNumber(key) {
    const value = Number.parseInt(localStorage.getItem(key) || "0", 10);
    return Number.isFinite(value) ? value : 0;
}

function setStoredNumber(key, value) {
    localStorage.setItem(key, String(value));
}

function getStoredList(key) {
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

function saveStoredList(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getInitials(name = "U") {
    const words = name.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
        return "U";
    }
    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function formatActivityTime(timestamp) {
    if (!timestamp) {
        return "Just now";
    }

    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
        return "Just now";
    }

    return date.toLocaleString("en-IN", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}

function formatLargeNumber(value) {
    return Number(value || 0).toLocaleString("en-IN");
}

function formatAssistantProgress() {
    const lifetimeDonationCount = getDonationLifetimeCount();
    const donationCycleCount = getDonationCycleCount(lifetimeDonationCount);
    const nextMilestone = getNextDonationMilestone(lifetimeDonationCount);
    return {
        lifetimeDonationCount,
        donationCycleCount,
        nextMilestone,
        totalImpact: participationCount + lifetimeDonationCount
    };
}

function getDonationLifetimeCount() {
    const lifetimeCount = getStoredNumber(STORAGE_KEYS.donationLifetime);
    if (lifetimeCount > 0) {
        return lifetimeCount;
    }

    return getStoredNumber(STORAGE_KEYS.donations);
}

function getDonationCycleCount(lifetimeCount) {
    return lifetimeCount % DONATION_CYCLE_LIMIT;
}

function getNextDonationMilestone(lifetimeCount) {
    const completedCycles = Math.floor(lifetimeCount / DONATION_CYCLE_LIMIT);
    return (completedCycles + 1) * DONATION_CYCLE_LIMIT;
}

function getProfileStatusLabel(accountType) {
    if (accountType === "apple") {
        return "Connected with Apple";
    }

    if (accountType === "google") {
        return "Connected with Google";
    }

    if (accountType === "password") {
        return "Signed in with email/password";
    }

    return "Logged in";
}

function getAssistantReply(question) {
    const normalizedQuestion = question.toLowerCase();
    const { lifetimeDonationCount, donationCycleCount, nextMilestone, totalImpact } = formatAssistantProgress();
    const statsLine = `Right now you have ${formatLargeNumber(totalImpact)} total actions and ${formatLargeNumber(donationCycleCount)} donations in this cycle.`;

    if (normalizedQuestion.includes("what can i donate") || normalizedQuestion.includes("what can i bring")) {
        return `You can donate plastic, paper, cardboard, e-waste, glass, and metal. ${statsLine} If you want, I can also help you pick the best category for what you have.`;
    }

    if (normalizedQuestion.includes("pickup") || normalizedQuestion.includes("collect")) {
        return `For pickup, keep items clean, separate e-waste from wet waste, flatten cardboard, and add a clear location note. ${statsLine} The next donation milestone is ${formatLargeNumber(nextMilestone)}.`;
    }

    if (normalizedQuestion.includes("sort") || normalizedQuestion.includes("plastic") || normalizedQuestion.includes("e-waste")) {
        return "Sort by material first: plastic bottles and containers, paper and cardboard, then e-waste in a separate bag. Keep everything dry and clean so it is easier to recycle.";
    }

    if (normalizedQuestion.includes("impact") || normalizedQuestion.includes("stats") || normalizedQuestion.includes("progress")) {
        return `Your community impact is growing. ${statsLine} The current donation cycle is ${formatLargeNumber(donationCycleCount)} of ${formatLargeNumber(DONATION_CYCLE_LIMIT)}.`;
    }

    if (normalizedQuestion.includes("checklist") || normalizedQuestion.includes("prepare")) {
        return "Simple donation checklist: rinse containers, remove food waste, flatten boxes, bundle papers, and keep chargers or cables in one separate pouch.";
    }

    if (normalizedQuestion.includes("help") || normalizedQuestion.includes("planet") || normalizedQuestion.includes("environment")) {
        return "Start small and stay consistent: use a reusable bottle, carry a cloth bag, sort waste at home, save water, and tell one more person what you learned.";
    }

    return `I can help with donation choices, pickup prep, sorting, and impact tracking. ${statsLine} Try asking: "What can I donate today?" or "Give me pickup tips."`;
}

function isDeveloperMode() {
    const params = new URLSearchParams(window.location.search);
    const devParam = (params.get("dev") || "").toLowerCase();
    const hostname = window.location.hostname;
    const hash = window.location.hash.toLowerCase();

    return (
        devParam === "greencycle" ||
        devParam === "true" ||
        devParam === "1" ||
        hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        hash.includes("dev=greencycle") ||
        hash.includes("dev=true") ||
        hash.includes("dev=1")
    );
}

function toggleDeveloperControls() {
    if (resetCounterBtn) {
        resetCounterBtn.hidden = !isDeveloperMode();
    }
}

function renderProfileUI() {
    const user = getStoredUser();

    if (!profileWrapperEl || !loginBtnEl || !profileBtnEl || !profileInitialsEl || !profileGreetingEl || !profileMenuEl || !logoutBtnEl) {
        return;
    }

    if (user) {
        loginBtnEl.style.display = "none";
        profileWrapperEl.hidden = false;
        profileMenuEl.hidden = true;
        profileInitialsEl.textContent = user.initials || getInitials(user.name || "U");
        profileGreetingEl.textContent = `Hi, ${user.name || "there"}`;
        if (profileStatusEl) {
            profileStatusEl.textContent = getProfileStatusLabel(user.accountType);
        }
    } else {
        loginBtnEl.style.display = "inline-flex";
        profileWrapperEl.hidden = true;
        profileMenuEl.hidden = true;
        profileBtnEl.setAttribute("aria-expanded", "false");
    }
}

function toggleProfileMenu(force = null) {
    if (!profileMenuEl || !profileBtnEl) {
        return;
    }
    if (profileWrapperEl && profileWrapperEl.hidden) {
        return;
    }
    const shouldOpen = force ?? profileMenuEl.hidden;
    profileMenuEl.hidden = !shouldOpen;
    profileBtnEl.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
}

function updateLiveActivityGraph() {
    const now = Date.now();
    const hourCount = recentActivityTimestamps.filter((timestamp) => timestamp >= now - 60 * 60 * 1000).length;
    const minuteCount = recentActivityTimestamps.filter((timestamp) => timestamp >= now - 60 * 1000).length;
    const secondCount = recentActivityTimestamps.filter((timestamp) => timestamp >= now - 1000).length;
    const maxValue = Math.max(6, hourCount, minuteCount, secondCount);

    const setBarHeight = (element, value) => {
        if (!element) {
            return;
        }
        const normalized = Math.max(12, Math.round((value / maxValue) * 100));
        element.style.height = `${Math.min(100, normalized)}%`;
    };

    setBarHeight(document.getElementById("hourBar"), hourCount);
    setBarHeight(document.getElementById("minuteBar"), minuteCount);
    setBarHeight(document.getElementById("secondBar"), secondCount);

    const summaryEl = document.getElementById("monitorSummary");
    if (summaryEl) {
        summaryEl.textContent = `${hourCount} in the last hour • ${minuteCount} in the last minute • ${secondCount} now`;
    }
}

function renderActivityLog() {
    if (!monitorListEl) {
        return;
    }

    const activityLog = getStoredList(STORAGE_KEYS.activity);
    monitorListEl.innerHTML = "";

    if (activityLog.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "monitor-item";
        emptyItem.textContent = "No contributions yet. Be the first to make a difference.";
        monitorListEl.appendChild(emptyItem);
        return;
    }

    activityLog.slice(0, 5).forEach((entry) => {
        const listItem = document.createElement("li");
        listItem.className = "monitor-item";

        const title = document.createElement("strong");
        title.textContent = entry.title || "Community update";

        listItem.appendChild(title);

        if (entry.detail) {
            const detail = document.createElement("span");
            detail.textContent = entry.detail;
            listItem.appendChild(detail);
        }

        const meta = document.createElement("span");
        meta.className = "monitor-meta";
        meta.textContent = formatActivityTime(entry.timestamp);
        listItem.appendChild(meta);

        monitorListEl.appendChild(listItem);
    });
}

function animateCounter(element, endValue, suffix = "") {
    if (!element) {
        return;
    }

    const existing = counterTimers.get(element);
    if (existing) {
        cancelAnimationFrame(existing);
    }

    const currentValue = Number.parseInt((element.textContent || "0").replace(/[^\d-]/g, ""), 10);
    const startValue = Number.isFinite(currentValue) ? currentValue : 0;
    const duration = 650;
    const startTime = performance.now();

    const step = (currentTime) => {
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startValue + (endValue - startValue) * easedProgress);
        element.textContent = `${current}${suffix}`;

        if (progress < 1) {
            const frameId = requestAnimationFrame(step);
            counterTimers.set(element, frameId);
        }
    };

    const frameId = requestAnimationFrame(step);
    counterTimers.set(element, frameId);
}

function updateParticipationUI() {
    const lifetimeDonationCount = getDonationLifetimeCount();
    const donationCycleCount = getDonationCycleCount(lifetimeDonationCount);
    const nextMilestone = getNextDonationMilestone(lifetimeDonationCount);
    const totalActions = participationCount + lifetimeDonationCount;

    if (participationCountEl) {
        animateCounter(participationCountEl, participationCount);
    }

    if (progressBarEl) {
        const percent = Math.min(100, Math.round((totalActions / MONTHLY_GOAL) * 100));
        progressBarEl.style.width = `${percent}%`;
    }

    if (counterNoteEl) {
        const remaining = Math.max(MONTHLY_GOAL - totalActions, 0);
        const donationCycleLabel = donationCycleCount === 0 && lifetimeDonationCount > 0
            ? `Cycle reset after ${formatLargeNumber(DONATION_CYCLE_LIMIT)} donations. Next target: ${formatLargeNumber(nextMilestone)}.`
            : `${formatLargeNumber(donationCycleCount)} of ${formatLargeNumber(DONATION_CYCLE_LIMIT)} donations in this cycle.`;

        counterNoteEl.textContent = totalActions === 0
            ? `Start from zero and grow with every contribution. ${donationCycleLabel}`
            : remaining === 0
                ? `The community goal is complete. Let's keep the momentum going. ${donationCycleLabel}`
                : `${remaining} more community actions will reach this month's goal. ${donationCycleLabel}`;
    }

    if (impactEls.waste) {
        animateCounter(impactEls.waste, totalActions * 12, " kg");
    }

    if (impactEls.donations) {
        animateCounter(impactEls.donations, donationCycleCount);
    }

    if (impactEls.participants) {
        animateCounter(impactEls.participants, totalActions);
    }
}

function renderAssistantDefaults() {
    if (!assistantChat) {
        return;
    }

    assistantChat.innerHTML = "";
    ASSISTANT_DEFAULT_MESSAGES.forEach((message) => appendAssistantMessage(message.text, message.user));
}

function addActivity(title, detail = "") {
    const timestamp = new Date().toISOString();
    const activityLog = getStoredList(STORAGE_KEYS.activity);
    activityLog.unshift({
        title,
        detail,
        timestamp
    });
    saveStoredList(STORAGE_KEYS.activity, activityLog.slice(0, 10));
    recentActivityTimestamps.unshift(Date.parse(timestamp));
    recentActivityTimestamps.splice(20);
    renderActivityLog();
    updateLiveActivityGraph();
}

function setActiveQuickChoice(selectedValue) {
    quickChoiceButtons.forEach((button) => {
        const isActive = button.dataset.item === selectedValue;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
}

function resetDonationCycle() {
    setStoredNumber(STORAGE_KEYS.participation, 0);
    setStoredNumber(STORAGE_KEYS.donations, 0);
    setStoredNumber(STORAGE_KEYS.donationLifetime, 0);
    localStorage.removeItem(STORAGE_KEYS.activity);
    participationCount = 0;
    donationCount = 0;
    recentActivityTimestamps.length = 0;
    renderActivityLog();
    updateParticipationUI();
    updateLiveActivityGraph();
    if (dropMessageEl) {
        dropMessageEl.textContent = "The donation cycle has been reset. You can start fresh.";
    }
}

function addParticipation(customItem = null) {
    participationCount += 1;
    setStoredNumber(STORAGE_KEYS.participation, participationCount);
    const name = names[Math.floor(Math.random() * names.length)];
    const city = cities[Math.floor(Math.random() * cities.length)];
    const item = customItem || items[Math.floor(Math.random() * items.length)];

    addActivity(`${name} from ${city} donated ${item}.`, "Quick drop registered");

    dropMessageEl.textContent = participationCount === 1
        ? `Amazing! Your first contribution for ${item} is now part of GreenCycle.`
        : `Great job! ${participationCount} contributions are helping your community.`;

    updateParticipationUI();
}

if (startBtn) {
    startBtn.addEventListener("click", (event) => {
        event.preventDefault();
        if (getStoredUser()) {
            document.getElementById("dropzone")?.scrollIntoView({ behavior: "smooth" });
        } else {
            window.location.href = "login.html";
        }
    });
}

function appendAssistantMessage(text, isUser = false) {
    if (!assistantChat) {
        return;
    }

    const bubble = document.createElement("div");
    bubble.className = `assistant-bubble ${isUser ? "assistant-bubble-user" : "assistant-bubble-ai"}`;
    bubble.textContent = text;
    assistantChat.appendChild(bubble);
    assistantChat.scrollTop = assistantChat.scrollHeight;
}

function askAssistant(questionOverride = "") {
    const value = (questionOverride || assistantInput?.value || "").trim();
    if (!value) {
        return;
    }

    appendAssistantMessage(value, true);
    appendAssistantMessage(getAssistantReply(value));
    if (assistantInput) {
        assistantInput.value = "";
    }
}

function clearAssistantChat() {
    renderAssistantDefaults();
    if (assistantInput) {
        assistantInput.value = "";
    }
}

if (resetCounterBtn) {
    resetCounterBtn.addEventListener("click", resetDonationCycle);
}

if (assistantSendBtn) {
    assistantSendBtn.addEventListener("click", askAssistant);
}

if (assistantInput) {
    assistantInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            askAssistant();
        }
    });
}

if (assistantSuggestionButtons.length) {
    assistantSuggestionButtons.forEach((button) => {
        button.addEventListener("click", () => {
            askAssistant(button.dataset.question || button.textContent || "");
        });
    });
}

if (assistantClearBtn) {
    assistantClearBtn.addEventListener("click", clearAssistantChat);
}

if (assistantStatsBtn) {
    assistantStatsBtn.addEventListener("click", () => {
        const { lifetimeDonationCount, donationCycleCount, nextMilestone, totalImpact } = formatAssistantProgress();
        const summary = `You have ${formatLargeNumber(totalImpact)} total actions, ${formatLargeNumber(donationCycleCount)} donations in this cycle, and the next milestone is ${formatLargeNumber(nextMilestone)}.`;
        appendAssistantMessage("Show me my stats", true);
        appendAssistantMessage(summary);
    });
}

if (imageUpload) {
    imageUpload.addEventListener("change", (event) => {
        const file = event.target.files?.[0];
        if (!file || !imagePreview) {
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        imagePreview.innerHTML = `<img src="${objectUrl}" alt="Selected recyclable item preview">`;
        imagePreview.hidden = false;
    });
}

if (imageShortcutBtn) {
    imageShortcutBtn.addEventListener("click", () => {
        if (!imagePreview) {
            return;
        }

        imagePreview.innerHTML = '<img src="https://images.unsplash.com/photo-1581578017427-1f1f6e6e6b7b?auto=format&fit=crop&w=900&q=80" alt="Sample recyclable collection preview">';
        imagePreview.hidden = false;
    });
}

if (quickChoiceButtons.length) {
    quickChoiceButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const selectedItem = button.dataset.item;
            setActiveQuickChoice(selectedItem);
            addParticipation(selectedItem);
        });
    });
}

if (dropZone) {
    dropZone.addEventListener("dragover", (event) => {
        event.preventDefault();
        dropZone.classList.add("dragover");
    });

    dropZone.addEventListener("dragleave", () => {
        dropZone.classList.remove("dragover");
    });

    dropZone.addEventListener("drop", (event) => {
        event.preventDefault();
        dropZone.classList.remove("dragover");
        addParticipation();
    });

    dropZone.addEventListener("click", addParticipation);
    dropZone.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            addParticipation();
        }
    });
}

function syncFromStorage() {
    participationCount = getStoredNumber(STORAGE_KEYS.participation);
    const donationLifetimeCount = getDonationLifetimeCount();
    donationCount = getDonationCycleCount(donationLifetimeCount);
    recentActivityTimestamps.length = 0;
    toggleDeveloperControls();

    const storedActivity = getStoredList(STORAGE_KEYS.activity);
    storedActivity.forEach((entry) => {
        if (entry.timestamp) {
            recentActivityTimestamps.push(Date.parse(entry.timestamp));
        }
    });
    recentActivityTimestamps.splice(20);

    renderProfileUI();
    renderActivityLog();
    updateParticipationUI();
    updateLiveActivityGraph();
}

if (profileBtnEl) {
    profileBtnEl.addEventListener("click", () => toggleProfileMenu());
}

if (logoutBtnEl) {
    logoutBtnEl.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEYS.user);
        profileMenuEl.hidden = true;
        syncFromStorage();
    });
}

document.addEventListener("click", (event) => {
    if (profileWrapperEl && !profileWrapperEl.contains(event.target)) {
        toggleProfileMenu(false);
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        toggleProfileMenu(false);
    }
});

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncFromStorage);
} else {
    syncFromStorage();
}

renderAssistantDefaults();

window.addEventListener("storage", (event) => {
    if (
        event.key === STORAGE_KEYS.participation ||
        event.key === STORAGE_KEYS.donations ||
        event.key === STORAGE_KEYS.donationLifetime ||
        event.key === STORAGE_KEYS.activity ||
        event.key === STORAGE_KEYS.user
    ) {
        syncFromStorage();
    }
});
