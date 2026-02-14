// ─── Config ───────────────────────────────────────────────────────────────

const DISTRACTIONS = [
  'refreshed Twitter',
  'scrolled TikTok',
  'watched YouTube "productivity" videos',
  'reorganized your bookmarks',
  'cleaned your desk instead',
  'checked LinkedIn for no reason',
  'went down a Wikipedia rabbit hole',
  'optimized your Notion setup',
  'researched the "best" tools',
  'refreshed your email',
  'replied to messages that could wait',
  'deep-dived into someone else\'s success story',
  'browsed "inspiration" for 3 hours',
  'tweaked your portfolio for the 47th time',
  'watched a "day in my life" vlog',
];

const TIME_WASTED = [
  '4 hours',
  '6 hours',
  '8 hours',
  '12 hours',
  'the whole day',
  'two full days',
  '42 times',
  '17 times',
  'enough to write the whole thing',
  'more time than the project would\'ve taken',
];

const OPPORTUNITY_COSTS = [
  'That startup you wanted to impress? They hired someone who actually finished.',
  'Your friend who shipped their thing? Yeah. They\'re getting traction.',
  'The client? They went with someone faster.',
  'The opportunity? It\'s gone. Someone else took it.',
  'The momentum you had? Evaporated.',
  'The investor who was interested? They moved on.',
  'The launch window? Closed.',
  'The idea you thought was unique? Someone else is building it. Right now.',
  'The credibility you were building? Delayed. Again.',
];

const REDEMPTION_LINES = [
  'Good news. You can still start. Close this tab.',
  'The deadline was arbitrary. The regret doesn\'t have to be. Start now.',
  'Future you is rooting for present you. Prove them wrong.',
  'One hour. That\'s all you need to start. Do it.',
  'This message is from one day after. You\'re still before. Use it.',
  'The best time was yesterday. The second best is right now. Go.',
  'Close this. Open your project. Type one line.',
  'You read this. That means you care. Act like it.',
];

const SAVAGE_ADDITIONS = [
  'Pathetic.',
  'We both saw this coming.',
  'Shocking. Absolutely shocking.',
  'At least you\'re consistent.',
  'Your past self is disappointed. So is future you.',
  'Wow. Just... wow.',
  'Predictable.',
];

const SUPPORTIVE_ADDITIONS = [
  'It\'s okay. Really.',
  'You\'re not alone in this.',
  'Progress isn\'t linear.',
  'Be kind to yourself.',
  'One missed deadline doesn\'t define you.',
  'You\'ve done hard things before.',
];

// ─── Helpers ──────────────────────────────────────────────────────────────

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function formatDeadline(dateStr) {
  if (!dateStr) return 'yesterday';
  const date = new Date(dateStr);
  const options = { weekday: 'long', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

function getDaysAfterDeadline(dateStr) {
  if (!dateStr) return 1;
  const deadline = new Date(dateStr);
  const now = new Date();
  const diff = now - deadline;
  return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

// ─── Message Generation ───────────────────────────────────────────────────

function generateMessage(project, deadline, progress, mode) {
  const daysAfter = getDaysAfterDeadline(deadline);
  const dayText = daysAfter === 1 ? 'One day' : `${daysAfter} days`;
  const distraction = pick(DISTRACTIONS);
  const timeWasted = pick(TIME_WASTED);
  const opportunityCost = pick(OPPORTUNITY_COSTS);
  const redemption = pick(REDEMPTION_LINES);

  let opening, body, closing;

  if (mode === 'savage') {
    const savageLine = pick(SAVAGE_ADDITIONS);
    opening = `Hey. It's you. ${dayText} after the deadline.\n\n${savageLine}\n\n`;
    body = `"${project}" is still not shipped.\nYou ${distraction} ${timeWasted} instead.\n\n${opportunityCost}`;
    closing = `\n\n---\n\n${redemption}`;
  } else if (mode === 'supportive') {
    const supportiveLine = pick(SUPPORTIVE_ADDITIONS);
    opening = `Hey. It's you. ${dayText} after the deadline.\n\n${supportiveLine}\n\n`;
    body = `"${project}" isn't done yet. You were at ${progress}% — you ${distraction} ${timeWasted} instead of pushing through.\n\n${opportunityCost}\n\nBut here's the thing:`;
    closing = `\n\n${redemption}`;
  } else {
    opening = `Hey. It's you. ${dayText} after the deadline.\n\n`;
    body = `"${project}" is still not shipped.\nYou ${distraction} ${timeWasted} instead.\n\n${opportunityCost}`;
    closing = `\n\n---\n\n${redemption}`;
  }

  return opening + body + closing;
}

// ─── DOM & UI ──────────────────────────────────────────────────────────────

const projectInput = document.getElementById('project');
const deadlineInput = document.getElementById('deadline');
const progressInput = document.getElementById('progress');
const progressValue = document.getElementById('progressValue');
const simulateBtn = document.getElementById('simulateBtn');
const countdownSection = document.getElementById('countdownSection');
const countdownDisplay = document.getElementById('countdownDisplay');
const outputSection = document.getElementById('outputSection');
const messageBubble = document.getElementById('messageBubble');
const bubbleContent = document.getElementById('bubbleContent');
const bubbleTime = document.getElementById('bubbleTime');
const shareBtn = document.getElementById('shareBtn');
const modeBtns = document.querySelectorAll('.mode-btn');

let currentMode = 'balanced';

// Set default deadline to tomorrow
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
deadlineInput.min = new Date().toISOString().split('T')[0];
deadlineInput.value = tomorrow.toISOString().split('T')[0];

// Progress slider
progressInput.addEventListener('input', () => {
  progressValue.textContent = `${progressInput.value}%`;
});

// Mode toggles
modeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    modeBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentMode = btn.dataset.mode;
  });
});

// Simulate button
simulateBtn.addEventListener('click', async () => {
  const project = projectInput.value.trim() || 'Your project';
  const deadline = deadlineInput.value;
  const progress = progressInput.value;

  // Hide output, show countdown
  outputSection.classList.add('hidden');
  countdownSection.classList.remove('hidden');

  // Countdown 3, 2, 1
  for (let i = 3; i >= 1; i--) {
    countdownDisplay.textContent = i;
    countdownDisplay.style.animation = 'none';
    countdownDisplay.offsetHeight; // Trigger reflow
    countdownDisplay.style.animation = 'pulse 1s ease-in-out';
    await new Promise((r) => setTimeout(r, 1000));
  }

  // Generate message
  const message = generateMessage(project, deadline, progress, currentMode);

  // Set bubble time (day after deadline)
  const deadlineDate = deadline ? new Date(deadline) : new Date();
  deadlineDate.setDate(deadlineDate.getDate() + 1);
  bubbleTime.textContent = deadlineDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Show output
  countdownSection.classList.add('hidden');
  outputSection.classList.remove('hidden');
  outputSection.dataset.mode = currentMode;
  bubbleContent.textContent = message;

  // Scroll to output
  outputSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// Share as image
shareBtn.addEventListener('click', async () => {
  if (typeof html2canvas === 'undefined') {
    alert('Share feature requires html2canvas. Please check your connection.');
    return;
  }

  shareBtn.textContent = 'Creating...';
  shareBtn.disabled = true;

  try {
    const canvas = await html2canvas(messageBubble, {
      backgroundColor: '#121216',
      scale: 2,
      useCORS: true,
    });

    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'deadline-panic-simulator.png';
      a.click();
      URL.revokeObjectURL(url);
    });
  } catch (err) {
    console.error(err);
    alert('Could not create image. Try again.');
  }

  shareBtn.textContent = 'Share';
  shareBtn.disabled = false;
});
