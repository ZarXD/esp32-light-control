let espUrl = "";

// --- Tab Navigation Logic ---
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function(e) {
        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        // Add active class to clicked item
        this.classList.add('active');

        // Hide all views
        document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
        
        // Show target view
        const targetViewId = this.getAttribute('data-target');
        const targetView = document.getElementById(targetViewId);
        if(targetView) {
            targetView.classList.add('active');
        }
    });
});

// --- Ripple Effect ---
document.addEventListener('click', function(e) {
    const target = e.target.closest('.m3-ripple');
    if (!target) return;

    const circle = document.createElement('span');
    const diameter = Math.max(target.clientWidth, target.clientHeight);
    const radius = diameter / 2;

    const rect = target.getBoundingClientRect();
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - rect.left - radius}px`;
    circle.style.top = `${e.clientY - rect.top - radius}px`;
    circle.classList.add('ripple');

    const existingRipple = target.querySelector('.ripple');
    if (existingRipple) {
        existingRipple.remove();
    }

    target.appendChild(circle);
    
    // Clean up
    setTimeout(() => {
        circle.remove();
    }, 600);
});

// --- Connection Logic ---
async function connectToESP(ipAddress) {
    if (!ipAddress) return;

    espUrl = ipAddress.startsWith('http') ? ipAddress : `http://${ipAddress}`;
    
    const btn = document.getElementById('btnConnect');
    const statusChip = document.getElementById('connectionStatus');
    const statusIcon = statusChip.querySelector('.status-icon');
    const statusText = statusChip.querySelector('.status-text');

    btn.innerText = "Connecting...";
    btn.disabled = true;
    
    statusChip.className = "hero-status";
    statusIcon.innerText = "wifi_find";
    statusText.innerText = "Connecting...";

    try {
        await fetchDeviceStatus('kamar');
        await fetchDeviceStatus('tamu');
        await fetchDeviceStatus('makan');

        // Success
        btn.innerText = "Connected";
        statusChip.className = "hero-status online";
        statusIcon.innerText = "wifi";
        statusText.innerText = "Connected";

        // Save successful IP to localStorage
        localStorage.setItem('esp32_ip', ipAddress);

        // Switch to Home view on successful connect
        document.querySelector('.nav-item[data-target="view-home"]').click();
        
    } catch (error) {
        console.error("Connection failed:", error);
        btn.innerText = "Save & Connect";
        statusChip.className = "hero-status offline";
        statusIcon.innerText = "wifi_off";
        statusText.innerText = "Offline";
    } finally {
        btn.disabled = false;
    }
}

document.getElementById('btnConnect').addEventListener('click', () => {
    const ipInput = document.getElementById('ipAddress').value.trim();
    if (!ipInput) return alert("IP cannot be empty!");
    connectToESP(ipInput);
});

// --- Device Control Logic ---
async function fetchDeviceStatus(room) {
    try {
        const response = await fetch(`${espUrl}/${room}`);
        const stateStr = await response.text();
        updateUI(room, stateStr.trim() === "ON");
    } catch (error) {
        console.error(`Failed to get status ${room}:`, error);
        throw error;
    }
}

async function toggleDevice(room) {
    try {
        const response = await fetch(`${espUrl}/${room}`, { method: 'POST' });
        const newStateStr = await response.text();
        updateUI(room, newStateStr.trim() === "ON");
    } catch (error) {
        console.error(`Failed to set status ${room}:`, error);
    }
}

['kamar', 'tamu', 'makan'].forEach(room => {
    // Click on Card or Toggle
    document.getElementById(`card${capitalize(room)}`).addEventListener('click', (e) => {
        if (!e.target.closest('.device-toggle-wrapper') && !e.target.closest('.m3-chip')) {
            toggleDevice(room);
        }
    });
    
    document.getElementById(`btn${capitalize(room)}`).addEventListener('click', (e) => {
        e.stopPropagation();
        toggleDevice(room);
    });
});

async function setAllLights(turnOn) {
    const stateStr = turnOn ? "ON" : "OFF";
    const btnOn = document.getElementById('btnAllOn');
    const btnOff = document.getElementById('btnAllOff');
    
    btnOn.disabled = true;
    btnOff.disabled = true;
    
    try {
        const response = await fetch(`${espUrl}/semuaLampu`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `state=${stateStr}`
        });
        const newState = await response.text();
        const isNowOn = newState.trim() === "ON";
        
        updateUI('kamar', isNowOn);
        updateUI('tamu', isNowOn);
        updateUI('makan', isNowOn);
    } catch (error) {
        console.error(`Failed to set all lights:`, error);
    } finally {
        btnOn.disabled = false;
        btnOff.disabled = false;
    }
}

document.getElementById('btnAllOn').addEventListener('click', () => setAllLights(true));
document.getElementById('btnAllOff').addEventListener('click', () => setAllLights(false));

function updateUI(room, isOn) {
    const capitalizedRoom = capitalize(room);
    const card = document.getElementById(`card${capitalizedRoom}`);
    const stateText = document.getElementById(`state${capitalizedRoom}`);

    if (isOn) {
        card.classList.remove('off');
        card.classList.add('on');
        stateText.innerText = "On";
    } else {
        card.classList.remove('on');
        card.classList.add('off');
        stateText.innerText = "Off";
    }
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// --- FAB Logic ---
document.getElementById('fabAction').addEventListener('click', async () => {
    // Quick action: Turn off all lights if any are on
    try {
        await fetch(`${espUrl}/semuaLampu`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `state=OFF`
        });
        updateUI('kamar', false);
        updateUI('tamu', false);
        updateUI('makan', false);
    } catch (error) {
        console.error("Failed to quick toggle all off");
    }
});

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Auto-connect if IP was saved previously
    const savedIP = localStorage.getItem('esp32_ip') || localStorage.getItem('esp32_ip_liquid');
    if (savedIP) {
        document.getElementById('ipAddress').value = savedIP;
        connectToESP(savedIP);
    }
});