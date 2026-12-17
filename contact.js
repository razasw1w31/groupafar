// Contact form: builds a WhatsApp message or an email draft from the fields.
// Nothing is sent by the site itself; the visitor sends it from their own app.
const inquiryForm = document.getElementById('contact-inquiry-form');
const status = document.getElementById('contact-form-status');
const WHATSAPP_NUMBER = '972522269555';
const EMAIL = 'office@groupisrael.com';

if (inquiryForm) {
  const nameField = inquiryForm.querySelector('#contact-name');
  const phoneField = inquiryForm.querySelector('#contact-phone');

  // Inline, announced errors (instead of browser bubbles) so messages stay
  // visible, are tied to their field, and are read by screen readers.
  function setError(field, message) {
    const box = document.getElementById(field.id + '-error');
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      if (box) box.textContent = message;
    } else {
      field.removeAttribute('aria-invalid');
      if (box) box.textContent = '';
    }
  }

  function validate(field) {
    if (field === nameField) {
      if (!field.value.trim()) return 'נא למלא שם מלא.';
    }
    if (field === phoneField) {
      const digits = field.value.replace(/\D/g, '');
      if (!field.value.trim()) return 'נא למלא מספר טלפון.';
      if (digits.length < 9 || digits.length > 15) return 'נא למלא מספר טלפון תקין, למשל 052-226-9555.';
    }
    return '';
  }

  [nameField, phoneField].forEach((field) => {
    if (!field) return;
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') setError(field, validate(field));
      if (status && status.textContent === 'יש לתקן את השדות המסומנים לפני השליחה.' && !inquiryForm.querySelector('[aria-invalid="true"]')) status.textContent = '';
    });
    field.addEventListener('blur', () => {
      if (field.value.trim() || field.getAttribute('aria-invalid') === 'true') setError(field, validate(field));
    });
  });

  inquiryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalid = null;
    [nameField, phoneField].forEach((field) => {
      if (!field) return;
      const message = validate(field);
      setError(field, message);
      if (message && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      if (status) status.textContent = 'יש לתקן את השדות המסומנים לפני השליחה.';
      firstInvalid.focus();
      return;
    }

    const channel = (event.submitter && event.submitter.dataset.channel) || 'whatsapp';
    const data = new FormData(inquiryForm);
    const lines = [];
    for (const [label, value] of data) {
      const text = String(value).trim();
      if (text) lines.push(`${label}: ${text}`);
    }
    const subject = 'פנייה מהאתר של דרך ארץ גרופ';

    if (channel === 'email') {
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
      if (status) status.textContent = 'נפתחת טיוטת דוא״ל עם הפרטים שמילאתם. יש לשלוח אותה מאפליקציית הדוא״ל.';
    } else {
      const message = `${subject}\n${lines.join('\n')}`;
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      // 'noopener' makes window.open return null, which would also navigate this tab away.
      const opened = window.open(url, '_blank');
      if (opened) opened.opener = null;
      else window.location.href = url;
      if (status) status.textContent = 'נפתחת הודעת וואטסאפ עם הפרטים שמילאתם. יש לשלוח אותה כדי שהפנייה תגיע אלינו.';
    }
  });
}
