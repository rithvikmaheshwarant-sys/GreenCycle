document.addEventListener('DOMContentLoaded', () => {
    const heroTitle = document.querySelector('.hero-card h2');
    const heroText = document.querySelector('.hero-card > div > p');
    const ctaButton = document.querySelector('.primary-btn');
    const heroCard = document.querySelector('.hero-card');
    const heroPanel = document.querySelector('.hero-panel');
    const featureCards = document.querySelectorAll('.feature-card');
    const activityList = document.getElementById('homeActivityList');
    const brandMark = document.querySelector('.brand-mark');
    const STORAGE_KEYS = {
        participation: 'greencycleParticipationCount',
        donations: 'greencycleDonationCount',
        activity: 'greencycleActivityLog'
    };

    const getStoredNumber = (key) => {
        const value = Number.parseInt(localStorage.getItem(key) || '0', 10);
        return Number.isFinite(value) ? value : 0;
    };

    const getStoredList = (key) => {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            return [];
        }
    };

    const formatActivityTime = (timestamp) => {
        const date = new Date(timestamp);
        if (Number.isNaN(date.getTime())) {
            return 'Just now';
        }

        return date.toLocaleString('en-IN', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    };

    if (heroTitle) {
        heroTitle.textContent = 'Small actions, big impact for tomorrow.';
        heroTitle.animate(
            [
                { opacity: 0, transform: 'translateY(8px)' },
                { opacity: 1, transform: 'translateY(0)' }
            ],
            { duration: 700, easing: 'ease-out' }
        );
    }

    if (heroText) {
        heroText.textContent = 'Join families, schools, and local changemakers in creating a greener India through simple, meaningful action.';
    }

    if (ctaButton) {
        ctaButton.addEventListener('click', (event) => {
            event.preventDefault();
            const originalText = ctaButton.textContent;
            ctaButton.textContent = "You're on the list!";
            ctaButton.style.transform = 'scale(1.03)';

            setTimeout(() => {
                ctaButton.textContent = originalText;
                ctaButton.style.transform = '';
                window.location.href = ctaButton.getAttribute('href');
            }, 1200);
        });
    }

    if (heroPanel) {
        const panelTitle = heroPanel.querySelector('h3');
        if (panelTitle) {
            panelTitle.textContent = "Today's dashboard";
        }

        const updateLabel = document.createElement('p');
        updateLabel.textContent = `Updated ${new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`;
        updateLabel.style.marginBottom = '12px';
        updateLabel.style.fontSize = '0.85rem';
        updateLabel.style.color = '#4b5563';
        heroPanel.insertBefore(updateLabel, heroPanel.firstChild);
    }

    if (brandMark) {
        brandMark.textContent = 'GreenCycle';
    }

    if (heroCard) {
        const tipBox = document.createElement('div');
        tipBox.innerHTML = '<strong>Community tip:</strong> Carry a reusable bottle and help cut single-use plastic from your daily routine.';
        tipBox.style.marginTop = '16px';
        tipBox.style.padding = '12px 14px';
        tipBox.style.borderRadius = '12px';
        tipBox.style.background = '#f0fdf4';
        tipBox.style.color = '#166534';
        tipBox.style.fontSize = '0.95rem';
        heroCard.appendChild(tipBox);
    }

    const donationCount = getStoredNumber(STORAGE_KEYS.donations);
    const participationCount = getStoredNumber(STORAGE_KEYS.participation);
    const totalActions = donationCount + participationCount;

    const animateValue = (element, target, suffix = '') => {
        const start = 0;
        const duration = 1200;
        const startTime = performance.now();

        const step = (currentTime) => {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.round(start + (target - start) * easedProgress);
            element.textContent = `${currentValue}${suffix}`;

            if (progress < 1) {
                requestAnimationFrame(step);
            }
        };

        requestAnimationFrame(step);
    };

    const statElements = document.querySelectorAll('.stat-grid strong');
    const statTargets = [donationCount, totalActions, totalActions * 12];
    const statSuffixes = ['', '', 'kg'];

    statElements.forEach((element, index) => {
        if (statTargets[index] !== undefined) {
            setTimeout(() => animateValue(element, statTargets[index], statSuffixes[index]), index * 180);
        }
    });

    if (activityList) {
        const activityLog = getStoredList(STORAGE_KEYS.activity);
        activityList.innerHTML = '';

        if (activityLog.length === 0) {
            const emptyItem = document.createElement('li');
            emptyItem.textContent = 'No activity yet. Make the first donation to start the feed.';
            activityList.appendChild(emptyItem);
        } else {
            activityLog.slice(0, 5).forEach((entry) => {
                const listItem = document.createElement('li');
                const title = document.createElement('strong');
                title.textContent = entry.title || 'Community update';
                listItem.appendChild(title);

                if (entry.detail) {
                    const detail = document.createElement('span');
                    detail.textContent = entry.detail;
                    listItem.appendChild(detail);
                }

                const meta = document.createElement('span');
                meta.className = 'activity-meta';
                meta.textContent = formatActivityTime(entry.timestamp);
                listItem.appendChild(meta);
                activityList.appendChild(listItem);
            });
        }
    }

    featureCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(10px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';

        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 180 * (index + 1));
    });
});
