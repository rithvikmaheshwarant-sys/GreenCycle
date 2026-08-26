const STORAGE_KEYS = {
    donationCount: 'greencycleDonationCount',
    donationLifetime: 'greencycleDonationLifetimeCount',
    activity: 'greencycleActivityLog'
};

const donateForm = document.getElementById('donateForm');
const message = document.getElementById('donationMessage');
const preferredDate = document.getElementById('preferredDate');
const brandMark = document.querySelector('.brand-mark');
const itemTypeSelect = document.getElementById('itemType');
const quickChoiceButtons = document.querySelectorAll('.quick-choice-btn');

function getStoredNumber(key) {
    const value = Number.parseInt(localStorage.getItem(key) || '0', 10);
    return Number.isFinite(value) ? value : 0;
}

function setStoredNumber(key, value) {
    localStorage.setItem(key, String(value));
}

function getStoredList(key) {
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

function saveStoredList(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function formatDate(dateString) {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
        return 'soon';
    }

    return date.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function getLocalISODate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

if (preferredDate) {
    const isoDate = getLocalISODate();
    preferredDate.min = isoDate;
    preferredDate.value = isoDate;
}

if (brandMark) {
    brandMark.textContent = 'GreenCycle';
}

function setActiveQuickChoice(selectedValue) {
    quickChoiceButtons.forEach((button) => {
        const isActive = button.dataset.item === selectedValue;
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
}

if (itemTypeSelect && quickChoiceButtons.length) {
    quickChoiceButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const selectedValue = button.dataset.item;
            itemTypeSelect.value = selectedValue;
            setActiveQuickChoice(selectedValue);
            if (message) {
                message.style.color = '#166534';
                message.textContent = `Selected ${button.textContent.toLowerCase()} as your donation item.`;
            }
        });
    });

    setActiveQuickChoice(itemTypeSelect.value);
}

donateForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const itemType = document.getElementById('itemType').value;
    const quantityValue = Number.parseInt(document.getElementById('quantity').value, 10);
    const collectionMethod = document.getElementById('collectionMethod').value;
    const preferredDateValue = document.getElementById('preferredDate').value;
    const location = document.getElementById('location').value.trim();
    const notes = document.getElementById('notes').value.trim();

    if (!fullName || !phone || !email || !itemType || !Number.isFinite(quantityValue) || quantityValue < 1 || !collectionMethod || !preferredDateValue || !location) {
        message.style.color = '#b91c1c';
        message.textContent = 'Please fill out every required field before submitting your donation.';
        return;
    }

    const methodLabel = collectionMethod === 'pickup' ? 'doorstep pickup' : 'drop-off';
    const donationLifetimeCount = getStoredNumber(STORAGE_KEYS.donationLifetime) + 1;
    setStoredNumber(STORAGE_KEYS.donationLifetime, donationLifetimeCount);
    setStoredNumber(STORAGE_KEYS.donationCount, donationLifetimeCount % 100000);

    const activityLog = getStoredList(STORAGE_KEYS.activity);
    activityLog.unshift({
        title: `${fullName} scheduled a ${methodLabel} for ${itemType.toLowerCase()}.`,
        detail: `${quantityValue} item${quantityValue === 1 ? '' : 's'} | ${formatDate(preferredDateValue)} | ${location}${notes ? ` | ${notes}` : ''}`,
        timestamp: new Date().toISOString()
    });
    saveStoredList(STORAGE_KEYS.activity, activityLog.slice(0, 10));

    message.style.color = '#166534';
    message.textContent = `Thanks, ${fullName}. Your ${methodLabel} request for ${quantityValue} ${itemType.toLowerCase()} has been saved. We'll contact you at ${phone} and ${email}.`;

    donateForm.reset();

    if (preferredDate) {
        preferredDate.min = getLocalISODate();
        preferredDate.value = preferredDate.min;
    }
});
