export const ROAST_MESSAGES = {
  nameEmpty: [
    'Invisible identity? Nice try. Enter your name.',
    'Blank name? Are you a phantom pothole? Enter your name.',
  ],
  nameShort: [
    'Even a Wi-Fi password has more characters. Enter at least 3.',
    'Two letters? Is that a name or a typo? Enter at least 3 characters.',
  ],
  nameLong: [
    'That name needs its own postal code. Keep it under 60 characters.',
    'Easy there, royalty—trim your name to 60 characters or fewer.',
  ],
  emailEmpty: [
    'Telepathy is offline today. Enter your email address.',
    'No email? How will Spotty send your detective receipt? Enter one.',
  ],
  emailInvalid: [
    "That's not an email, that's a cry for help. Try name@example.com.",
    'My owl eyes see zero valid email syntax there. Use name@example.com.',
  ],
  phoneEmpty: [
    'Silent mode forever? Enter a 10-digit phone number.',
    'A blank phone box cannot ring. Enter a 10-digit number.',
  ],
  phoneInvalid: [
    'Are you calling another galaxy? Enter a valid 10-digit number.',
    'Too many or too few digits—Spotty requires a clean 10-digit phone number.',
  ],
  ageEmpty: [
    'Ageless mystery? Enter your age between 18 and 100.',
    'Forgot your birth year? Enter an age between 18 and 100.',
  ],
  ageInvalid: [
    "Time travel isn't supported yet. Enter an age between 18 and 100.",
    'Unless you are a newborn or a wizard, enter an age between 18 and 100.',
  ],
  messageEmpty: [
    'A blank message? Even CivicCorp writes more than that. Write at least 10 characters.',
    'Silence is golden, except in a contact form. Write at least 10 characters.',
  ],
  messageShort: [
    "I've seen longer button labels. Write at least 10 characters.",
    'Ten characters minimum—give Spotty an actual sentence to read.',
  ],
  messageLong: [
    'Save some words for the sequel! Keep your message under 500 characters.',
    'Novel detected. Trim your message to 500 characters or fewer.',
  ],
  success: [
    "Everything looks perfect! Nicely done. You're officially unroastable.",
    'Spotless submission! Not a single crumb left to roast.',
  ],
};

const lastPickedByKey = {};

function pickRoast(key) {
  const pool = ROAST_MESSAGES[key] || ['Check that field again.'];
  const prev = lastPickedByKey[key];
  const candidates = pool.filter((l) => l !== prev);
  const chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
  lastPickedByKey[key] = chosen;
  return chosen;
}

export function validateRoastFormValues({ name, email, phone, age, message }) {
  const cleanName = String(name || '').trim();
  if (!cleanName) return { field: 'name', rule: 'nameEmpty', message: pickRoast('nameEmpty') };
  if (cleanName.length < 3) return { field: 'name', rule: 'nameShort', message: pickRoast('nameShort') };
  if (cleanName.length > 60) return { field: 'name', rule: 'nameLong', message: pickRoast('nameLong') };

  const cleanEmail = String(email || '').trim();
  if (!cleanEmail) return { field: 'email', rule: 'emailEmpty', message: pickRoast('emailEmpty') };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    return { field: 'email', rule: 'emailInvalid', message: pickRoast('emailInvalid') };
  }

  const cleanPhone = String(phone || '').trim();
  if (!cleanPhone) return { field: 'phone', rule: 'phoneEmpty', message: pickRoast('phoneEmpty') };
  const digits = cleanPhone.replace(/[\s\-()]/g, '');
  if (!/^\d{10}$/.test(digits)) {
    return { field: 'phone', rule: 'phoneInvalid', message: pickRoast('phoneInvalid') };
  }

  const cleanAge = String(age || '').trim();
  if (!cleanAge) return { field: 'age', rule: 'ageEmpty', message: pickRoast('ageEmpty') };
  const numAge = Number(cleanAge);
  if (!Number.isInteger(numAge) || numAge < 18 || numAge > 100) {
    return { field: 'age', rule: 'ageInvalid', message: pickRoast('ageInvalid') };
  }

  const cleanMsg = String(message || '').trim();
  if (!cleanMsg) return { field: 'message', rule: 'messageEmpty', message: pickRoast('messageEmpty') };
  if (cleanMsg.length < 10) return { field: 'message', rule: 'messageShort', message: pickRoast('messageShort') };
  if (cleanMsg.length > 500) return { field: 'message', rule: 'messageLong', message: pickRoast('messageLong') };

  return null;
}

export function initRoastMyForm({ container, onRoast, onValidSubmit, onClearForm }) {
  if (!container) return null;

  container.innerHTML = `
    <div class="roast-header">
      <div>
        <h2>Citizen Contact &amp; Feedback</h2>
        <p class="tagline">Send feedback to the NammaFix team—Spotty personally inspects every field.</p>
      </div>
      <span class="badge badge-type">Drop 8: Roast My Form</span>
    </div>

    <form id="roastFeedbackForm" novalidate>
      <div class="roast-grid">
        <div class="form-group">
          <label for="roastName">Name *</label>
          <input type="text" id="roastName" class="input roast-input" placeholder="e.g., Ananya Rao" />
        </div>

        <div class="form-group">
          <label for="roastEmail">Email *</label>
          <input type="email" id="roastEmail" class="input roast-input" placeholder="name@example.com" />
        </div>

        <div class="form-group">
          <label for="roastPhone">Phone Number (10 digits) *</label>
          <input type="tel" id="roastPhone" class="input roast-input" placeholder="9876543210" />
        </div>

        <div class="form-group">
          <label for="roastAge">Age (18–100) *</label>
          <input type="number" id="roastAge" class="input roast-input" placeholder="24" />
        </div>

        <div class="form-group roast-field-full">
          <label for="roastMessage">Message (10–500 chars) *</label>
          <textarea id="roastMessage" class="textarea roast-input" rows="3" placeholder="Tell us what Bengaluru ward needs Spotty's help next..."></textarea>
        </div>
      </div>

      <div id="roastErrorBanner" class="roast-error-banner hidden" role="alert"></div>
      <div id="roastSuccessBanner" class="roast-success-banner hidden" role="status"></div>

      <div class="roast-actions">
        <button type="submit" class="btn btn-primary">Send Feedback</button>
        <button type="button" id="roastResetBtn" class="btn btn-secondary">Clear</button>
      </div>
    </form>
  `;

  const form = container.querySelector('#roastFeedbackForm');
  const fields = {
    name: container.querySelector('#roastName'),
    email: container.querySelector('#roastEmail'),
    phone: container.querySelector('#roastPhone'),
    age: container.querySelector('#roastAge'),
    message: container.querySelector('#roastMessage'),
  };
  const errBanner = container.querySelector('#roastErrorBanner');
  const okBanner = container.querySelector('#roastSuccessBanner');
  const resetBtn = container.querySelector('#roastResetBtn');

  function clearFieldStates() {
    Object.values(fields).forEach((el) => {
      el.classList.remove('roast-invalid');
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    });
  }

  function clearAllErrors() {
    clearFieldStates();
    errBanner.classList.add('hidden');
    errBanner.textContent = '';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    okBanner.classList.add('hidden');
    clearFieldStates();

    const values = {
      name: fields.name.value,
      email: fields.email.value,
      phone: fields.phone.value,
      age: fields.age.value,
      message: fields.message.value,
    };

    const err = validateRoastFormValues(values);
    if (err) {
      const targetEl = fields[err.field];
      if (targetEl) {
        void targetEl.offsetWidth;
        targetEl.classList.add('roast-invalid');
        targetEl.setAttribute('aria-invalid', 'true');
        targetEl.setAttribute('aria-describedby', 'roastErrorBanner');
        targetEl.focus();
      }
      errBanner.textContent = err.message;
      errBanner.classList.remove('hidden');
      if (onRoast) onRoast(err.message);
      return;
    }

    clearAllErrors();
    const compliment = pickRoast('success');
    okBanner.textContent = `Feedback received! ${compliment}`;
    okBanner.classList.remove('hidden');
    form.reset();
    if (onValidSubmit) onValidSubmit(compliment);
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    clearAllErrors();
    okBanner.classList.add('hidden');
    if (onClearForm) onClearForm();
  });

  container.addEventListener('focusout', (e) => {
    if (!container.contains(e.relatedTarget) && errBanner.classList.contains('hidden')) {
      if (onClearForm) onClearForm();
    }
  });

  return {
    focusFirst() {
      container.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => fields.name.focus(), 250);
    },
  };
}
