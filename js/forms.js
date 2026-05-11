function validateField(field) {
  const value = field.value.trim();
  const type = field.type;
  const required = field.hasAttribute('required');
  if (required && !value) return false;
  if (type === 'email' && value) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  if (type === 'tel' && value) return /^[\d\s\-\+\(\)]{7,}$/.test(value);
  return true;
}

function getErrorMsg(field) {
  const lang = localStorage.getItem('bie-language') || 'es';
  const type = field.type;
  if (type === 'email') {
    return lang === 'es' ? 'Ingresa un correo válido' : 'Enter a valid email';
  }
  return lang === 'es' ? 'Este campo es requerido' : 'This field is required';
}

function showError(field, message) {
  field.classList.add('error');
  let err = field.parentNode.querySelector('.field-error');
  if (!err) {
    err = document.createElement('span');
    err.className = 'field-error';
    field.parentNode.appendChild(err);
  }
  err.textContent = message;
}

function clearError(field) {
  field.classList.remove('error');
  const err = field.parentNode.querySelector('.field-error');
  if (err) err.remove();
}

function validateForm(form) {
  let valid = true;
  form.querySelectorAll('input:not([type="hidden"]):not([name="bot-field"]):not([type="checkbox"]), textarea, select').forEach(field => {
    if (!validateField(field)) {
      showError(field, getErrorMsg(field));
      if (valid) field.focus();
      valid = false;
    } else {
      clearError(field);
    }
  });
  return valid;
}

function handleNetlifyForm(form, successId) {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateForm(form)) return;

    const submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    const successEl = document.getElementById(successId);
    try {
      const data = new FormData(form);
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString()
      });
      form.reset();
      if (successEl) {
        successEl.hidden = false;
        successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setTimeout(() => { successEl.hidden = true; }, 7000);
      }
    } catch {
      const lang = localStorage.getItem('bie-language') || 'es';
      alert(lang === 'es' ? 'Error al enviar. Por favor intenta de nuevo.' : 'Send error. Please try again.');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  form.querySelectorAll('input, textarea, select').forEach(field => {
    field.addEventListener('blur', () => {
      if (!validateField(field)) {
        showError(field, getErrorMsg(field));
      } else {
        clearError(field);
      }
    });
    field.addEventListener('input', () => {
      if (field.classList.contains('error') && validateField(field)) clearError(field);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const contact = document.querySelector('form[name="contact-form"]');
  if (contact) handleNetlifyForm(contact, 'contact-success');

  const event = document.querySelector('form[name="event-registration"]');
  if (event) handleNetlifyForm(event, 'event-success');

  const newsletter = document.querySelector('form[name="newsletter"]');
  if (newsletter) handleNetlifyForm(newsletter, 'newsletter-success');
});
