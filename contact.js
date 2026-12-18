const inquiryForm = document.getElementById('contact-inquiry-form');

inquiryForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const details = new FormData(inquiryForm);
  const body = Array.from(details, ([label, value]) => `${label}: ${value.trim()}`).join('\r\n');
  const subject = 'פנייה מהאתר של דרך ארץ גרופ';
  window.location.href = `${inquiryForm.action}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
