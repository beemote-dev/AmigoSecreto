const form = document.querySelector('#reveal-form');
const input = document.querySelector('#code');
const error = document.querySelector('#code-error');
const submit = form.querySelector('button[type="submit"]');
const result = document.querySelector('#result');
const resultTitle = document.querySelector('#result-title');

input.addEventListener('input', clearError);
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submit.disabled) return;

  const code = input.value.trim();
  if (!/^[a-z]{5}$/i.test(code)) {
    showError('Digite exatamente 5 letras de A a Z.');
    return;
  }

  clearError();
  submit.disabled = true;
  input.readOnly = true;
  form.setAttribute('aria-busy', 'true');
  submit.textContent = 'Consultando…';
  let message;
  let invalid = false;

  try {
    const response = await fetch('./api/reveal', {
      method: 'POST',
      headers: { 'X-Reveal-Code': code.toUpperCase() },
      cache: 'no-store',
    });

    if (response.ok) {
      const { recipient } = await response.json();
      if (typeof recipient !== 'string' || !recipient) throw new Error('Resposta inválida');
      form.reset();
      resultTitle.textContent = recipient;
      form.hidden = true;
      result.hidden = false;
      resultTitle.focus();
    } else if (response.status === 404) {
      message = 'Código inválido. Confira as letras e tente de novo.';
      invalid = true;
    } else if (response.status === 429) {
      const minutes = Math.max(1, Math.ceil(Number(response.headers.get('Retry-After')) / 60));
      const wait = minutes === 1 ? '1 minuto' : `${minutes} minutos`;
      message = `Muitas tentativas. Tente novamente em ${wait}.`;
    } else {
      throw new Error('Consulta indisponível');
    }
  } catch {
    message = 'Não foi possível consultar agora. Tente novamente em instantes.';
  } finally {
    submit.disabled = false;
    input.readOnly = false;
    form.removeAttribute('aria-busy');
    submit.textContent = 'Descobrir quem eu tirei';
  }

  if (message) showError(message, invalid);
});

document.querySelector('#reset').addEventListener('click', () => {
  result.hidden = true;
  resultTitle.textContent = '';
  form.hidden = false;
  input.focus();
});

function clearError() {
  error.textContent = '';
  input.removeAttribute('aria-invalid');
}

function showError(message, invalid = true) {
  error.textContent = message;
  if (invalid) input.setAttribute('aria-invalid', 'true');
  input.focus();
}
