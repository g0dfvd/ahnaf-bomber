const canvas = document.getElementById('matrixCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const matrixChars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ<>/{}[]|&^%#$@!';
const fontSize = 12;
const columns = canvas.width / fontSize;
const drops = Array(Math.floor(columns)).fill(1);

function drawMatrix() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#00ff41';
  ctx.font = fontSize + 'px monospace';
  for (let i = 0; i < drops.length; i++) {
    const char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
    ctx.fillText(char, i * fontSize, drops[i] * fontSize);
    if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
    drops[i]++;
  }
}
setInterval(drawMatrix, 50);

window.addEventListener('resize', () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; });

let isBombing = false;

function timestamp() { const d = new Date(); return d.toLocaleTimeString(); }

function addLog(message, type = 'info') {
  const logContent = document.getElementById('logContent');
  const logLine = document.createElement('div');
  logLine.className = `log-line ${type}`;
  logLine.textContent = `[${timestamp()}] ${message}`;
  logContent.appendChild(logLine);
  logContent.scrollTop = logContent.scrollHeight;
}

function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
  document.getElementById(tab + 'Tab').classList.add('active');
}

function clearLogs() {
  document.getElementById('logContent').innerHTML = '<div class="log-line info">[SYSTEM] Logs cleared.</div>';
}

function setStatus(text, color = '#00ff41') {
  const badge = document.getElementById('statusBadge');
  badge.textContent = '● ' + text; badge.style.color = color; badge.style.borderColor = color;
}

function updateStats(sent, total, target) {
  document.getElementById('statSent').textContent = sent;
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statTarget').textContent = target;
  const pct = total > 0 ? Math.min((sent / total) * 100, 100) : 0;
  document.getElementById('progressFill').style.width = pct + '%';
}

function validateBDNumber(num) {
  const clean = num.replace(/\D/g, '');
  return clean.length >= 10 && clean.length <= 11;
}

function formatDisplay(num) {
  let clean = num.replace(/\D/g, '');
  if (clean.startsWith('880')) clean = '0' + clean.slice(3);
  if (clean.length === 10) clean = '0' + clean;
  return '0' + clean.slice(-10);
}

async function startSMSBomb() {
  if (isBombing) { addLog('⚠️ Already bombing!', 'warning'); return; }
  const number = document.getElementById('smsNumber').value.trim();
  const amount = parseInt(document.getElementById('smsAmount').value) || 30;
  const delay = parseInt(document.getElementById('smsDelay').value) || 2;
  if (!number || !validateBDNumber(number)) { addLog('❌ Invalid number!', 'error'); return; }
  const formatted = formatDisplay(number);
  isBombing = true;
  const btn = document.getElementById('smsBtn');
  btn.disabled = true; btn.textContent = '⚡ BOMBING IN PROGRESS...';
  document.getElementById('statsCard').style.display = 'block';
  updateStats(0, amount, formatted);
  setStatus('BOMBING ACTIVE', '#ff3333');
  addLog(`🚀 SMS BOMBING started on ${formatted}`, 'success');
  addLog(`📡 Amount: ${amount} | Delay: ${delay}s`, 'info');

  try {
    const response = await fetch('/api/bomb/sms', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ number, amount, delay })
    });
    const data = await response.json();
    if (data.status === 'started') {
      addLog(`✅ ${data.message}`, 'success');
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 5) + 1;
        if (progress >= amount) {
          progress = amount; clearInterval(interval);
          addLog('✅ SMS BOMBING COMPLETED!', 'success');
          setStatus('COMPLETED', '#00ff41');
          isBombing = false; btn.disabled = false;
          btn.textContent = '⚡ START SMS BOMBING';
          updateStats(amount, amount, formatted);
        } else { updateStats(progress, amount, formatted); }
      }, (delay * 1000) / 5);
      setTimeout(() => {
        if (isBombing) {
          clearInterval(interval);
          addLog('✅ SMS BOMBING Completed', 'success');
          setStatus('COMPLETED', '#00ff41');
          isBombing = false; btn.disabled = false;
          btn.textContent = '⚡ START SMS BOMBING';
          updateStats(amount, amount, formatted);
        }
      }, (amount * delay * 1000) + 15000);
    }
  } catch (err) {
    addLog(`❌ Error: ${err.message}`, 'error');
    setStatus('ERROR', '#ff3333');
    isBombing = false; btn.disabled = false;
    btn.textContent = '⚡ START SMS BOMBING';
  }
}

async function startCallBomb() {
  if (isBombing) { addLog('⚠️ Already bombing!', 'warning'); return; }
  const number = document.getElementById('callNumber').value.trim();
  const amount = parseInt(document.getElementById('callAmount').value) || 20;
  const delay = parseInt(document.getElementById('callDelay').value) || 3;
  if (!number || !validateBDNumber(number)) { addLog('❌ Invalid number!', 'error'); return; }
  const formatted = formatDisplay(number);
  isBombing = true;
  const btn = document.getElementById('callBtn');
  btn.disabled = true; btn.textContent = '📞 CALL BOMBING IN PROGRESS...';
  document.getElementById('statsCard').style.display = 'block';
  updateStats(0, amount, formatted);
  setStatus('CALL BOMBING ACTIVE', '#ff8800');
  addLog(`📞 CALL BOMBING started on ${formatted}`, 'success');
  addLog(`📡 Amount: ${amount} | Delay: ${delay}s`, 'info');

  try {
    const response = await fetch('/api/bomb/call', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ number, amount, delay })
    });
    const data = await response.json();
    if (data.status === 'started') {
      addLog(`✅ ${data.message}`, 'success');
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 3) + 1;
        if (progress >= amount) {
          progress = amount; clearInterval(interval);
          addLog('✅ CALL BOMBING COMPLETED!', 'success');
          setStatus('COMPLETED', '#00ff41');
          isBombing = false; btn.disabled = false;
          btn.textContent = '📞 START CALL BOMBING';
          updateStats(amount, amount, formatted);
        } else { updateStats(progress, amount, formatted); }
      }, (delay * 1000) / 3);
      setTimeout(() => {
        if (isBombing) {
          clearInterval(interval);
          addLog('✅ CALL BOMBING Completed', 'success');
          setStatus('COMPLETED', '#00ff41');
          isBombing = false; btn.disabled = false;
          btn.textContent = '📞 START CALL BOMBING';
          updateStats(amount, amount, formatted);
        }
      }, (amount * delay * 1000) + 15000);
    }
  } catch (err) {
    addLog(`❌ Error: ${err.message}`, 'error');
    setStatus('ERROR', '#ff3333');
    isBombing = false; btn.disabled = false;
    btn.textContent = '📞 START CALL BOMBING';
  }
}

addLog('✅ AHNAF BOMBER v1.0 by @g0dfvd loaded', 'success');
