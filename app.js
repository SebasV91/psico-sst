// Configuración de Supabase
const SUPABASE_URL = 'https://tumoqpruputgbjeitzsp.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_4rBcf7c5f3eM0KFLegBDyQ_s_3DJ8ZE';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Función para alternar entre los módulos
function switchTab(tabId, event) {
  if (event) event.preventDefault();

  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

  const targetTab = document.getElementById(tabId);
  if (targetTab) targetTab.classList.add('active');
  if (event && event.currentTarget) event.currentTarget.classList.add('active');
}

// Lógica del Visor de Imágenes (Zoom Modal)
document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('modalImg');
  const closeBtn = document.querySelector('.modal-close');

  document.querySelectorAll('.zoomable-img').forEach(img => {
    img.addEventListener('click', function() {
      modal.style.display = 'block';
      modalImg.src = this.src;
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', () => modal.style.display = 'none');
  window.addEventListener('click', (e) => {
    if (e.target === modal) modal.style.display = 'none';
  });
});

// Escala de puntuación Likert (1 al 4)
const scaleScores = {
  "Siempre": 4,
  "Casi siempre": 3,
  "Casi nunca": 2,
  "Nunca": 1
};

// Envío de la encuesta anónima directamente a Supabase
const psicoForm = document.getElementById('psicoForm');
if (psicoForm) {
  psicoForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const submitBtn = this.querySelector('.btn-submit');
    const feedback = document.getElementById('surveyFeedback');
    submitBtn.disabled = true;
    submitBtn.innerText = 'Enviando de forma segura...';

    const formData = new FormData(this);
    const registro = {};
    let sum = 0;
    let count = 0;

    for (let i = 1; i <= 15; i++) {
      const value = formData.get('p' + i);
      const score = scaleScores[value] || 0;
      registro[`p${i}_texto`] = value;
      registro[`p${i}_puntaje`] = score;
      sum += score;
      count++;
    }

    registro.puntaje_total = sum;
    registro.promedio = Number((sum / count).toFixed(2));

    // Insertar en Supabase
    const { error } = await db
      .from('evaluaciones_psicosociales')
      .insert([registro]);

    submitBtn.disabled = false;
    submitBtn.innerText = 'Enviar Respuestas Anónimas';

    if (error) {
      console.error('Error al guardar en Supabase:', error);
      if (feedback) {
        feedback.style.color = '#C2442B';
        feedback.style.marginTop = '20px';
        feedback.innerText = 'Hubo un error al guardar tus respuestas. Por favor intenta nuevamente.';
      }
      return;
    }

    if (feedback) {
      feedback.style.color = '#0F766E';
      feedback.style.marginTop = '20px';
      feedback.innerText = '¡Tus respuestas han sido enviadas de forma 100% anónima! Gracias por contribuir a la salud mental en tu empresa.';
    }

    this.reset();
  });
}
