const form = document.querySelector('#contact-form');
const submit = form.querySelector('button');
const statusText = document.querySelector('#status');

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;

  // Native form validation handles missing fields and invalid email addresses.
  for (const field of form.querySelectorAll('[required]')) {
    if (!field.value.trim()) {
      field.value = '';
      field.reportValidity();
      return;
    }
  }

  submit.disabled = true;
  statusText.textContent = 'Sending your message…';
  try {
    emailjs.init('LXwiKjMV9cMNzEcYz');
    await emailjs.sendForm('service_df8v0sz', 'template_78dgqtp', form);
    statusText.textContent = 'Thanks! Your message has been sent.';
    form.reset();
  } catch {
    statusText.textContent = 'Your message could not be sent. Please try again.';
  } finally {
    submit.disabled = false;
  }
});
