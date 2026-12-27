import JSZip from 'jszip';

export interface PhpFileEntry {
  path: string;
  folder: string;
  fileName: string;
  oopRole: string;
  pdfPage: string;
  description: string;
  code: string;
}

export const PHP_PROJECT_FILES: PhpFileEntry[] = [
  {
    path: 'interfaces/LayananMedisInterface.php',
    folder: 'interfaces',
    fileName: 'LayananMedisInterface.php',
    oopRole: 'Abstraction (Interface)',
    pdfPage: 'Hal. 7',
    description:
      'Kontrak standar yang mewajibkan setiap tenaga medis memiliki method prosesPemeriksaan().',
    code: `<?php
interface LayananMedisInterface {
    public function prosesPemeriksaan(Pasien $pasien, string $keluhan): string;
}
`,
  },
  {
    path: 'abstracts/TenagaMedis.php',
    folder: 'abstracts',
    fileName: 'TenagaMedis.php',
    oopRole: 'Abstraction (Abstract Class) & Protected',
    pdfPage: 'Hal. 7',
    description:
      'Kerangka induk tenaga medis yang mengimplementasikan LayananMedisInterface, melindungi NIP dengan modifier protected, dan mendefinisikan method abstrak hitungBiayaKonsultasi().',
    code: `<?php
abstract class TenagaMedis implements LayananMedisInterface {
    public string $nama;
    protected string $nip; // Hanya bisa diakses class ini & turunannya

    public function __construct(string $nama, string $nip) {
        $this->nama = $nama;
        $this->nip = $nip;
    }

    public function getIdentitas(): string {
        return "{$this->nama} (NIP: {$this->nip})";
    }

    // Method abstrak yang wajib diimplementasikan oleh subclass
    abstract public function hitungBiayaKonsultasi(): int;
}
`,
  },
  {
    path: 'models/Pasien.php',
    folder: 'models',
    fileName: 'Pasien.php',
    oopRole: 'Class, Object, Attribute, Method & Encapsulation',
    pdfPage: 'Hal. 8',
    description:
      'Menyimpan data pasien dengan pemisahan public ($noRM, $nama) dan private ($nik, $diagnosis), serta getter/setter terkontrol untuk sensor NIK dan validasi diagnosis.',
    code: `<?php
class Pasien {
    // Public: Boleh diakses bebas (misal untuk layar antrean)
    public string $noRM;
    public string $nama;

    // Private: Data sensitif, tidak boleh diakses langsung dari luar class
    private string $nik;
    private string $diagnosis = "Belum diperiksa";

    public function __construct(string $noRM, string $nama, string $nik) {
        $this->noRM = $noRM;
        $this->nama = $nama;
        $this->nik = $nik;
    }

    // Getter terkontrol (Encapsulation): Sensor NIK saat ditampilkan
    public function getNikMasked(): string {
        return substr($this->nik, 0, 6) . "******" . substr($this->nik, -4);
    }

    // Setter terkontrol (Encapsulation): Hanya tenaga medis valid yang boleh mengisi
    public function setDiagnosis(string $diagnosisBaru, TenagaMedis $pemeriksa): void {
        if (empty(trim($diagnosisBaru))) {
            throw new Exception("Diagnosis tidak boleh kosong!");
        }
        $this->diagnosis = "{$diagnosisBaru} (Oleh: {$pemeriksa->nama})";
    }

    public function getDiagnosis(): string {
        return $this->diagnosis;
    }
}
`,
  },
  {
    path: 'models/RekamMedis.php',
    folder: 'models',
    fileName: 'RekamMedis.php',
    oopRole: 'Private, Protected & Encapsulation',
    pdfPage: 'Hal. 3 & 6',
    description:
      'Menerapkan proteksi diagnosa rahasia (private) dengan validasi peran pengguna pada setter setDiagnosa().',
    code: `<?php
class RekamMedis {
    private string $diagnosa = "Belum ditetapkan"; // Dibungkus agar tidak bisa diubah sembarangan

    // Jalur resmi (public method) untuk mengisi data dengan validasi
    public function setDiagnosa(string $kodeICD, string $peranPengguna): void {
        if ($peranPengguna !== "Dokter") {
            throw new Exception("Akses ditolak: Hanya Dokter yang dapat mengubah diagnosa.");
        }
        if (empty(trim($kodeICD))) {
            throw new Exception("Kode ICD tidak boleh kosong!");
        }
        $this->diagnosa = strtoupper(trim($kodeICD));
    }

    public function getDiagnosa(): string {
        return $this->diagnosa;
    }
}
`,
  },
  {
    path: 'models/DokterUmum.php',
    folder: 'models',
    fileName: 'DokterUmum.php',
    oopRole: 'Inheritance & Polymorphism',
    pdfPage: 'Hal. 9',
    description:
      'Turunan (subclass) TenagaMedis untuk layanan pemeriksaan umum dengan tarif konsultasi Rp 75.000.',
    code: `<?php
// Dokter Umum mewarisi sifat TenagaMedis
class DokterUmum extends TenagaMedis {
    public function prosesPemeriksaan(Pasien $pasien, string $keluhan): string {
        $pasien->setDiagnosis("Pemeriksaan Umum untuk keluhan: {$keluhan}", $this);
        return "Pemeriksaan selesai oleh Dokter Umum {$this->nama}.";
    }

    public function hitungBiayaKonsultasi(): int {
        return 75000;
    }
}
`,
  },
  {
    path: 'models/DokterSpesialis.php',
    folder: 'models',
    fileName: 'DokterSpesialis.php',
    oopRole: 'Inheritance & Polymorphism',
    pdfPage: 'Hal. 9',
    description:
      'Turunan TenagaMedis dengan atribut tambahan private $spesialisasi dan tarif konsultasi Rp 200.000.',
    code: `<?php
// Dokter Spesialis mewarisi sifat TenagaMedis dengan perilaku berbeda
class DokterSpesialis extends TenagaMedis {
    private string $spesialisasi;

    public function __construct(string $nama, string $nip, string $spesialisasi) {
        parent::__construct($nama, $nip);
        $this->spesialisasi = $spesialisasi;
    }

    public function prosesPemeriksaan(Pasien $pasien, string $keluhan): string {
        $pasien->setDiagnosis("Konsultasi Spesialis {$this->spesialisasi} - {$keluhan}", $this);
        return "Pemeriksaan mendalam selesai oleh dr. {$this->nama}, Sp.{$this->spesialisasi}.";
    }

    public function hitungBiayaKonsultasi(): int {
        return 200000;
    }
}
`,
  },
  {
    path: 'index.php',
    folder: 'root',
    fileName: 'index.php',
    oopRole: 'File Eksekusi Utama',
    pdfPage: 'Hal. 10',
    description:
      'Mengimpor seluruh class, membuat objek Pasien dan Dokter, lalu mendemonstrasikan polymorphism dan enkapsulasi.',
    code: `<?php
require_once 'interfaces/LayananMedisInterface.php';
require_once 'abstracts/TenagaMedis.php';
require_once 'models/Pasien.php';
require_once 'models/RekamMedis.php';
require_once 'models/DokterUmum.php';
require_once 'models/DokterSpesialis.php';

// 1. Membuat Object Pasien
$pasien1 = new Pasien("RM-2026-001", "Budi Santoso", "3313011205900001");

// 2. Membuat Object Dokter (Inheritance)
$dokterUmum = new DokterUmum("dr. Andi Pratama", "198501012010011001");
$dokterJantung = new DokterSpesialis("dr. Siti Rahma", "198005122008012002", "JP");

// 3. Demonstrasi Polymorphism (satu pemanggilan method, hasil berbeda)
echo "=== SIMULASI REKAM MEDIS ===\\n";
echo "Pasien: {$pasien1->nama} ({$pasien1->noRM})\\n";
echo "NIK (Masked): {$pasien1->getNikMasked()}\\n\\n";

echo $dokterUmum->prosesPemeriksaan($pasien1, "Demam dan batuk") . "\\n";
echo "Biaya: Rp " . number_format($dokterUmum->hitungBiayaKonsultasi(), 0, ',', '.') . "\\n";
echo "Rekam Medis: " . $pasien1->getDiagnosis() . "\\n\\n";

echo $dokterJantung->prosesPemeriksaan($pasien1, "Nyeri dada sebelah kiri") . "\\n";
echo "Biaya: Rp " . number_format($dokterJantung->hitungBiayaKonsultasi(), 0, ',', '.') . "\\n";
echo "Rekam Medis Terbaru: " . $pasien1->getDiagnosis() . "\\n";
`,
  },
  {
    path: 'README.md',
    folder: 'root',
    fileName: 'README.md',
    oopRole: 'Panduan Menjalankan Project',
    pdfPage: 'Hal. 6 & 11',
    description:
      'Ringkasan struktur folder dan cara menjalankan simulasi PHP melalui terminal CLI atau server lokal (XAMPP/Laragon).',
    code: `# SIM-RME Mini (OOP PHP)

Implementasi studi kasus Sistem Informasi Manajemen Rekam Medis Sederhana berdasarkan **Modul Pembelajaran OOP — Rekam Medis Rumah Sakit**.

## Struktur Folder
\`\`\`
sim-rme-oop/
├── interfaces/
│   └── LayananMedisInterface.php   # Abstraction (Interface)
├── abstracts/
│   └── TenagaMedis.php             # Abstraction (Abstract Class) & Protected
├── models/
│   ├── Pasien.php                  # Class, Object, Attribute, Method, Encapsulation
│   ├── RekamMedis.php              # Private, Protected, Encapsulation
│   ├── DokterUmum.php              # Inheritance & Polymorphism
│   └── DokterSpesialis.php         # Inheritance & Polymorphism
└── index.php                       # File utama untuk menjalankan aplikasi
\`\`\`

## Cara Menjalankan
1. Melalui terminal (PHP 8.0+):
   \`\`\`bash
   cd sim-rme-oop
   php index.php
   \`\`\`
2. Melalui XAMPP / Laragon:
   - Ekstrak folder \`sim-rme-oop\` ke dalam \`htdocs/\` (XAMPP) atau \`www/\` (Laragon).
   - Buka \`http://localhost/sim-rme-oop/index.php\` di peramban.

## Output yang Diharapkan
\`\`\`
=== SIMULASI REKAM MEDIS ===
Pasien: Budi Santoso (RM-2026-001)
NIK (Masked): 331301******0001

Pemeriksaan selesai oleh Dokter Umum dr. Andi Pratama.
Biaya: Rp 75.000
Rekam Medis: Pemeriksaan Umum untuk keluhan: Demam dan batuk (Oleh: dr. Andi Pratama)

Pemeriksaan mendalam selesai oleh dr. dr. Siti Rahma, Sp.JP.
Biaya: Rp 200.000
Rekam Medis Terbaru: Konsultasi Spesialis JP - Nyeri dada sebelah kiri (Oleh: dr. Siti Rahma)
\`\`\`
`,
  },
];

export const PDF_EXPECTED_OUTPUT = `=== SIMULASI REKAM MEDIS ===
Pasien: Budi Santoso (RM-2026-001)
NIK (Masked): 331301******0001

Pemeriksaan selesai oleh Dokter Umum dr. Andi Pratama.
Biaya: Rp 75.000
Rekam Medis: Pemeriksaan Umum untuk keluhan: Demam dan batuk (Oleh: dr. Andi Pratama)

Pemeriksaan mendalam selesai oleh dr. dr. Siti Rahma, Sp.JP.
Biaya: Rp 200.000
Rekam Medis Terbaru: Konsultasi Spesialis JP - Nyeri dada sebelah kiri (Oleh: dr. Siti Rahma)`;

export async function downloadSimRmeZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('sim-rme-oop');
  if (!root) return;

  for (const file of PHP_PROJECT_FILES) {
    root.file(file.path, file.code);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'sim-rme-oop.zip';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadSinglePhpFile(file: PhpFileEntry): void {
  const blob = new Blob([file.code], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = file.fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
