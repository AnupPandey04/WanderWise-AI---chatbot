const form = document.querySelector('#planner-form');
const promptBox = document.querySelector('#prompt');
const submit = form.querySelector('button');
const chat = document.querySelector('#chat');

// Let travelers edit an example before sending it.
function suggestTrip(idea) {
  promptBox.value = idea;
  promptBox.focus();
}

for (const button of document.querySelectorAll('[data-idea]')) {
  button.addEventListener('click', () => suggestTrip(button.dataset.idea));
}

const surprises = [
  'Plan a houseboat trip through the backwaters of Kerala with local food stops.',
  'Take me stargazing in Spiti Valley. Include travel time and tips for the altitude.',
  'Plan a trip to Japan for cycling, hot springs and small towns.',
  'Help me explore the lakes and hiking trails of Banff, Canada.'
];

let nextIdea = Math.floor(Math.random() * surprises.length);
document.querySelector('#surprise').addEventListener('click', () => {
  suggestTrip(surprises[nextIdea]);
  nextIdea = (nextIdea + 1) % surprises.length;
});

function addMessage(text, className) {
  const message = document.createElement('p');
  message.className = className;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
  return message;
}

promptBox.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    if (!submit.disabled) form.requestSubmit();
  }
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const draft = promptBox.value.trim();
  if (!draft) {
    promptBox.value = '';
    promptBox.reportValidity();
    return;
  }

  // Send the selected preferences as part of the same chat message.
  let message = draft;
  for (const select of form.querySelectorAll('select')) {
    if (select.value) message += '\n' + select.name + ': ' + select.value;
  }

  document.body.classList.add('has-plan');
  chat.hidden = false;
  addMessage(message, 'question');
  const reply = addMessage('Planning your trip…', 'reply');
  submit.disabled = true;
  promptBox.value = '';
  promptBox.placeholder = 'Describe another trip, including the destination…';

  try {
    const response = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    if (!response.ok) throw new Error('Chat unavailable');
    const data = await response.json();
    if (!data.reply) throw new Error('Empty reply');
    reply.textContent = data.reply;
  } catch {
    reply.textContent = 'Could not load your plan. Please try again.';
    if (!promptBox.value) promptBox.value = draft;
  } finally {
    submit.disabled = false;
  }
});
