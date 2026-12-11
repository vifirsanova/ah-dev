(function() {
  'use strict';

  function initHero() {
    try {
      var scenes = document.querySelectorAll('.chat-scene');
      if (!scenes.length) return;
      var currentScene = 0;
      setInterval(function() {
        scenes[currentScene].classList.remove('active');
        currentScene = (currentScene + 1) % scenes.length;
        scenes[currentScene].classList.add('active');
      }, 10000);
    } catch (e) { console.warn('hero init failed', e); }
  }

  function initHeroHow() {
    try {
      var btn = document.getElementById('heroHowBtn');
      if (!btn) return;
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        var target = document.getElementById('features');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } catch (e) { console.warn('hero how init failed', e); }
  }

  function initTabs() {
    try {
      var tabBtns = document.querySelectorAll('.tab-btn');
      var tabPanes = document.querySelectorAll('.tab-pane');
      tabBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
          tabBtns.forEach(function(b) { b.classList.remove('active'); });
          tabPanes.forEach(function(p) { p.classList.remove('active'); });
          btn.classList.add('active');
          var target = document.getElementById('pane-' + btn.dataset.tab);
          if (target) target.classList.add('active');
        });
      });
    } catch (e) { console.warn('tabs init failed', e); }
  }

  function initEncryptionDemo() {
    try {
      var encInput = document.getElementById('enc-input');
      var encSend = document.getElementById('enc-send');
      var encChat = document.getElementById('encryption-chat');
      var chatScrollArea = document.querySelector('.chat-scroll-area');
      if (!encInput || !encSend || !encChat || !chatScrollArea) return;

      document.querySelectorAll('.prompt-chip').forEach(function(chip) {
        chip.addEventListener('click', function() {
          encInput.value = chip.getAttribute('data-prompt') || '';
          encInput.focus();
        });
      });

      function generateHash() {
        var chars = '0123456789abcdef', hash = '';
        for (var i = 0; i < 32; i++) hash += chars[Math.floor(Math.random() * 16)];
        return hash + '...';
      }

      encSend.addEventListener('click', function() {
        var text = encInput.value.trim();
        if (!text) return;
        var userMsg = document.createElement('div');
        userMsg.className = 'msg user';
        userMsg.textContent = text;
        encChat.appendChild(userMsg);
        encInput.value = '';
        chatScrollArea.scrollTop = chatScrollArea.scrollHeight;
        encSend.disabled = true;
        encSend.textContent = '...';
        encInput.disabled = true;

        var encryptUi = document.createElement('div');
        encryptUi.innerHTML = '<div class="encrypt-card"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:8px;"><span>Шифрование...</span><span id="pct">0%</span></div><div style="height:2px;background:var(--border-soft);"><div id="fill" style="height:100%;width:0%;background:var(--text);transition:width 0.2s;"></div></div></div>';
        encChat.appendChild(encryptUi);
        chatScrollArea.scrollTop = chatScrollArea.scrollHeight;

        var progress = 0;
        var fill = encryptUi.querySelector('#fill');
        var pct = encryptUi.querySelector('#pct');
        var interval = setInterval(function() {
          progress += Math.floor(Math.random() * 20) + 15;
          if (progress > 100) progress = 100;
          fill.style.width = progress + '%';
          pct.textContent = progress + '%';
          if (progress >= 100) {
            clearInterval(interval);
            setTimeout(function() {
              encryptUi.remove();
              var secureMsg = document.createElement('div');
              secureMsg.className = 'secure-msg';
              secureMsg.innerHTML = '<div class="secure-header"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Зашифровано</div><div class="secure-hash">HASH: ' + generateHash() + '</div>';
              encChat.appendChild(secureMsg);
              chatScrollArea.scrollTop = chatScrollArea.scrollHeight;
              setTimeout(function() {
                var botMsg = document.createElement('div');
                botMsg.className = 'msg bot';
                botMsg.textContent = 'Этот шифротекст — всё, что видят наши серверы.';
                encChat.appendChild(botMsg);
                chatScrollArea.scrollTop = chatScrollArea.scrollHeight;
                encSend.disabled = false;
                encSend.textContent = 'Отправить';
                encInput.disabled = false;
                encInput.focus();
              }, 800);
            }, 200);
          }
        }, 100);
      });

      encInput.addEventListener('keypress', function(e) { if (e.key === 'Enter') encSend.click(); });
    } catch (e) { console.warn('encryption demo init failed', e); }
  }

  function initFAQ() {
    try {
      document.querySelectorAll('.faq-question').forEach(function(btn) {
        btn.addEventListener('click', function() { btn.parentElement.classList.toggle('open'); });
      });
    } catch (e) { console.warn('faq init failed', e); }
  }

  function initCookies() {
    try {
      var banner = document.getElementById('cookieBanner');
      function dismiss() {
        if (banner) banner.classList.remove('visible');
        try { localStorage.setItem('cookiesAccepted', '1'); } catch(e) {}
      }
      var acceptBtn = document.getElementById('cookieAccept');
      var declineBtn = document.getElementById('cookieDecline');
      if (acceptBtn) acceptBtn.addEventListener('click', dismiss);
      if (declineBtn) declineBtn.addEventListener('click', dismiss);
      if (!localStorage.getItem('cookiesAccepted') && banner) {
        setTimeout(function() { banner.classList.add('visible'); }, 1500);
      }
    } catch (e) { console.warn('cookies init failed', e); }
  }

  function initBackToTop() {
    try {
      var backToTop = document.getElementById('backToTop');
      if (!backToTop) return;

      // На телефоне кнопка «наверх» перекрывает кнопку отправки формы,
      // поэтому скрываем её, пока на экране находится форма заявки.
      var leadForm = document.getElementById('leadForm');
      var formInView = false;
      if (leadForm && 'IntersectionObserver' in window) {
        new IntersectionObserver(function(entries) {
          formInView = entries[0].isIntersecting;
          update();
        }, { threshold: 0.15 }).observe(leadForm);
      }

      function update() {
        var show = window.scrollY > 600 && !formInView;
        backToTop.classList.toggle('visible', show);
        backToTop.classList.toggle('is-hidden', !show);
      }

      window.addEventListener('scroll', update, { passive: true });
      backToTop.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (e) { console.warn('backToTop init failed', e); }
  }

  function initCryptoProof() {
    try {
      var input = document.getElementById('crypto-input');
      var btnEnc = document.getElementById('btn-encrypt');
      var btnAttack = document.getElementById('btn-attack');
      var logNormal = document.getElementById('crypto-log-normal');
      var logHacker = document.getElementById('crypto-log-hacker');
      
      if (!input || !btnEnc || !btnAttack || !logNormal || !logHacker) return;

      var currentCiphertext = null;
      var currentIv = null;
      var currentKey = null;

      const bufToHex = (buffer) => {
        return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
      };

      const sleep = (ms) => new Promise(r => setTimeout(r, ms));

      const clearLogs = () => {
        logNormal.innerHTML = '';
        logHacker.innerHTML = '';
      };

      const print = (target, msg, isError = false) => {
        const color = isError ? '#cc0000' : 'inherit';
        target.innerHTML += `<div style="margin-bottom: 4px; color: ${color};">> ${msg}</div>`;
        target.scrollTop = target.scrollHeight;
      };

      btnEnc.addEventListener('click', async () => {
        const text = input.value.trim();
        if (!text) {
          clearLogs();
          print(logNormal, '[ERR] Введите текст.', true);
          return;
        }

        clearLogs();
        btnEnc.disabled = true;
        btnAttack.style.display = 'none';

        try {
          print(logNormal, '[NET] Генерация ключа AES-GCM (256-bit)...');
          await sleep(300);
          
          currentKey = await window.crypto.subtle.generateKey(
            { name: "AES-GCM", length: 256 },
            true,
            ["encrypt", "decrypt"]
          );
          print(logNormal, '[NET] Ключ сгенерирован. Ключ сохранён локально.');
          
          print(logNormal, '[NET] Генерация IV (Initialization Vector)...');
          await sleep(200);
          currentIv = window.crypto.getRandomValues(new Uint8Array(12));
          print(logNormal, `[NET] IV: ${bufToHex(currentIv)}`);

          print(logNormal, '[NET] Шифрование сообщения...');
          await sleep(400);
          const encodedText = new TextEncoder().encode(text);
          const ciphertextBuffer = await window.crypto.subtle.encrypt(
            { name: "AES-GCM", iv: currentIv },
            currentKey,
            encodedText
          );

          currentCiphertext = ciphertextBuffer;
          
          const hex = bufToHex(ciphertextBuffer);
          print(logNormal, `[NET] Ciphertext: ${hex.substring(0, 48)}...`);
          print(logNormal, '[NET] Пакет сформирован и отправлен в сеть.');
          
          btnAttack.style.display = 'block';
        } catch (err) {
          print(logNormal, `[ERR] Ошибка: ${err.message}`, true);
        } finally {
          btnEnc.disabled = false;
        }
      });

      btnAttack.addEventListener('click', async () => {
        if (!currentCiphertext || !currentIv || !currentKey) return;

        clearLogs();
        btnAttack.disabled = true;
        btnEnc.disabled = true;

        try {
          print(logHacker, '[HACK] Перехват пакета в сети...');
          await sleep(500);
          
          const originalHex = bufToHex(currentCiphertext);
          print(logHacker, `[HACK] Получен пакет. Ciphertext: ${originalHex.substring(0, 32)}...`);
          await sleep(400);

          print(logHacker, '[HACK] Взлом: изменение одного байта...');
          await sleep(400);
          
          const corruptedCiphertext = currentCiphertext.slice(0);
          const view = new Uint8Array(corruptedCiphertext);
          const byteIndex = Math.floor(view.length / 2);
          view[byteIndex] = view[byteIndex] ^ 0xFF;
          
          const corruptedHex = bufToHex(corruptedCiphertext);
          print(logHacker, `[HACK] Байт #${byteIndex} изменён.`, true);
          print(logHacker, `[HACK] Новый Ciphertext: ${corruptedHex.substring(0, 32)}...`);
          
          await sleep(600);

          print(logNormal, '[NET] Получатель: получен пакет из сети.');
          await sleep(400);
          print(logNormal, '[NET] Получатель: попытка расшифровки...');
          await sleep(600);

          await window.crypto.subtle.decrypt(
            { name: "AES-GCM", iv: currentIv },
            currentKey,
            corruptedCiphertext
          );

          print(logNormal, '[FAIL] ОШИБКА: Текст расшифрован! Атака удалась.', true);
          print(logHacker, '[HACK] Атака удалась! Данные скомпрометированы.', true);

        } catch (err) {
          await sleep(400);
          print(logNormal, '[DEFEND] БЛОКИРОВКА: Ошибка аутентификации GCM.', true);
          print(logNormal, '[DEFEND] Система обнаружила подмену данных и отклонила пакет.');
          
          print(logHacker, '[HACK] АТАКА ПРОВАЛЕНА.', true);
          print(logHacker, `[HACK] Криптографическая подпись (Auth Tag) не совпала.`);
          print(logHacker, `[HACK] Ошибка: ${err.name}`);
        } finally {
          btnAttack.disabled = false;
          btnEnc.disabled = false;
          btnAttack.style.display = 'none';
        }
      });
    } catch (e) { console.warn('crypto proof init failed', e); }
  }

  function initAll() {
    initHero();
    initHeroHow();
    initTabs();
    initEncryptionDemo();
    initFAQ();
    initCookies();
    initBackToTop();
    initCryptoProof();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
