const form = document.getElementById('form');
const fileInput = document.getElementById('file');
const preview = document.getElementById('preview');
const result = document.getElementById('result');
const button = form.querySelector('button');

fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  result.textContent = '';
  preview.hidden = !file;
  if (file) preview.src = URL.createObjectURL(file);
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  button.disabled = true;
  result.textContent = 'Menganalisis...';

  try {
    const response = await fetch('/predict', { method: 'POST', body: new FormData(form) });
    if (!response.ok) throw new Error();
    const data = await response.json();

    result.textContent = '';
    for (const item of data.results) {
      const percent = (item.probability * 100).toFixed(1);
      const row = document.createElement('div');
      row.className = 'row';
      row.textContent = `${item.label}: ${percent}%`;

      const bar = document.createElement('progress');
      bar.max = 1;
      bar.value = item.probability;

      row.appendChild(bar);
      result.appendChild(row);
    }
  } catch (error) {
    result.textContent = 'Prediksi belum tersedia atau gagal diproses.';
  } finally {
    button.disabled = false;
  }
});
