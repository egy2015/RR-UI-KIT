# RR UI Kit

Komponen CSS bersama untuk RibuRupa, dimulai dari form yang nyaman digunakan dan kompatibel dengan pengaturan tampilan portal. Tidak ada dependensi runtime.

## Menggunakan

Muat `src/rr-ui.css` setelah stylesheet aplikasi. Komponen memakai variabel portal seperti `--brand`, `--field`, `--bw`, `--radius`, dan `--body`; tanpa variabel tersebut tersedia nilai bawaan. CSS komponen tidak mengubah elemen HTML global dan tidak menyediakan perilaku JavaScript.

Baseline ini baru ditujukan untuk portal. CMS memakai token yang berbeda: contohnya `--line` di CMS berisi deklarasi border lengkap, sedangkan portal memakainya sebagai warna. Jangan muat komponen ini langsung di CMS sebelum ada adapter token dan pengujian agar border serta tema tetap benar.

```html
<div class="rrui-field">
  <label class="rrui-label" for="category">Kategori</label>
  <select class="rrui-control rrui-select" id="category" name="category">
    <option value="media">Media</option>
    <option value="developer">Developer</option>
  </select>
</div>
<div class="rrui-field">
  <label class="rrui-label" for="asset">Unggah gambar</label>
  <input class="rrui-control rrui-file" id="asset" type="file" accept="image/*" aria-describedby="asset-hint">
  <small class="rrui-hint" id="asset-hint">Pilih gambar dari perangkat.</small>
</div>
```

Dropdown memakai elemen `select` asli; pilihan, navigasi keyboard dan pemilihan file tetap ditangani browser. Nama tombol pemilih file mengikuti bahasa browser. `accept` adalah petunjuk pemilihan, bukan validasi server. Pesan error harus dihubungkan dengan `aria-describedby` dan `aria-invalid="true"`.

## Komponen native HTML

Muat stylesheet dan modul dari lokasi file kit dalam proyek, lalu gunakan elemen berikut:

```html
<link rel="stylesheet" href="./css/rr-ui.css">
<script type="module" src="./js/elements.mjs"></script>

<form>
  <rr-dropdown label="Kategori" name="kategori" value="media"
    options='[{"label":"Media","value":"media"},{"label":"Developer","value":"developer"}]'>
  </rr-dropdown>
  <rr-file-input label="Pilih gambar" name="gambar" accept="image/*"></rr-file-input>
  <button type="submit">Kirim</button>
</form>
```

Pilihan juga bisa diatur sebagai properti JavaScript: `document.querySelector('rr-dropdown').options = [{ label: 'Media', value: 'media' }]`. Baca pilihan melalui `dropdown.value`, dan file melalui `fileInput.files`. Event `input` dan `change` dari kontrol native menggelembung seperti biasa. `fileInput.clear()` mengosongkan pilihan. Atribut `name`, `required`, dan `disabled` diteruskan ke kontrol; file input juga mendukung `multiple` dan `accept`. Jangan mengisi konten anak komponen: label dan kontrol dibuat oleh elemen.

## Daftar komponen

Lihat semuanya di https://ui.riburupa.com, lengkap dengan kode yang bisa disalin.

- Form: text input, textarea, dropdown, checkbox dan radio, kartu pilihan, input dengan awalan, pencarian, file input, area unggah, geser dan warna
- Aksi: button (utama, biasa, lime, hapus, sedang proses, nonaktif, ikon), salin tautan
- Pesan: alert, toast, dialog, progress, tag
- Navigasi: navbar, breadcrumb, tab
- Isi: card, daftar, keadaan kosong, tabel, buka tutup

Hampir semuanya CSS saja. Yang butuh JavaScript: tab memakai `<rr-tabs>` dari `elements.mjs`; dialog dan toast memakai beberapa baris di tab JavaScript pada halaman contoh. `.rrui-toast` harus sudah ada di halaman dengan `role="status"`: isi teksnya untuk menampilkan, kosongkan untuk menyembunyikan.

Aturan yang dijaga: teks minimal 4,5:1, garis kolom isian minimal 3:1 (`--rrui-field-line`), target sentuh 44 px, fokus keyboard terlihat, dan status tidak hanya dibedakan lewat warna. CSS memakai `light-dark()`, `:has()` dan `color-mix()` (browser sejak 2024).

## Komponen Vue 3

Jika repo kit ini sudah tersedia sebagai dependency lokal atau Git, import wrapper Vue dan stylesheet:

```vue
<script setup>
import { ref } from 'vue';
import { RrDropdown, RrFileInput } from '@riburupa/ui-kit/vue';
import '@riburupa/ui-kit/rr-ui.css';

const kategori = ref('media');
const options = [
  { label: 'Media', value: 'media' },
  { label: 'Developer', value: 'developer' },
];
function onFile(files) {
  console.log(files?.[0]);
}
</script>

<template>
  <RrDropdown v-model="kategori" label="Kategori" name="kategori" :options="options" />
  <RrFileInput label="Pilih gambar" name="gambar" accept="image/*" @change="onFile" />
</template>
```

`RrDropdown` mendukung `v-model`, `options`, `label`, `name`, `required` dan `disabled`. Nilai pilihan dikembalikan sebagai string seperti `select` HTML. `RrFileInput` mengirim `FileList` lewat event `change`; file tidak dapat diisi lewat `v-model` karena dibatasi browser. Vue adalah peer dependency opsional dan tidak diperlukan untuk HTML biasa. Package masih privat dan belum diterbitkan ke npm/CDN.

## Tema yang sudah ada

`src/legacy/rr.css` adalah salinan baseline dari `shorten-and-tree/shared/assets/rr.css` commit sumber yang ditandai di `PROVENANCE.md`. Ia mendefinisikan tujuh gaya (`brutal`, `soft`, `glass`, `minimal`, `outline`, `elegan`, `neon`), tema terang/gelap, aksen, palette dan font. File ini juga berisi reset global dan selector aplikasi lama: **jangan menambahkannya ke aplikasi yang sudah memakai baseline tersebut**. `rr-ui.css` dapat dimuat sesudahnya. Preferensi dan penyimpanannya tetap di aplikasi, bukan di kit.

Buka `examples/index.html` untuk melihat semua komponen pada tiap gaya, tema, dan aksen. Kode contohnya dibuat dari pratinjau di halaman itu, jadi cukup ubah pratinjaunya. `npm test` memeriksa kontrak dasar tanpa memasang dependensi; `test/browser-smoke.cjs` memeriksa di browser.

## Adopsi bertahap

Kit ini belum mengganti stylesheet produksi dan belum menjadi paket npm terbitan. Pilih layar per layar, pertahankan kontrak form dan test perilakunya.

