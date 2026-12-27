export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const MODULE_PDF_PATH =
  '/assets/aistudio/Modul_Pembelajaran_OOP_-_Rekam_Medis_Rumah_Sakit_58775a53.pdf';

export const CLASS_COMPONENTS_TABLE = [
  {
    component: 'Class',
    concept: 'Cetakan atau rancangan (blueprint) yang mendefinisikan struktur dan perilaku suatu entitas.',
    analogy: 'Formulir kosong Kartu Identitas Pasien atau template Rekam Medis.',
  },
  {
    component: 'Object',
    concept: 'Bentuk nyata atau hasil cetakan (instance) yang dibuat dari sebuah class.',
    analogy: 'Rekam medis nyata milik satu pasien tertentu yang sudah terisi data.',
  },
  {
    component: 'Attribute / Property',
    concept: 'Variabel yang berada di dalam class untuk menyimpan ciri-ciri atau data milik objek.',
    analogy: 'Nomor RM, Nama Lengkap, Tanggal Lahir, Golongan Darah, Alergi Obat.',
  },
  {
    component: 'Method',
    concept: 'Fungsi atau perilaku yang dapat dilakukan oleh class tersebut untuk mengolah data.',
    analogy: 'daftarKunjungan(), tambahDiagnosa(), cetakRingkasan().',
  },
];

export const ACCESS_MODIFIERS_TABLE = [
  {
    modifier: 'Public',
    scope: 'Bisa diakses dari mana saja (dari dalam maupun luar class).',
    medicalExample: 'Nama Pasien, Poli Tujuan, atau Jadwal Dokter yang boleh ditampilkan di layar antrean.',
  },
  {
    modifier: 'Private',
    scope: 'Hanya bisa diakses dari dalam class itu sendiri. Tidak bisa diakses langsung dari luar atau turunannya.',
    medicalExample: 'Diagnosa rahasia (misalnya penyakit sensitif), Nomor KTP/NIK, atau catatan khusus dokter.',
  },
  {
    modifier: 'Protected',
    scope: 'Hanya bisa diakses oleh class itu sendiri dan class turunannya (subclass).',
    medicalExample: 'Kode tarif dasar tindakan, NIP Dokter, atau riwayat alergi obat yang dibutuhkan oleh unit rawat jalan dan rawat inap.',
  },
];

export const OOP_SUMMARY_TABLE = [
  {
    concept: 'Class & Object',
    role: 'Template & wujud nyata data',
    benefit: 'Setiap pasien, dokter, dan kunjungan tercatat rapi sesuai struktur baku.',
  },
  {
    concept: 'Access Modifiers',
    role: 'Pengatur hak akses',
    benefit: 'Mencegah kebocoran data rahasia pasien kepada pihak yang tidak berwenang.',
  },
  {
    concept: 'Encapsulation',
    role: 'Validasi lewat method',
    benefit: 'Memastikan hanya dokter atau petugas berwenang yang bisa memperbarui diagnosa.',
  },
  {
    concept: 'Inheritance',
    role: 'Pewarisan sifat',
    benefit: 'Mempercepat pembuatan modul baru (misalnya IGD, Rawat Inap, Rawat Jalan).',
  },
  {
    concept: 'Polymorphism',
    role: 'Satu perintah, banyak perilaku',
    benefit: 'Proses penagihan dan pelaporan seragam meski tiap unit berbeda perhitungan.',
  },
  {
    concept: 'Abstraction',
    role: 'Kerangka tanpa detail rumit',
    benefit: 'Memudahkan integrasi sistem internal RS dengan layanan eksternal secara rapi.',
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '1',
    title: 'Inisialisasi Data (Class & Object)',
    desc: 'Saat aplikasi dijalankan, data pasien dan dokter dibuat sebagai objek terpisah di memori.',
  },
  {
    step: '2',
    title: 'Proteksi Data (Encapsulation & Access Modifiers)',
    desc: 'Atribut sensitif seperti $nik dan $diagnosis berstatus private. Akses langsung dari luar akan memicu Fatal Error dan hanya bisa diubah melalui setDiagnosis() oleh TenagaMedis.',
  },
  {
    step: '3',
    title: 'Kemudahan Pengembangan (Inheritance & Abstraction)',
    desc: 'Saat rumah sakit menambah peran baru seperti Dokter Gigi atau Perawat, pengembang cukup membuat class baru yang meng-extends TenagaMedis tanpa mengubah kode utama.',
  },
  {
    step: '4',
    title: 'Fleksibilitas Layanan (Polymorphism)',
    desc: 'Aplikasi kasir atau antrean cukup memanggil hitungBiayaKonsultasi() dan prosesPemeriksaan(), lalu sistem otomatis menyesuaikan tarif dan format catatan medis.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Class & Object',
    question:
      'Dalam analogi sistem rekam medis rumah sakit, manakah yang paling tepat menggambarkan perbedaan Class dan Object?',
    options: [
      'Class adalah formulir kosong rekam medis, sedangkan Object adalah rekam medis nyata milik pasien tertentu.',
      'Class adalah variabel NIK pasien, sedangkan Object adalah fungsi cetakRingkasan().',
      'Class hanya menyimpan data rahasia, sedangkan Object hanya menyimpan data publik.',
      'Class merupakan hasil cetakan di memori, sedangkan Object adalah cetakan/rancangannya.',
    ],
    correctIndex: 0,
    explanation:
      'Sesuai Tabel Halaman 1: Class adalah blueprint (formulir kosong), sedangkan Object adalah instance nyata yang sudah terisi data milik satu pasien tertentu.',
  },
  {
    id: 'q2',
    topic: 'Access Modifiers',
    question:
      'Atribut $nip pada abstract class TenagaMedis menggunakan modifier protected. Di mana saja atribut tersebut boleh diakses?',
    options: [
      'Dari semua file termasuk index.php secara langsung.',
      'Hanya di dalam class TenagaMedis dan class turunannya seperti DokterUmum atau DokterSpesialis.',
      'Hanya di dalam method getIdentitas() dan tidak boleh diakses oleh DokterSpesialis.',
      'Hanya oleh object Pasien saat memanggil setDiagnosis().',
    ],
    correctIndex: 1,
    explanation:
      'Modifier protected mengizinkan akses dari dalam class itu sendiri dan seluruh class turunannya (subclass), tetapi memblokir akses langsung dari luar.',
  },
  {
    id: 'q3',
    topic: 'Encapsulation',
    question:
      'Mengapa pada class Pasien, atribut $nik dan $diagnosis diberi access modifier private?',
    options: [
      'Agar bisa ditampilkan langsung pada layar antrean rumah sakit tanpa sensor.',
      'Agar kode PHP berjalan lebih cepat saat menghitung biaya konsultasi.',
      'Agar data sensitif tidak dapat diubah sembarangan dari luar class dan wajib melalui validasi getter/setter.',
      'Agar atribut tersebut otomatis diwariskan ke DokterUmum.',
    ],
    correctIndex: 2,
    explanation:
      'Encapsulation membungkus data sensitif (private) dan hanya membuka jalur resmi (public method) seperti getNikMasked() dan setDiagnosis() dengan validasi.',
  },
  {
    id: 'q4',
    topic: 'Encapsulation (Validasi)',
    question:
      'Apa yang terjadi jika programmer mencoba memanggil $pasien1->setDiagnosis("   ", $dokterUmum) pada SIM-RME Mini?',
    options: [
      'Diagnosis otomatis terisi menjadi "Demam dan batuk".',
      'Sistem melemparkan Exception dengan pesan "Diagnosis tidak boleh kosong!".',
      'Nilai diagnosis tetap disimpan sebagai spasi kosong tanpa peringatan.',
      'Objek $dokterUmum akan terhapus dari memori.',
    ],
    correctIndex: 1,
    explanation:
      'Di dalam models/Pasien.php terdapat pengecekan if (empty(trim($diagnosisBaru))) yang akan melempar Exception("Diagnosis tidak boleh kosong!").',
  },
  {
    id: 'q5',
    topic: 'Inheritance',
    question:
      'Kata kunci apa di PHP yang digunakan DokterUmum dan DokterSpesialis untuk mewarisi sifat dari TenagaMedis?',
    options: ['implements', 'includes', 'extends', 'abstract'],
    correctIndex: 2,
    explanation:
      'Inheritance (pewarisan) dari class induk menggunakan kata kunci extends. Kata kunci implements digunakan saat sebuah class menerapkan interface.',
  },
  {
    id: 'q6',
    topic: 'Polymorphism',
    question:
      'Method hitungBiayaKonsultasi() mengembalikan 75000 pada DokterUmum dan 200000 pada DokterSpesialis. Konsep OOP apakah yang ditunjukkan?',
    options: ['Encapsulation', 'Polymorphism', 'Abstraction', 'Constructor Chaining'],
    correctIndex: 1,
    explanation:
      'Polymorphism memungkinkan satu nama method yang sama menghasilkan perilaku atau hasil perhitungan berbeda tergantung class yang menjalankannya.',
  },
  {
    id: 'q7',
    topic: 'Abstraction',
    question:
      'Pada SIM-RME Mini, dua konstruksi PHP manakah yang digunakan untuk menerapkan pilar Abstraction?',
    options: [
      'public $nama dan private $nik',
      'interface LayananMedisInterface dan abstract class TenagaMedis',
      'class DokterUmum dan class DokterSpesialis',
      'require_once dan number_format()',
    ],
    correctIndex: 1,
    explanation:
      'Sesuai Bagian 6.2 & 6.3 PDF: Abstraction diwujudkan melalui interface LayananMedisInterface dan abstract class TenagaMedis.',
  },
  {
    id: 'q8',
    topic: 'Output Simulasi',
    question:
      'Jika NIK pasien adalah "3313011205900001", apakah hasil yang dikembalikan oleh method getNikMasked()?',
    options: [
      '331301******0001',
      '******1205900001',
      '331301120590****',
      '3313011205900001',
    ],
    correctIndex: 0,
    explanation:
      'Kode substr($this->nik, 0, 6) . "******" . substr($this->nik, -4) mengambil 6 digit awal (331301), menyensor tengahnya, lalu menambahkan 4 digit akhir (0001).',
  },
];

export interface UmlClassNode {
  id: string;
  name: string;
  stereotype: 'interface' | 'abstract class' | 'class';
  file: string;
  pillar: string;
  summary: string;
  attributes: Array<{ visibility: 'public' | 'protected' | 'private'; signature: string; note: string }>;
  methods: Array<{ visibility: 'public' | 'protected' | 'private'; signature: string; note: string }>;
}

export const UML_NODES: Record<string, UmlClassNode> = {
  LayananMedisInterface: {
    id: 'LayananMedisInterface',
    name: 'LayananMedisInterface',
    stereotype: 'interface',
    file: 'interfaces/LayananMedisInterface.php',
    pillar: 'Abstraction (Interface)',
    summary:
      'Kontrak perilaku layanan medis. Semua tenaga medis yang mengimplementasikannya wajib menyediakan prosesPemeriksaan().',
    attributes: [],
    methods: [
      {
        visibility: 'public',
        signature: 'prosesPemeriksaan(Pasien $pasien, string $keluhan): string',
        note: 'Method kontrak tanpa isi kode.',
      },
    ],
  },
  TenagaMedis: {
    id: 'TenagaMedis',
    name: 'TenagaMedis',
    stereotype: 'abstract class',
    file: 'abstracts/TenagaMedis.php',
    pillar: 'Abstraction & Protected Modifier',
    summary:
      'Class induk yang tidak bisa langsung diinstansiasi menjadi objek. Menyediakan atribut umum ($nama, $nip) dan mewajibkan subclass menghitung biaya konsultasi.',
    attributes: [
      { visibility: 'public', signature: 'string $nama', note: 'Nama lengkap tenaga medis.' },
      { visibility: 'protected', signature: 'string $nip', note: 'NIP terlindungi, hanya untuk class ini & turunan.' },
    ],
    methods: [
      { visibility: 'public', signature: '__construct(string $nama, string $nip)', note: 'Inisialisasi nama dan NIP.' },
      { visibility: 'public', signature: 'getIdentitas(): string', note: 'Mengembalikan "Nama (NIP: ...)".' },
      { visibility: 'public', signature: 'abstract hitungBiayaKonsultasi(): int', note: 'Wajib di-override oleh subclass.' },
    ],
  },
  DokterUmum: {
    id: 'DokterUmum',
    name: 'DokterUmum',
    stereotype: 'class',
    file: 'models/DokterUmum.php',
    pillar: 'Inheritance & Polymorphism',
    summary:
      'Mewarisi seluruh atribut dan method TenagaMedis dengan tarif pemeriksaan umum Rp 75.000.',
    attributes: [],
    methods: [
      { visibility: 'public', signature: 'prosesPemeriksaan(Pasien $pasien, string $keluhan): string', note: 'Mengisi diagnosis pemeriksaan umum.' },
      { visibility: 'public', signature: 'hitungBiayaKonsultasi(): int', note: 'Mengembalikan 75000.' },
    ],
  },
  DokterSpesialis: {
    id: 'DokterSpesialis',
    name: 'DokterSpesialis',
    stereotype: 'class',
    file: 'models/DokterSpesialis.php',
    pillar: 'Inheritance & Polymorphism',
    summary:
      'Mewarisi TenagaMedis dengan atribut tambahan private $spesialisasi dan tarif konsultasi Rp 200.000.',
    attributes: [
      { visibility: 'private', signature: 'string $spesialisasi', note: 'Kode spesialisasi, misal "JP" (Jantung & Pembuluh Darah).' },
    ],
    methods: [
      { visibility: 'public', signature: '__construct($nama, $nip, $spesialisasi)', note: 'Memanggil parent::__construct() lalu menyimpan spesialisasi.' },
      { visibility: 'public', signature: 'prosesPemeriksaan(Pasien $pasien, string $keluhan): string', note: 'Mengisi diagnosis konsultasi spesialis.' },
      { visibility: 'public', signature: 'hitungBiayaKonsultasi(): int', note: 'Mengembalikan 200000.' },
    ],
  },
  Pasien: {
    id: 'Pasien',
    name: 'Pasien',
    stereotype: 'class',
    file: 'models/Pasien.php',
    pillar: 'Class, Object & Encapsulation',
    summary:
      'Entitas utama pasien yang memisahkan data antrean publik ($noRM, $nama) dari data sensitif ($nik, $diagnosis).',
    attributes: [
      { visibility: 'public', signature: 'string $noRM', note: 'Nomor Rekam Medis untuk antrean.' },
      { visibility: 'public', signature: 'string $nama', note: 'Nama pasien untuk antrean.' },
      { visibility: 'private', signature: 'string $nik', note: 'Disembunyikan dan disensor via getNikMasked().' },
      { visibility: 'private', signature: 'string $diagnosis = "Belum diperiksa"', note: 'Hanya bisa diubah lewat setDiagnosis().' },
    ],
    methods: [
      { visibility: 'public', signature: '__construct($noRM, $nama, $nik)', note: 'Inisialisasi objek pasien baru.' },
      { visibility: 'public', signature: 'getNikMasked(): string', note: 'Menampilkan 6 digit awal + ****** + 4 digit akhir.' },
      { visibility: 'public', signature: 'setDiagnosis($diagnosisBaru, TenagaMedis $pemeriksa): void', note: 'Validasi diagnosis tidak boleh kosong & wajib ada pemeriksa.' },
      { visibility: 'public', signature: 'getDiagnosis(): string', note: 'Membaca diagnosis terakhir secara aman.' },
    ],
  },
  RekamMedis: {
    id: 'RekamMedis',
    name: 'RekamMedis',
    stereotype: 'class',
    file: 'models/RekamMedis.php',
    pillar: 'Encapsulation (Validasi Peran)',
    summary:
      'Contoh tambahan dari Bagian 4.1 PDF yang memvalidasi peran pengguna ("Dokter") sebelum kode diagnosa ICD dapat diperbarui.',
    attributes: [
      { visibility: 'private', signature: 'string $diagnosa', note: 'Kode ICD rahasia, terproteksi dari luar.' },
    ],
    methods: [
      { visibility: 'public', signature: 'setDiagnosa(string $kodeICD, string $peranPengguna): void', note: 'Menolak perubahan jika peran bukan "Dokter".' },
      { visibility: 'public', signature: 'getDiagnosa(): string', note: 'Mengembalikan diagnosa tersimpan.' },
    ],
  },
};
