document.getElementById('signupForm').addEventListener('submit', function (event) {
    event.preventDefault();

    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    const dob = document.getElementById('dob').value.trim();
    const source = document.getElementById('source').value;
    const verifyInput = document.getElementById('verifyInput').value.trim();
    const signupMessage = document.getElementById('signupMessage');

    if (!firstName || !lastName || !email || !dob || !source) {
        signupMessage.textContent = 'Please complete all required fields.';
        signupMessage.style.color = '#b91c1c';
        return;
    }

    if (!email.includes('@')) {
        signupMessage.textContent = 'Please enter a valid email address.';
        signupMessage.style.color = '#b91c1c';
        return;
    }

    if (verifyInput !== '5') {
        signupMessage.textContent = 'Verification failed. Please enter 5 to confirm your signup.';
        signupMessage.style.color = '#b91c1c';
        return;
    }

    signupMessage.style.color = '#166534';
    signupMessage.textContent = `Welcome, ${firstName} ${lastName}! Your account is ready. This preview does not send a real email, so use 5 for verification next time.`;

    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1800);
});
