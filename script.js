// Konfigurasi API dengan Host Baru
const API_KEY = 'ef66e4fffbmshc4ad32b653ea502p1c9116jsnef1759373801';
const API_HOST = 'ultimate-temp-mail-api.p.rapidapi.com';
const BASE_URL = `https://${API_HOST}`;

let currentEmail = "";
let readMessages = []; 

// 1. Fungsi Generate Email Baru
async function generateEmail() {
    const emailDisplay = document.getElementById('email-text');
    try {
        emailDisplay.innerText = "Memproses...";
        
        // Endpoint untuk mendapatkan email baru pada Ultimate API
        const response = await fetch(`${BASE_URL}/generate`, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': API_KEY,
                'x-rapidapi-host': API_HOST
            }
        });

        const data = await response.json();
        
        // Penanganan data agar tidak undefined
        currentEmail = data.address || data.email || (Array.isArray(data) ? data[0] : data);
        
        if (!currentEmail || typeof currentEmail !== 'string') {
            throw new Error("Format email tidak valid");
        }

        emailDisplay.innerText = currentEmail;
        
        // Reset tampilan inbox
        document.getElementById('unread-messages-list').innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🔔</div>
                <p>Belum ada pesan baru.</p>
            </div>`;
            
    } catch (err) {
        console.error("Generate Error:", err);
        emailDisplay.innerText = "Gagal (Limit API)";
    }
}

// 2. Fungsi Cek Pesan Masuk (Sesuai parameter address kamu)
async function checkMessages() {
    if (!currentEmail || currentEmail.includes("...")) return;
    
    try {
        // Menggunakan endpoint read-messages dengan parameter address
        const response = await fetch(`${BASE_URL}/read-messages?address=${encodeURIComponent(currentEmail)}`, {
            method: 'GET',
            headers: {
                'x-rapidapi-key': API_KEY,
                'x-rapidapi-host': API_HOST
            }
        });
        
        const messages = await response.json();

        // Ultimate API biasanya mengembalikan array pesan
        if (Array.isArray(messages) && messages.length > 0) {
            renderUpdates(messages);
        }
    } catch (e) {
        console.log("Menunggu email masuk...");
    }
}

// 3. Render Daftar Pesan ke Tab Updates
function renderUpdates(messages) {
    const container = document.getElementById('unread-messages-list');
    container.innerHTML = "";
    
    messages.forEach(msg => {
        const div = document.createElement('div');
        div.className = 'email-box-card';
        div.style.textAlign = 'left';
        div.style.cursor = 'pointer';
        
        // Menyesuaikan properti object (from, subject, body)
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between">
                <strong>${msg.from || 'Unknown'}</strong>
                <span style="color:#007AFF; font-size:10px">NEW</span>
            </div>
            <div style="font-size:13px; margin-top:5px; color:#333">${msg.subject || '(No Subject)'}</div>
        `;
        
        div.onclick = () => {
            alert(`Dari: ${msg.from}\nSubjek: ${msg.subject}\n\nIsi:\n${msg.body || msg.text || 'Kosong'}`);
        };
        container.appendChild(div);
    });
}

// Fungsi Tab & Copy tetap sama
function switchTab(tabId, el) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    if(el) el.classList.add('active');
}

function copyEmail() {
    const text = document.getElementById('email-text').innerText;
    if(text.includes("@")) {
        navigator.clipboard.writeText(text);
        alert("Email disalin ke clipboard!");
    }
}

// Inisialisasi
document.addEventListener('DOMContentLoaded', () => {
    generateEmail();
    setInterval(checkMessages, 5000); // Cek setiap 5 detik
});
