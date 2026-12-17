// Contact form: builds a WhatsApp message or an email draft from the fields.
// Nothing is sent by the site itself; the visitor sends it from their own app.
const inquiryForm = document.getElementById('contact-inquiry-form');
const status = document.getElementById('contact-form-status');
const WHATSAPP_NUMBER = '972522269555';
const EMAIL = 'office@telemisrael.com';

if (inquiryForm) {
  inquiryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!inquiryForm.reportValidity()) return;

    const channel = (event.submitter && event.submitter.dataset.channel) || 'whatsapp';
    const data = new FormData(inquiryForm);
    const lines = [];
    for (const [label, value] of data) {
      const text = String(value).trim();
      if (text) lines.push(`${label}: ${text}`);
    }
    const subject = 'פנייה מהאתר של משעולי תלם';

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
