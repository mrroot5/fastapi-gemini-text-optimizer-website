// const API_URL = 'https://fastapi-gemini-text-optimizer-397905722730.europe-west1.run.app';
const API_URL = 'http://localhost:8000';
const QUERY_TOKEN = 'kleenex2';
const HEADER_TOKEN = 'tactics4-appetite3-rundown4-primate8';

var SERVER_ONLINE = false;

// Wake up server on load
async function wakeUpServer() {
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');

    try {
        const response = await fetch(`${API_URL}/health?token=${QUERY_TOKEN}`, {
            method: 'GET',
            headers: { 'x-token': HEADER_TOKEN }
        });

        if (response.ok) {
            statusDot.classList.add('ready');
            statusText.textContent = 'Server ready';
        } else {
            throw new Error('Server not responding');
        }
    } catch (error) {
        statusDot.classList.add('error');
        statusText.textContent = 'Server offline - waking up...';

        // FIXME Remove status management, just do the call

        // Retry after delay if initial check fails
        setTimeout(async () => {
            try {
                await fetch(`${API_URL}/health?token=${QUERY_TOKEN}`, {
                    headers: { 'x-token': HEADER_TOKEN }
                });
                statusDot.classList.remove('error');
                statusDot.classList.add('ready');
                statusText.textContent = 'Server ready';
            } catch (e) {
                statusText.textContent = 'Server unavailable';
            }
        }, 5000);
    }
}

function showAlert(message, type) {
    const alert = document.getElementById('alert');

    alert.textContent = message;
    alert.className = `alert ${type} active`;
}

function hideAlert() {
    const alert = document.getElementById('alert');

    alert.classList.remove('active');
}

function showResults(data) {
    document.getElementById('transformedTitle').textContent = data.transformed.title;
    document.getElementById('transformedDescription').textContent = data.transformed.description;
    document.getElementById('results').classList.add('active');
    document.getElementById('placeholder').style.display = 'none';
}

function addEvents() {
    const form = document.getElementById('transformForm');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const loading = document.getElementById('loading');
        const title = document.getElementById('title').value.trim();
        const description = document.getElementById('description').value.trim();
        const submitBtn = document.getElementById('submitBtn');
        const results = document.getElementById('results');

        if (!title || !description) {
            showAlert('Please fill in all fields', 'error');
            return;
        }

        hideAlert();
        submitBtn.disabled = true;
        loading.classList.add('active');
        results.classList.remove('active');

        try {
            const response = await fetch(`${API_URL}/products/transform?token=${QUERY_TOKEN}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-token': HEADER_TOKEN
                },
                body: JSON.stringify({
                    product: { title, description }
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            if (data.success) {
                showResults(data);
                showAlert('Transformation successful!', 'success');
            } else {
                showAlert(`Transformation failed: ${data.error}`, 'error');
            }
        } catch (error) {
            showAlert(`Error: ${error.message}`, 'error');
        } finally {
            submitBtn.disabled = false;
            loading.classList.remove('active');
        }
    });

}


function main() {
    wakeUpServer();
    addEvents();
}

main();
