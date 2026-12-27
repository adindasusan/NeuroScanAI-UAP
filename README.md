# NeuroScan AI

Klasifikasi Tumor Otak dari Citra MRI Menggunakan Custom CNN dan MobileNetV2

**Demo:** https://neuro-scan-ai-uap.vercel.app/

> Proyek ini dibuat untuk pembelajaran (UAP) dan **bukan alat diagnosis medis**.

## Deskripsi

Aplikasi web untuk mengklasifikasikan citra MRI otak ke dalam 4 kelas: glioma, meningioma, notumor, dan pituitary. Pengguna mengunggah gambar, lalu web menampilkan persentase tiap kelas.

## Dataset

Sumber: [Brain Tumor MRI Dataset (Kaggle)](https://www.kaggle.com/datasets/masoudnickparvar/brain-tumor-mri-dataset)

- Data awal 7.200 gambar; setelah 187 duplikat dibuang tersisa 7.013
- Diseimbangkan dengan random undersampling (seed 42): 1.681 per kelas, total 6.724
- Gambar mirip dikelompokkan (pHash, ambang 6) dan dibagi per kelompok agar tidak tersebar di subset berbeda
- Target split 70/15/15, **aktual 73,7 / 14,8 / 11,5**

| Subset | glioma | meningioma | notumor | pituitary | Total |
|---|---|---|---|---|---|
| Train | 1304 | 1242 | 1230 | 1179 | 4955 |
| Validation | 212 | 245 | 246 | 293 | 996 |
| Test | 165 | 194 | 205 | 209 | 773 |

## Preprocessing

- Grayscale, padding ke 224x224, 3 kanal, batch 32
- Normalisasi di dalam model: Custom CNN 0 sampai 1, MobileNetV2 -1 sampai 1
- Augmentasi ringan hanya saat training

## Model

1. **Custom CNN**: dibangun dari awal (423.268 parameter), maksimal 25 epoch dengan EarlyStopping (berhenti di epoch 8, bobot terbaik epoch 3)
2. **MobileNetV2**: transfer learning, 10 epoch
3. **MobileNetV2 Fine-tuning**: 30 layer terakhir dibuka, BatchNormalization dibekukan, Adam 1e-5, 8 epoch

## Hasil

| Model | Akurasi Val | Akurasi Test | Macro F1 Val | Macro F1 Test |
|---|---|---|---|---|
| Custom CNN | 71,29% | 72,45% | 0,7095 | 0,7235 |
| MobileNetV2 | 84,94% | 82,79% | 0,8425 | 0,8219 |
| **MobileNetV2 Fine-tuning** | **88,35%** | **87,45%** | **0,8780** | **0,8703** |

Model untuk web dipilih berdasarkan validation set, yaitu MobileNetV2 Fine-tuning. Model dikonversi ke TFLite (8,92 MB). Akurasi test TFLite 87,45% dan prediksinya 100% sama dengan model Keras.

### Grafik training

![Grafik Custom CNN](hasil/grafik_Custom%20CNN.png)
![Grafik MobileNetV2 dan Fine-tuning](hasil/grafik_MobileNetV2%20%2B%20Fine-tuning.png)

### Confusion matrix

![Custom CNN](hasil/cm_Custom%20CNN.png)
![MobileNetV2](hasil/cm_MobileNetV2.png)
![MobileNetV2 Fine-tuning](hasil/cm_MobileNetV2%20Fine-tuning.png)

## Analisis

- MobileNetV2 unggul 10,34 poin dari Custom CNN pada test set. Dugaan penyebabnya adalah bobot pretrained ImageNet.
- Fine-tuning menaikkan akurasi test 4,66 poin (82,79% menjadi 87,45%).

Performa model terbaik per kelas (test set):

| Kelas | Precision | Recall |
|---|---|---|
| glioma | 88,6% | 89,1% |
| meningioma | 90,8% | 66,0% |
| notumor | 96,1% | 95,6% |
| pituitary | 78,2% | 98,1% |

- Meningioma paling sulit: 44 gambar ditebak pituitary dan 18 ditebak glioma.
- 8 gambar bertumor ditebak notumor, jenis kesalahan yang berisiko secara medis.

## Keterbatasan

- Dataset tidak memiliki ID pasien, sehingga gambar dari pasien yang sama bisa saja berada di subset berbeda
- Gambar dari luar dataset dapat menghasilkan prediksi yang ragu atau salah

## Instalasi

Membutuhkan Python 3.13 dan PDM.

```bash
git clone https://github.com/adindasusan/NeuroScanAI-UAP.git
cd NeuroScanAI-UAP
pip install pdm
pdm install
pdm run python app.py
```

Buka http://127.0.0.1:5000
