(function() {
  'use strict';

  var featureData = {
    encryption: {
      title: 'Сквозное шифрование',
      slogan: 'Данные принадлежат только вам.',
      desc: 'Представьте, что вы отправляете коллеге не сам документ, а надёжный сейф с кодовым замком. Сквозное шифрование работает именно так: сообщения и файлы превращаются в нечитаемый набор символов прямо на вашем устройстве. В сеть уходит только этот «цифровой шум», а ключ от сейфа есть только у вас и получателя. Даже администраторы серверов АркХаба не могут открыть этот сейф, потому что у них физически нет кода.',
      visual: '<div class="anim-flow"><div class="anim-node active">Устройство А<br><small style="font-weight:400;color:var(--muted);">открытый текст</small></div><div class="anim-arrow">→</div><div style="display:flex;flex-direction:column;align-items:center;gap:6px;"><div class="anim-packet">a8f3...9c2e</div><div class="anim-packet">7b1d...4f6a</div><div class="anim-packet">e2c9...8b3d</div></div><div class="anim-arrow">→</div><div class="anim-node">Сеть / Интернет<br><small style="font-weight:400;color:var(--muted);">только шифротекст</small></div><div class="anim-arrow">→</div><div class="anim-node active">Устройство Б<br><small style="font-weight:400;color:var(--muted);">дешифровка локально</small></div></div>',
      details: `
        <p style="margin-bottom: 16px; font-size: 14px; line-height: 1.7;">В обычных мессенджерах сообщение по пути к получателю проходит через сервер, где его технически можно прочитать. В АркХабе этот этап исключён. Узел А шифрует файл уникальным сессионным ключом, передаёт его по P2P-каналу, а Узел Б дешифрует данные локально. Сервер видит только пакеты с хешами и временными метками.</p>
        <p style="margin-bottom: 16px; font-size: 14px; line-height: 1.7;">Эта архитектура гарантирует, что даже при компрометации сетевого узла злоумышленник не получит доступ к информации. Он перехватит лишь набор случайных символов, который невозможно расшифровать без закрытых ключей, хранящихся на устройствах участников.</p>
      `
    },
    quorum: {
      title: 'Кворумная подпись',
      slogan: 'Никаких единоличных решений.',
      desc: 'Кворум — это минимальное число участников, без которого принятие важного решения невозможно. В корпоративной среде это аналог банковской ячейки, которую можно открыть только двумя ключами одновременно. Критически важные документы (NDA, договоры, финансовые согласования) в АркХабе требуют подписи нескольких человек. Используется пороговая криптография (схема «k из n»).',
      visual: '<div class="anim-quorum"><div class="anim-doc">ДОГОВОР NDA · Фаза 2</div><div class="anim-avatars"><div class="anim-avatar signed">АС</div><div class="anim-avatar signed">ДТ</div><div class="anim-avatar" id="qAv1">МК</div><div class="anim-avatar" id="qAv2">ИП</div><div class="anim-avatar" id="qAv3">СВ</div></div><div class="anim-progress" id="qProgress">Ожидание подписи: 2 из 5</div></div>',
      details: `
        <p style="margin-bottom: 16px; font-size: 14px; line-height: 1.7;">Схема «k из n» означает, что для утверждения документа нужно собрать «k» подписей из общего числа «n» участников. Как только подписание начинается, файл блокируется для любых изменений. Каждый участник ставит свою часть криптографической подписи на своём устройстве. Пока не набрано нужное количество частей, документ не считается валидным и доступ к нему закрыт.</p>
        <p style="margin-bottom: 12px; font-size: 14px; line-height: 1.7;">Посмотрите, как это выглядит на практике для договора с порогом 3 из 5:</p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--text); text-align: left;">
              <th style="padding: 8px 0;">Статус подписи</th>
              <th style="padding: 8px 0;">Количество</th>
              <th style="padding: 8px 0;">Результат</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px dashed var(--border-soft);">
              <td style="padding: 8px 0;">Ожидание</td>
              <td>1 из 3</td>
              <td>Документ закрыт</td>
            </tr>
            <tr style="border-bottom: 1px dashed var(--border-soft);">
              <td style="padding: 8px 0;">В процессе</td>
              <td>2 из 3</td>
              <td>Документ закрыт</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;">Кворум собран</td>
              <td>3 из 3</td>
              <td style="font-weight:700;">Утверждено</td>
            </tr>
          </tbody>
        </table>
        <p style="font-size: 14px; line-height: 1.7;">Такая система исключает риск подделки или единоличного удаления важных данных одним недобросовестным сотрудником.</p>
      `,
      animate: function() {
        var avatars = [document.getElementById('qAv1'), document.getElementById('qAv2'), document.getElementById('qAv3')];
        var progress = document.getElementById('qProgress');
        if (!progress) return function(){};
        var signed = 2, i = 0;
        var interval = setInterval(function() {
          if (i >= avatars.length || !avatars[i]) {
            clearInterval(interval);
            progress.textContent = '✅ Утверждено / Подписано';
            progress.style.color = '#2a7a2a';
            return;
          }
          avatars[i].classList.add('signed');
          signed++;
          progress.textContent = 'Ожидание подписи: ' + signed + ' из 5';
          i++;
        }, 900);
        return function() { clearInterval(interval); };
      }
    },
    ai: {
      title: 'Внутренний ИИ-агент',
      slogan: 'Мощь ИИ без утечек.',
      desc: 'Сегодня многие компании используют нейросети для анализа документов или брейнштормов. Однако при работе с публичными ИИ (вроде ChatGPT) вы отправляете свои данные на сторонние серверы. В АркХабе встроенный ассистент работает изолированно внутри инфраструктуры компании.',
      visual: `
        <div class="anim-ai-container">
          <div class="anim-ai-node">
            <div class="anim-ai-node-header">
              <span>Локальный контур</span>
              <div class="anim-ai-status-dot"></div>
            </div>
            <div class="anim-ai-node-body">
              AI_MODEL<br>
              <span style="color: var(--text); font-weight: 700;">ACTIVE &amp; ISOLATED</span>
            </div>
          </div>
          <div style="font-size: 18px; color: var(--muted);">↓</div>
          <div class="anim-ai-node" style="border-color: #cc0000; background: var(--surface);">
            <div class="anim-ai-node-header" style="color: #cc0000; border-bottom-color: #cc0000;">
              <span>Внешние API</span>
            </div>
            <div class="anim-ai-node-body" style="color: #cc0000;">
              CONNECTION BLOCKED
            </div>
          </div>
        </div>
      `,
      details: `
        <p style="margin-bottom: 16px; font-size: 14px; line-height: 1.7;">Агент использует локальные модели, развёрнутые на ваших серверах. Запросы и контекст не отправляются во внешние API вроде OpenAI или Yandex. Интерфейс остаётся привычным — это обычный чат с ИИ, но с плашкой «Локальный контур: данные не покидают компанию».</p>
        <p style="margin-bottom: 12px; font-size: 14px; line-height: 1.7;">Сравните два подхода к работе с ИИ:</p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--text); text-align: left;">
              <th style="padding: 8px 0;">Параметр</th>
              <th style="padding: 8px 0;">Публичный ИИ</th>
              <th style="padding: 8px 0;">АркХаб</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px dashed var(--border-soft);">
              <td style="padding: 8px 0;">Где обрабатываются данные</td>
              <td>На серверах вендора</td>
              <td style="font-weight:700;">В вашем контуре</td>
            </tr>
            <tr style="border-bottom: 1px dashed var(--border-soft);">
              <td style="padding: 8px 0;">Обучение на ваших данных</td>
              <td>Возможно</td>
              <td style="font-weight:700;">Исключено</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;">Риск утечки</td>
              <td>Высокий</td>
              <td style="font-weight:700;">Минимальный</td>
            </tr>
          </tbody>
        </table>
        <p style="font-size: 14px; line-height: 1.7;">Вы получаете ускорение рутинных задач (суммаризация встреч, поиск по базе знаний) при полном сохранении коммерческой тайны.</p>
      `
    },
    dlp: {
      title: 'Защита от утечек',
      slogan: 'Полный контроль на периметре.',
      desc: 'Data Loss Prevention (DLP) — это автоматизированная система, которая предотвращает несанкционированную передачу конфиденциальных данных. В АркХабе она работает как умный швейцар на входе, который проверяет каждый файл, покидающий здание компании.',
      visual: '<div class="anim-dlp"><div class="anim-shield"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12" y2="16.01"/></svg></div><div class="anim-blocked">ПЕРЕСЫЛКА ЗАПРЕЩЕНА</div><div class="anim-log"><div class="anim-log-line">12:04 · <span>БЛОК</span> · Финансы_Q3.xlsx</div><div class="anim-log-line">11:47 · <span>БЛОК</span> · NDA_Alpha.pdf</div><div class="anim-log-line">10:22 · OK · Договор_фаза-2.pdf</div></div></div>',
      details: `
        <p style="margin-bottom: 16px; font-size: 14px; line-height: 1.7;">Система анализирует тип файла (например, финансовый отчёт или NDA) и личность получателя. Если сотрудник пытается переслать конфиденциальный документ внешнему контакту или скопировать его небезопасным способом, срабатывает блокировка. Каждое такое действие фиксируется в защищённом журнале событий (Audit Log).</p>
        <p style="margin-bottom: 12px; font-size: 14px; line-height: 1.7;">Пример работы фильтра при попытке отправить файл:</p>
        <ol style="margin-left: 20px; margin-bottom: 16px; font-size: 14px; line-height: 1.7;">
          <li style="margin-bottom: 6px;">Сотрудник нажимает «Поделиться» для файла <em>«Финансы_Q3.xlsx»</em>.</li>
          <li style="margin-bottom: 6px;">DLP-система распознаёт метку «Конфиденциально» и внешний email получателя.</li>
          <li style="margin-bottom: 6px;">Отправка блокируется, а сотрудник видит окно: «Файл защищён политикой безопасности».</li>
          <li>Запись об инциденте мгновенно поступает администратору безопасности.</li>
        </ol>
        <p style="font-size: 14px; line-height: 1.7;">В результате вы всегда знаете, кто и когда пытался вынести данные, и уверены, что информация не уйдёт на сторону.</p>
      `
    },
    feed: {
      title: 'Несоциальная лента',
      slogan: 'Только важное. Ноль цифрового шума.',
      desc: 'Современные соцсети построены на алгоритмах, которые подсовывают развлекательный контент, чтобы удержать ваше внимание. АркХаб использует принцип «сверху вниз» и полностью исключает социальное взаимодействие. Здесь нет лайков, комментариев или шеров.',
      visual: '<div class="anim-feed"><div class="anim-feed-item"><strong>Обновление политики</strong><em>Важное · Сегодня</em></div><div class="anim-feed-item"><strong>Добро пожаловать!</strong><em>HR · Вчера</em></div><div class="anim-feed-item"><strong>Финансовые отчёты Q3</strong><em>Finance · 2 дня назад</em></div></div>',
      details: `
        <p style="margin-bottom: 16px; font-size: 14px; line-height: 1.7;">Права на публикацию есть только у администраторов или HR. Остальные пользователи видят строго хронологический список: политики, приказы, новости найма. Здесь нет алгоритмов, которые могут «спрятать» важный пост или подсунуть развлекательный контент вместо рабочего объявления.</p>
        <p style="margin-bottom: 12px; font-size: 14px; line-height: 1.7;">Взгляните на разницу в фокусе:</p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 1px solid var(--text); text-align: left;">
              <th style="padding: 8px 0;">Обычная соцсеть</th>
              <th style="padding: 8px 0;">Лента АркХаб</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px dashed var(--border-soft);">
              <td style="padding: 8px 0;">Алгоритмическая выдача</td>
              <td style="font-weight:700;">Строгая хронология</td>
            </tr>
            <tr style="border-bottom: 1px dashed var(--border-soft);">
              <td style="padding: 8px 0;">Лайки и комментарии</td>
              <td style="font-weight:700;">Отсутствуют</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;">Цель — удержать внимание</td>
              <td style="font-weight:700;">Цель — донести информацию</td>
            </tr>
          </tbody>
        </table>
        <p style="font-size: 14px; line-height: 1.7;">Это даёт 100% гарантию того, что сотрудник увидел важную информацию, и полностью исключает отвлекающие факторы из рабочего процесса.</p>
      `
    },
    step1: {
      title: 'Шаг 01: Создайте пространство',
      slogan: 'Ваш личный защищённый контур.',
      desc: 'При первом входе вы создаёте изолированное пространство для команды. На этом этапе генерируется мастер-ключ, который никогда не покидает ваше устройство.',
      visual: `
        <div class="gui-mockup">
          <div class="gui-header">
            <span>Новое пространство</span>
            <span>Шаг 1 из 4</span>
          </div>
          <div class="gui-body">
            <div style="font-size: 12px; font-weight: 600; margin-bottom: 4px;">Название компании или отдела</div>
            <div class="gui-input">Alpha Group · M&A</div>
            <div style="font-size: 12px; font-weight: 600; margin-top: 8px; margin-bottom: 4px;">Политика безопасности</div>
            <div class="gui-row"><span>Сквозное шифрование</span><span class="gui-check">✓ Вкл</span></div>
            <div class="gui-row"><span>Кворумная подпись</span><span class="gui-check">✓ Вкл</span></div>
            <div class="gui-row"><span>Фильтр утечек</span><span class="gui-check">✓ Вкл</span></div>
            <div class="gui-btn" style="margin-top: 12px;">Создать защищённое пространство</div>
          </div>
        </div>
      `,
      details: `<p style="font-size: 14px; line-height: 1.7;">После нажатия кнопки система сгенерирует пару ключей (публичный и приватный). Публичный ключ нужен для шифрования входящих сообщений, а приватный останется только у вас. Потеря устройства означает потерю доступа, поэтому система сразу предложит создать зашифрованную резервную копию.</p>`
    },
    step2: {
      title: 'Шаг 02: Пригласите команду',
      slogan: 'Каждому участнику — свой ключ.',
      desc: 'Вы отправляете коллегам ссылку-приглашение. При переходе по ней на устройстве коллеги генерируется его персональный криптографический ключ.',
      visual: `
        <div class="gui-mockup">
          <div class="gui-header">
            <span>Управление доступом</span>
            <span>Шаг 2 из 4</span>
          </div>
          <div class="gui-body">
            <div class="gui-row">
              <div><strong>Анна Соколова</strong><br><small style="color:var(--muted);">Юрист</small></div>
              <span class="gui-check">✓ Ключ создан</span>
            </div>
            <div class="gui-row">
              <div><strong>Дмитрий Тарасов</strong><br><small style="color:var(--muted);">Финансы</small></div>
              <span class="gui-check">✓ Ключ создан</span>
            </div>
            <div class="gui-row">
              <div><strong>Мария Ковалёва</strong><br><small style="color:var(--muted);">R&D</small></div>
              <span style="color:var(--muted);">Ожидание...</span>
            </div>
            <div class="gui-input" style="margin-top: 8px;">https://arkhub.link/join/x8f-2k9a</div>
            <div class="gui-btn" style="margin-top: 12px;">Скопировать ссылку-приглашение</div>
          </div>
        </div>
      `,
      details: `<p style="font-size: 14px; line-height: 1.7;">Вы можете управлять ролями: администратор, редактор, наблюдатель. Каждая роль определяет, к каким чатам и файлам участник имеет доступ. Если устройство сотрудника скомпрометировано, вы можете отозвать его ключ в один клик, и он больше не сможет расшифровывать новые сообщения.</p>`
    },
    step3: {
      title: 'Шаг 03: Обменивайтесь и подписывайте',
      slogan: 'Документы получают статус только после согласия.',
      desc: 'Когда договор готов, вы отправляете его на кворумную подпись. Участники получают уведомление и ставят свою часть подписи прямо в интерфейсе.',
      visual: `
        <div class="gui-mockup">
          <div class="gui-header">
            <span>Договор NDA · Фаза 2</span>
            <span>Кворум: 2 из 3</span>
          </div>
          <div class="gui-body">
            <div class="gui-row">
              <span>Анна Соколова</span>
              <span class="gui-check">✓ Подписано</span>
            </div>
            <div class="gui-row">
              <span>Дмитрий Тарасов</span>
              <span class="gui-check">✓ Подписано</span>
            </div>
            <div class="gui-row">
              <span>Мария Ковалёва</span>
              <span style="color:var(--muted);">Ожидание...</span>
            </div>
            <div style="margin-top: 12px; font-size: 12px; font-weight: 600;">Ваша подпись:</div>
            <div class="gui-btn">Подписать документ</div>
          </div>
        </div>
      `,
      details: `<p style="font-size: 14px; line-height: 1.7;">Пока не собрано нужное число подписей, документ заблокирован для скачивания и пересылки. Как только кворум достигнут, система формирует финальный зашифрованный файл с цифровым сертификатом, подтверждающим, кто и когда его подписал.</p>`
    },
    step4: {
      title: 'Шаг 04: Контролируйте доступ',
      slogan: 'Полная прозрачность действий.',
      desc: 'Администратор безопасности видит все события в защищённом журнале (Audit Log). Если кто-то пытается обойти правила, система мгновенно реагирует.',
      visual: `
        <div class="gui-mockup">
          <div class="gui-header">
            <span>Журнал событий</span>
            <span>Онлайн</span>
          </div>
          <div class="gui-body">
            <div class="gui-row" style="color: #cc0000;">
              <span>12:04 · Попытка пересылки</span>
              <strong>БЛОК</strong>
            </div>
            <div class="gui-row" style="color: #cc0000;">
              <span>11:47 · Попытка пересылки</span>
              <strong>БЛОК</strong>
            </div>
            <div class="gui-row">
              <span>10:22 · Подпись договора</span>
              <span style="color: #2a7a2a; font-weight: 700;">OK</span>
            </div>
            <div class="gui-row">
              <span>09:15 · Вход в систему</span>
              <span style="color: #2a7a2a; font-weight: 700;">OK</span>
            </div>
            <div class="gui-btn" style="margin-top: 12px;">Экспортировать отчёт</div>
          </div>
        </div>
      `,
      details: `<p style="font-size: 14px; line-height: 1.7;">Журнал событий защищён от изменения (append-only). Даже администратор не может удалить или подделать запись о том, что файл был отправлен или подписан. Это помогает при внутренних расследованиях и соответствует требованиям комплаенса.</p>`
    }
  };

  var modalAnimCleanup = null;

  window.openModal = function(dataKey) {
    try {
      var data = featureData[dataKey];
      if (!data) { console.error('[modal] unknown key:', dataKey); return; }
      var overlay = document.getElementById('featureModal');
      var body = document.getElementById('modalBody');
      var titleEl = document.getElementById('modalTitleText');
      if (!overlay || !body || !titleEl) { console.error('[modal] missing nodes'); return; }

      titleEl.textContent = data.title;
      body.innerHTML =
        '<div class="modal-slogan">' + data.slogan + '</div>' +
        '<div class="modal-desc">' + data.desc + '</div>' +
        '<div class="modal-visual">' + data.visual + '</div>' +
        '<div class="modal-rich-text">' + data.details + '</div>';

      overlay.style.display = 'flex';
      overlay.style.opacity = '1';
      overlay.style.pointerEvents = 'auto';
      overlay.style.zIndex = '999999';
      document.body.style.overflow = 'hidden';

      if (data.animate) {
        setTimeout(function() { modalAnimCleanup = data.animate(); }, 350);
      }
    } catch (e) {
      console.error('[modal] open failed:', e);
    }
  };

  window.closeModal = function() {
    try {
      var overlay = document.getElementById('featureModal');
      if (!overlay) return;
      overlay.style.display = 'none';
      overlay.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
      document.body.style.overflow = '';
      if (modalAnimCleanup) { modalAnimCleanup(); modalAnimCleanup = null; }
    } catch (e) { console.error('[modal] close failed:', e); }
  };

  function bindModal() {
    try {
      document.querySelectorAll('.feature-btn').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          window.openModal(btn.getAttribute('data-feature'));
        });
      });

      document.querySelectorAll('.step-btn').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          window.openModal(btn.getAttribute('data-step'));
        });
      });

      var closeBtn = document.getElementById('modalCloseBtn');
      if (closeBtn) {
        closeBtn.addEventListener('click', function(e) {
          e.preventDefault();
          window.closeModal();
        });
      }

      var overlay = document.getElementById('featureModal');
      if (overlay) {
        overlay.addEventListener('click', function(e) {
          if (e.target === overlay) window.closeModal();
        });
      }

      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') window.closeModal();
      });

      console.log('[modal] bound to all buttons');
    } catch (e) { console.error('[modal] bind failed:', e); }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindModal);
  } else {
    bindModal();
  }
})();
