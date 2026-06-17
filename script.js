const WHATSAPP_NUMBER = "5531999999999";
const API_URL = "http://localhost:3000/api/leads";

function buildWhatsAppMessage(data = {}) {
  const text = `Olá, vim pelo site da ColdCar e quero um orçamento.\n\nNome: ${data.name || ''}\nTelefone: ${data.phone || ''}\nServiço: ${data.service || 'Ar-condicionado automotivo'}\nMensagem: ${data.message || ''}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

document.querySelectorAll('.whatsapp-btn').forEach((button) => {
  button.addEventListener('click', (event) => {
    event.preventDefault();
    window.open(buildWhatsAppMessage(), '_blank');
  });
});

const form = document.getElementById('leadForm');
const statusEl = document.getElementById('formStatus');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const data = {
    name: document.getElementById('name').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    service: document.getElementById('service').value,
    message: document.getElementById('message').value.trim(),
    source: 'coldcar-lp'
  };

  statusEl.textContent = 'Enviando...';

  try {
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    statusEl.textContent = 'Dados enviados. Abrindo WhatsApp...';
  } catch (error) {
    statusEl.textContent = 'Abrindo WhatsApp...';
  } finally {
    setTimeout(() => {
      window.open(buildWhatsAppMessage(data), '_blank');
      form.reset();
    }, 500);
  }
});
