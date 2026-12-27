const form = document.getElementById('form');
const input = document.getElementById('file');
const dropzone = document.getElementById('dropzone');
const preview = document.getElementById('preview');
const hint = document.getElementById('hint');
const filename = document.getElementById('filename');
const button = document.getElementById('submit');
const result = document.getElementById('result');

const NAMES = {
  glioma: 'Glioma',
  meningioma: 'Meningioma',
  notumor: 'Tanpa tumor',
  pituitary: 'Pituitary'
};
const MIN_CONFIDENCE = 0.7;
let selectedFile = null;

function showMessage(text, className) {
  result.innerHTML = '';
  const p = document.createElement('p');
  p.className = className;
  p.textContent = text;
  result.appendChild(p);
}

function selectFile(file) {
  if (!file) return;

  selectedFile = null;
  button.disabled = true;
  preview.hidden = true;
  hint.hidden = false;
  filename.textContent = '';

  if (!['image/jpeg', 'image/png'].includes(file.type)) {
    showMessage('Format harus JPG atau PNG.', 'error');
    return;
  }
  if (file.size > 4 * 1024 * 1024) {
    showMessage('Ukuran gambar maksimal 4 MB.', 'error');
    return;
  }

  selectedFile = file;
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
  hint.hidden = true;
  filename.textContent = file.name;
  button.disabled = false;
  showMessage('Klik Analisis untuk melihat hasil.', 'empty');
}

input.addEventListener('change', () => selectFile(input.files[0]));

['dragenter', 'dragover'].forEach(type => dropzone.addEventListener(type, e => {
  e.preventDefault();
  dropzone.classList.add('drag');
}));

['dragleave', 'drop'].forEach(type => dropzone.addEventListener(type, e => {
  e.preventDefault();
  dropzone.classList.remove('drag');
}));

dropzone.addEventListener('drop', e => selectFile(e.dataTransfer.files[0]));

function showResults(results) {
  const top = results[0];
  let html = `<div class="top"><small>Tebakan teratas</small>
    <b>${NAMES[top.label]}</b>${(top.probability * 100).toFixed(1)}%</div>`;

  if (top.probability < MIN_CONFIDENCE) {
    html += '<div class="warning">Hasil kurang yakin. Jangan jadikan acuan.</div>';
  }

  results.forEach(r => {
    const percent = (r.probability * 100).toFixed(1);
    html += `<div class="row"><span>${NAMES[r.label]}</span><span>${percent}%</span></div>
      <div class="bar"><div style="width:${percent}%"></div></div>`;
  });

  result.innerHTML = html;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!selectedFile) return;

  const data = new FormData();
  data.append('file', selectedFile);
  button.disabled = true;
  button.textContent = 'Menganalisis...';
  showMessage('Sedang memproses gambar...', 'empty');

  try {
    const response = await fetch('/predict', { method: 'POST', body: data });
    const json = await response.json();
    if (!response.ok) throw new Error(json.error);
    showResults(json.results);
  } catch (err) {
    showMessage('Gagal menganalisis. Coba lagi.', 'error');
  } finally {
    button.disabled = false;
    button.textContent = 'Analisis';
  }
});
