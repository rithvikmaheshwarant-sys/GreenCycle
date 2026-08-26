(function () {
    const storageKey = 'greencycle_tracker_state';
    const maxEvents = 50;

    function readState() {
        try {
            const raw = localStorage.getItem(storageKey);
            return raw ? JSON.parse(raw) : { visits: 0, lastSeen: null, events: [] };
        } catch (error) {
            return { visits: 0, lastSeen: null, events: [] };
        }
    }

    function saveState(state) {
        localStorage.setItem(storageKey, JSON.stringify(state));
    }

    function record(type, detail) {
        const state = readState();
        const timestamp = new Date().toISOString();

        state.visits += 1;
        state.lastSeen = timestamp;
        state.events.push({
            type,
            detail,
            page: window.location.pathname,
            time: timestamp
        });

        state.events = state.events.slice(-maxEvents);
        saveState(state);

        const payload = {
            visits: state.visits,
            lastSeen: state.lastSeen,
            page: window.location.pathname,
            events: state.events
        };

        const hiddenNode = document.getElementById('tracker-data');
        if (hiddenNode) {
            hiddenNode.textContent = JSON.stringify(payload, null, 2);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        record('pageview', document.title || 'GreenCycle');

        document.addEventListener('click', (event) => {
            const target = event.target.closest('a, button');
            if (target) {
                const label = target.textContent?.trim() || target.tagName.toLowerCase();
                record('click', label);
            }
        }, true);
    });
})();
