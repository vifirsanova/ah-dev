/**
 * Обработка формы заявки «Запросите демонстрацию».
 *
 * Отправляет POST /api/lead на серверную часть (server.py).
 * Валидирует поля на клиенте, показывает ошибки под полями,
 * защищает от двойной отправки и деградирует корректно,
 * если серверная часть недоступна.
 */
(function () {
  'use strict';

  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/;
  var FIELD_LABELS = {
    name: 'Укажите имя — минимум 2 символа.',
    email: 'Укажите корректный адрес почты, например anna@company.ru.',
    company: 'Укажите название компании.'
  };

  function initLeadForm() {
    var form = document.getElementById('leadForm');
    if (!form) return;

    var submitBtn = document.getElementById('leadSubmit');
    var statusEl = document.getElementById('leadStatus');
    var defaultBtnText = submitBtn ? submitBtn.textContent : 'Отправить заявку';

    function fieldEl(name) {
      return form.querySelector('[name="' + name + '"]');
    }

    function setError(name, message) {
      var input = fieldEl(name);
      var errorEl = document.getElementById(name + 'Error');
      if (errorEl) errorEl.textContent = message || '';
      if (input) {
        if (message) {
          input.setAttribute('aria-invalid', 'true');
          input.classList.add('is-invalid');
        } else {
          input.removeAttribute('aria-invalid');
          input.classList.remove('is-invalid');
        }
      }
    }

    function setStatus(message, kind) {
      if (!statusEl) return;
      statusEl.textContent = message || '';
      statusEl.className = 'form-status' + (kind ? ' form-status--' + kind : '');
    }

    function collect() {
      return {
        name: (fieldEl('name') || {}).value || '',
        email: (fieldEl('email') || {}).value || '',
        company: (fieldEl('company') || {}).value || '',
        team_size: (fieldEl('team_size') || {}).value || '',
        message: (fieldEl('message') || {}).value || '',
        website: (fieldEl('website') || {}).value || '' // honeypot
      };
    }

    function validateClientSide(data) {
      var errors = {};
      if (data.name.trim().length < 2) errors.name = FIELD_LABELS.name;
      if (!EMAIL_RE.test(data.email.trim())) errors.email = FIELD_LABELS.email;
      if (data.company.trim().length < 2) errors.company = FIELD_LABELS.company;
      return errors;
    }

    function showErrors(errors) {
      setError('name', errors.name);
      setError('email', errors.email);
      setError('company', errors.company);
      var firstKey = Object.keys(errors)[0];
      if (firstKey) {
        var firstInput = fieldEl(firstKey);
        if (firstInput) firstInput.focus();
      }
    }

    function setBusy(busy) {
      if (!submitBtn) return;
      submitBtn.disabled = busy;
      submitBtn.textContent = busy ? 'Отправляем...' : defaultBtnText;
      form.setAttribute('aria-busy', busy ? 'true' : 'false');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      setStatus('');

      var data = collect();
      var errors = validateClientSide(data);
      showErrors(errors);
      if (Object.keys(errors).length) {
        setStatus('Проверьте выделенные поля.', 'error');
        return;
      }

      setBusy(true);

      fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (payload) {
            return { ok: res.ok, status: res.status, payload: payload };
          });
        })
        .then(function (result) {
          if (result.ok && result.payload.ok) {
            form.reset();
            showErrors({});
            setStatus('Заявка отправлена. Мы свяжемся с вами в течение одного рабочего дня.', 'success');
            return;
          }
          var fields = result.payload.fields || {};
          showErrors(fields);
          setStatus(
            result.payload.error ||
              (result.status === 429
                ? 'Слишком много заявок с вашего адреса. Попробуйте через минуту.'
                : 'Не удалось отправить заявку. Попробуйте ещё раз.'),
            'error'
          );
        })
        .catch(function () {
          setStatus(
            'Сервис приёма заявок недоступен. Напишите нам напрямую: vifirsanova@gmail.com',
            'error'
          );
        })
        .then(function () {
          setBusy(false);
        });
    });

    // Снимаем ошибку при редактировании поля.
    ['name', 'email', 'company'].forEach(function (name) {
      var input = fieldEl(name);
      if (!input) return;
      input.addEventListener('input', function () {
        if (input.classList.contains('is-invalid')) setError(name, '');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLeadForm);
  } else {
    initLeadForm();
  }
})();
