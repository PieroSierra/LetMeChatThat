document.addEventListener('DOMContentLoaded', () => {
    const app = document.getElementById('app');
    const searchInput = document.getElementById('search-input');
    const sendBtn = document.getElementById('send-btn');
    const generatorOverlay = document.getElementById('generator-overlay');
    const fakeMouse = document.getElementById('fake-mouse');

    // Generator Elements
    const generatorInput = document.getElementById('generator-input');
    const generateBtn = document.getElementById('generate-btn');
    const resultArea = document.getElementById('result-area');
    const resultLink = document.getElementById('result-link');
    const copyBtn = document.getElementById('copy-btn');
    const previewLink = document.getElementById('preview-link');

    // Check for query parameter
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get('q') || urlParams.get('question');

    // Initial button state
    updateSendButton();

    // Input listener for manual typing (if user interacts)
    searchInput.addEventListener('input', updateSendButton);

    if (query) {
        // Playback Mode
        startPlayback(query);
    } else {
        // Generator Mode
        generatorOverlay.classList.remove('hidden');
        setupGenerator();
    }

    function setupGenerator() {
        generateBtn.addEventListener('click', () => {
            const question = generatorInput.value.trim();
            if (!question) return;

            const baseUrl = window.location.origin + window.location.pathname;
            const link = `${baseUrl}?q=${encodeURIComponent(question)}`;

            resultLink.value = link;
            previewLink.href = link;
            resultArea.classList.remove('hidden');
        });

        copyBtn.addEventListener('click', () => {
            resultLink.select();
            document.execCommand('copy');
            copyBtn.textContent = 'Copied!';
            setTimeout(() => copyBtn.textContent = 'Copy', 2000);
        });
    }

    function updateSendButton() {
        if (searchInput.value.trim().length > 0) {
            sendBtn.classList.add('visible');
            sendBtn.removeAttribute('disabled');
        } else {
            sendBtn.classList.remove('visible');
            sendBtn.setAttribute('disabled', 'true');
        }
    }

    async function startPlayback(text) {
        // Initial delay
        await wait(1000);

        // Show mouse
        fakeMouse.classList.remove('hidden');

        // Start position (random off-center)
        const startX = window.innerWidth * 0.8;
        const startY = window.innerHeight * 0.2;
        moveMouseTo(startX, startY, 0);

        // 1. Move to input box
        const inputRect = searchInput.getBoundingClientRect();
        const inputTargetX = inputRect.left + (inputRect.width / 2);
        const inputTargetY = inputRect.top + (inputRect.height / 2);

        await animateMouse(startX, startY, inputTargetX, inputTargetY, 1500);

        // 2. Simulate Click
        await simulateClick(searchInput);

        // 3. Type text
        await typeText(text);

        // 4. Move to send button
        // Need to recalculate position because button might have just appeared/moved
        // Wait a tiny bit for layout update
        await wait(100);

        const btnRect = sendBtn.getBoundingClientRect();
        const btnTargetX = btnRect.left + (btnRect.width / 2);
        const btnTargetY = btnRect.top + (btnRect.height / 2);

        // Current mouse pos is at input center
        await animateMouse(inputTargetX, inputTargetY, btnTargetX, btnTargetY, 800);

        // 5. Click send
        await simulateClick(sendBtn);

        // 6. Redirect
        await wait(500);
        window.location.href = `https://chatgpt.com/?q=${encodeURIComponent(text)}`;
    }

    function moveMouseTo(x, y, duration = 0) {
        fakeMouse.style.transition = `transform ${duration}ms cubic-bezier(0.25, 0.1, 0.25, 1)`;
        fakeMouse.style.transform = `translate(${x}px, ${y}px)`;
    }

    function animateMouse(startX, startY, endX, endY, duration) {
        return new Promise(resolve => {
            moveMouseTo(endX, endY, duration);
            setTimeout(resolve, duration);
        });
    }

    async function typeText(text) {
        searchInput.focus();
        for (let i = 0; i < text.length; i++) {
            searchInput.value += text[i];
            updateSendButton(); // Update button visibility

            // Random typing speed
            const delay = 50 + Math.random() * 100;
            await wait(delay);
        }
    }

    async function simulateClick(element) {
        // Mouse click animation
        fakeMouse.classList.add('clicking');
        await wait(150);
        fakeMouse.classList.remove('clicking');

        element.classList.add('active');

        if (element === sendBtn) {
            element.style.transform = 'scale(0.9)';
            setTimeout(() => element.style.transform = 'scale(1)', 100);
        }

        await wait(200);
    }

    function wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
});
