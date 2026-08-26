function getInitials(name = 'U') {
    const words = name.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
        return 'U';
    }
    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }
    return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

function saveLoggedInUser(name, accountType = 'password') {
    const displayName = name.trim() || 'GreenCycle User';
    const initials = getInitials(displayName);
    localStorage.setItem('greencycleUser', JSON.stringify({
        name: displayName,
        initials,
        accountType
    }));
}

const backLink = document.querySelector('.back-link');
if (backLink) {
    backLink.textContent = '\u2190 Return to home';
}

document.querySelector('.login-form').addEventListener('submit', function (event) {
    event.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!username || !password) {
        alert('Please enter your username and password.');
        return;
    }

    saveLoggedInUser(username, 'password');
    alert(`Welcome back, ${username}! You are now logged in to GreenCycle.`);
    window.location.href = 'index.html';
});

const socialStatus = document.getElementById('socialStatus');
const googleBtn = document.getElementById('googleBtn');
const appleBtn = document.getElementById('appleBtn');

function connectSocialAccount(providerName, accountType) {
    const button = providerName === 'Google' ? googleBtn : appleBtn;
    const otherButton = providerName === 'Google' ? appleBtn : googleBtn;

    button.disabled = true;
    otherButton.disabled = true;

    socialStatus.className = 'social-status connecting';
    socialStatus.textContent = `Connecting to your ${providerName} account...`;

    setTimeout(() => {
        saveLoggedInUser(`${providerName} User`, accountType);
        socialStatus.className = 'social-status success';
        socialStatus.textContent = `Connected to your ${providerName} account. Redirecting...`;

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1200);
    }, 1200);
}

googleBtn.addEventListener('click', function () {
    connectSocialAccount('Google', 'google');
});

appleBtn.addEventListener('click', function () {
    connectSocialAccount('Apple', 'apple');
});
