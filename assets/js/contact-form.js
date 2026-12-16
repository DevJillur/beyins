const enquiryForm = document.querySelector('#project-enquiry');
if (enquiryForm) {
  enquiryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;
    const data = new FormData(enquiryForm);
    const subject = `Project enquiry from ${data.get('name')}`;
    const body = [
      `Name: ${data.get('name')}`,
      `Email: ${data.get('email')}`,
      `Service: ${data.get('service')}`,
      '',
      'Project details:',
      data.get('message'),
    ].join('\n');
    const status = document.querySelector('#form-status');
    if (status) status.textContent = 'Opening your email application. If it does not open, email beyinsoftware@gmail.com directly.';
    window.location.href = `mailto:beyinsoftware@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
