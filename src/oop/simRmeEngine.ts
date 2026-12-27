/**
 * Implementasi nyata OOP (TypeScript) yang mencerminkan seluruh struktur
 * Studi Kasus SIM-RME Mini pada Modul Pembelajaran OOP Rekam Medis Rumah Sakit.
 */

// 1. Abstraction (Interface) — setara interfaces/LayananMedisInterface.php
export interface LayananMedisInterface {
  prosesPemeriksaan(pasien: Pasien, keluhan: string): string;
}

// 2. Class, Object & Encapsulation — setara models/Pasien.php
export class Pasien {
  // Public: Boleh diakses bebas (misal untuk layar antrean)
  public noRM: string;
  public nama: string;

  // Private: Data sensitif, tidak boleh diakses langsung dari luar class
  private nik: string;
  private diagnosis: string = 'Belum diperiksa';

  constructor(noRM: string, nama: string, nik: string) {
    this.noRM = noRM;
    this.nama = nama;
    this.nik = nik;
  }

  // Getter terkontrol (Encapsulation): Sensor NIK saat ditampilkan
  public getNikMasked(): string {
    const clean = this.nik.trim();
    if (clean.length <= 10) {
      return clean.slice(0, 3) + '******' + clean.slice(-2);
    }
    return clean.slice(0, 6) + '******' + clean.slice(-4);
  }

  // Setter terkontrol (Encapsulation): Hanya tenaga medis valid yang boleh mengisi
  public setDiagnosis(diagnosisBaru: string, pemeriksa: TenagaMedis): void {
    if (!diagnosisBaru.trim()) {
      throw new Error('Diagnosis tidak boleh kosong!');
    }
    this.diagnosis = `${diagnosisBaru.trim()} (Oleh: ${pemeriksa.nama})`;
  }

  public getDiagnosis(): string {
    return this.diagnosis;
  }

  public tampilkanIdentitas(): string {
    return `No. RM: ${this.noRM} - Nama: ${this.nama}`;
  }
}

// 3. Abstract Class & Access Modifiers — setara abstracts/TenagaMedis.php
export abstract class TenagaMedis implements LayananMedisInterface {
  public nama: string;
  protected nip: string; // Hanya bisa diakses class ini & turunannya

  constructor(nama: string, nip: string) {
    this.nama = nama;
    this.nip = nip;
  }

  public getIdentitas(): string {
    return `${this.nama} (NIP: ${this.nip})`;
  }

  public getNipMaskedForUI(): string {
    return this.nip.slice(0, 8) + '••••' + this.nip.slice(-4);
  }

  public abstract getJenis(): string;
  public abstract getLabelRingkas(): string;
  public abstract hitungBiayaKonsultasi(): number;
  public abstract prosesPemeriksaan(pasien: Pasien, keluhan: string): string;
}

// 4. Inheritance & Polymorphism — setara models/DokterUmum.php
export class DokterUmum extends TenagaMedis {
  public getJenis(): string {
    return 'DokterUmum';
  }

  public getLabelRingkas(): string {
    return 'Dokter Umum';
  }

  public prosesPemeriksaan(pasien: Pasien, keluhan: string): string {
    pasien.setDiagnosis(`Pemeriksaan Umum untuk keluhan: ${keluhan}`, this);
    return `Pemeriksaan selesai oleh Dokter Umum ${this.nama}.`;
  }

  public hitungBiayaKonsultasi(): number {
    return 75000;
  }
}

// 5. Inheritance & Polymorphism — setara models/DokterSpesialis.php
export class DokterSpesialis extends TenagaMedis {
  private spesialisasi: string;

  constructor(nama: string, nip: string, spesialisasi: string) {
    super(nama, nip);
    this.spesialisasi = spesialisasi;
  }

  public getJenis(): string {
    return 'DokterSpesialis';
  }

  public getSpesialisasi(): string {
    return this.spesialisasi;
  }

  public getLabelRingkas(): string {
    return `Spesialis Sp.${this.spesialisasi}`;
  }

  public prosesPemeriksaan(pasien: Pasien, keluhan: string): string {
    pasien.setDiagnosis(
      `Konsultasi Spesialis ${this.spesialisasi} - ${keluhan}`,
      this,
    );
    return `Pemeriksaan mendalam selesai oleh dr. ${this.nama}, Sp.${this.spesialisasi}.`;
  }

  public hitungBiayaKonsultasi(): number {
    return 200000;
  }
}

// 6. Contoh Ekstensibilitas (Bagian 6.4 poin 3 PDF: menambah peran baru seperti Dokter Gigi)
export class DokterGigi extends TenagaMedis {
  public getJenis(): string {
    return 'DokterGigi';
  }

  public getLabelRingkas(): string {
    return 'Dokter Gigi';
  }

  public prosesPemeriksaan(pasien: Pasien, keluhan: string): string {
    pasien.setDiagnosis(`Tindakan & Konsultasi Gigi: ${keluhan}`, this);
    return `Pemeriksaan gigi selesai oleh ${this.nama}.`;
  }

  public hitungBiayaKonsultasi(): number {
    return 125000;
  }
}

// 7. Encapsulation dengan validasi peran — setara contoh RekamMedis di Bagian 4.1
export class RekamMedis {
  private diagnosa: string = 'Belum ditetapkan';
  private riwayatPerubahan: Array<{
    waktu: string;
    kodeICD: string;
    peran: string;
    status: 'berhasil' | 'ditolak';
    pesan: string;
  }> = [];

  public setDiagnosa(kodeICD: string, peranPengguna: string): { ok: boolean; pesan: string } {
    const waktu = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    if (peranPengguna !== 'Dokter') {
      const pesan = `Akses ditolak: peran "${peranPengguna}" tidak memiliki izin mengubah diagnosa.`;
      this.riwayatPerubahan.unshift({ waktu, kodeICD, peran: peranPengguna, status: 'ditolak', pesan });
      return { ok: false, pesan };
    }

    if (!kodeICD.trim()) {
      const pesan = 'Validasi gagal: kode ICD-10 tidak boleh kosong.';
      this.riwayatPerubahan.unshift({ waktu, kodeICD, peran: peranPengguna, status: 'ditolak', pesan });
      return { ok: false, pesan };
    }

    this.diagnosa = kodeICD.trim().toUpperCase();
    const pesan = `Berhasil disimpan: diagnosa diperbarui ke ${this.diagnosa} oleh peran Dokter.`;
    this.riwayatPerubahan.unshift({ waktu, kodeICD: this.diagnosa, peran: peranPengguna, status: 'berhasil', pesan });
    return { ok: true, pesan };
  }

  public getDiagnosa(): string {
    return this.diagnosa;
  }

  public getRiwayat() {
    return this.riwayatPerubahan;
  }
}

// Helper format Rupiah ala PHP number_format($n, 0, ',', '.')
export function formatRupiah(amount: number): string {
  return 'Rp ' + Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export interface PemeriksaanLog {
  id: string;
  waktu: string;
  noRM: string;
  namaPasien: string;
  nikMasked: string;
  dokterLabel: string;
  dokterKelas: string;
  keluhan: string;
  pesanHasil: string;
  biaya: number;
  diagnosisTersimpan: string;
  konsep: string;
}

export function buatOutputSimulasiDefault(): {
  pasien: Pasien;
  dokterUmum: DokterUmum;
  dokterJantung: DokterSpesialis;
  logs: PemeriksaanLog[];
  teksOutput: string;
} {
  const pasien = new Pasien('RM-2026-001', 'Budi Santoso', '3313011205900001');
  const dokterUmum = new DokterUmum('dr. Andi Pratama', '198501012010011001');
  const dokterJantung = new DokterSpesialis('dr. Siti Rahma', '198005122008012002', 'JP');

  const hasilUmum = dokterUmum.prosesPemeriksaan(pasien, 'Demam dan batuk');
  const diagUmum = pasien.getDiagnosis();
  const biayaUmum = dokterUmum.hitungBiayaKonsultasi();

  const hasilJantung = dokterJantung.prosesPemeriksaan(pasien, 'Nyeri dada sebelah kiri');
  const diagJantung = pasien.getDiagnosis();
  const biayaJantung = dokterJantung.hitungBiayaKonsultasi();

  const teksOutput = [
    '=== SIMULASI REKAM MEDIS ===',
    `Pasien: ${pasien.nama} (${pasien.noRM})`,
    `NIK (Masked): ${pasien.getNikMasked()}`,
    '',
    hasilUmum,
    `Biaya: ${formatRupiah(biayaUmum)}`,
    `Rekam Medis: ${diagUmum}`,
    '',
    hasilJantung,
    `Biaya: ${formatRupiah(biayaJantung)}`,
    `Rekam Medis Terbaru: ${diagJantung}`,
  ].join('\n');

  const logs: PemeriksaanLog[] = [
    {
      id: 'log-default-1',
      waktu: '08:15:00',
      noRM: pasien.noRM,
      namaPasien: pasien.nama,
      nikMasked: pasien.getNikMasked(),
      dokterLabel: dokterUmum.getIdentitas(),
      dokterKelas: 'DokterUmum',
      keluhan: 'Demam dan batuk',
      pesanHasil: hasilUmum,
      biaya: biayaUmum,
      diagnosisTersimpan: diagUmum,
      konsep: 'Inheritance & Polymorphism',
    },
    {
      id: 'log-default-2',
      waktu: '08:42:00',
      noRM: pasien.noRM,
      namaPasien: pasien.nama,
      nikMasked: pasien.getNikMasked(),
      dokterLabel: dokterJantung.getIdentitas(),
      dokterKelas: 'DokterSpesialis',
      keluhan: 'Nyeri dada sebelah kiri',
      pesanHasil: hasilJantung,
      biaya: biayaJantung,
      diagnosisTersimpan: diagJantung,
      konsep: 'Polymorphism (Override)',
    },
  ];

  return { pasien, dokterUmum, dokterJantung, logs, teksOutput };
}

export function susunTeksOutput(pasien: Pasien, logs: PemeriksaanLog[]): string {
  const lines: string[] = [
    '=== SIMULASI REKAM MEDIS ===',
    `Pasien: ${pasien.nama} (${pasien.noRM})`,
    `NIK (Masked): ${pasien.getNikMasked()}`,
  ];

  if (logs.length === 0) {
    lines.push('');
    lines.push('Status: Belum ada pemeriksaan tercatat.');
    lines.push(`Rekam Medis: ${pasien.getDiagnosis()}`);
    return lines.join('\n');
  }

  logs.forEach((item, index) => {
    lines.push('');
    lines.push(item.pesanHasil);
    lines.push(`Biaya: ${formatRupiah(item.biaya)}`);
    const label = index === logs.length - 1 && logs.length > 1 ? 'Rekam Medis Terbaru' : 'Rekam Medis';
    lines.push(`${label}: ${item.diagnosisTersimpan}`);
  });

  return lines.join('\n');
}
