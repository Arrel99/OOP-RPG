/* ==========================================================================
   MODUL AJAR OOP DATA — SMK Negeri 2 Surakarta (Kelas X PPLG / Fase E)
   100% Selaras dengan Modul Ajar Kurikulum Merdeka oleh Varrel Ferryanto
   ========================================================================== */

window.OOP_DATA = {
  meta: {
    judul: 'Pengenalan dan Penerapan Konsep Pemrograman Berorientasi Objek',
    mapel: 'Dasar-Dasar Pengembangan Perangkat Lunak dan Gim (PPLG)',
    sekolah: 'SMK Negeri 2 Surakarta',
    kelas: 'X (Sepuluh) / Fase E / Semester Genap',
    tahun: '2026 / 2027',
    alokasi: '4 JP (1 Pertemuan × 4 JP @ 45 menit = 180 menit)',
    model: 'Project-Based Learning (PjBL) — Proyek Mini RPG',
    penyusun: 'Varrel Ferryanto (NIM K3524069)',
    pembimbing: 'Dr. Aris Budianto, S.T., M.Eng. (NIP. 198012172005011001)',
    tanggal: 'Surakarta, 3 Desember 2026',
    packageName: 'com.smkn2surakarta.pplg.rpg'
  },

  modules: [
    { id: 'beranda', code: '01', file: 'Beranda_Pemantik.md', title: 'Beranda & Pemantik', phase: 'Pendahuluan • 20m', accent: 'teal' },
    { id: 'konsep', code: '02', file: 'KonsepDasarOOP.java', title: 'Konsep Dasar OOP', phase: 'Fase 1A • 15m', accent: 'teal' },
    { id: 'pilar', code: '03', file: 'EmpatPilar_Akses.java', title: '4 Pilar & Hak Akses', phase: 'Fase 1B • 15m', accent: 'violet' },
    { id: 'simulator', code: '04', file: 'ArenaSimulatorRPG.java', title: 'Arena Simulator RPG', phase: 'Live Coding & Lab', accent: 'gold' },
    { id: 'lkpd', code: '05', file: 'LKPD_ProyekMini.md', title: 'LKPD Proyek Mini', phase: 'Fase 2–5 • 95m', accent: 'cobalt' },
    { id: 'evaluasi', code: '06', file: 'Evaluasi_Refleksi.java', title: 'Evaluasi & Refleksi', phase: 'Fase 6 & Penutup', accent: 'emerald' },
    { id: 'diferensiasi', code: '07', file: 'Pengayaan_Remedial.java', title: 'Pengayaan & Remedial', phase: 'Tindak Lanjut KKTP', accent: 'gold' },
    { id: 'glosarium', code: '08', file: 'Glosarium_Pustaka.md', title: 'Glosarium & Pustaka', phase: 'Referensi OOP', accent: 'teal' }
  ],

  timerPhases: [
    { id: 'pendahuluan', label: 'Pendahuluan', mins: 20, desc: 'Salam, Diagnostik & Pemantik' },
    { id: 'fase1', label: 'Fase 1 PjBL', mins: 30, desc: 'Konsep OOP & Live Coding' },
    { id: 'fase23', label: 'Fase 2 & 3', mins: 15, desc: 'Perencanaan & Jadwal Tim' },
    { id: 'fase4', label: 'Fase 4 PjBL', mins: 55, desc: 'Praktikum Proyek RPG di Lab' },
    { id: 'fase5', label: 'Fase 5 PjBL', mins: 25, desc: 'Uji Hasil & Demo Singkat' },
    { id: 'fase6', label: 'Fase 6 PjBL', mins: 15, desc: 'Evaluasi Sumatif Individu' },
    { id: 'penutup', label: 'Penutup', mins: 20, desc: 'Refleksi & Tindak Lanjut' }
  ],

  pjblSyntaxes: [
    {
      num: 'Sintak 1',
      time: '30m',
      title: 'Pertanyaan Mendasar',
      en: 'Start with the Essential Question',
      desc: 'Analogi denah rumah, peta 4 pilar OOP, tabel hak akses, dan live coding Karakter + Mage.',
      target: 'konsep'
    },
    {
      num: 'Sintak 2',
      time: '15m',
      title: 'Rancangan Proyek',
      en: 'Design a Plan for the Project',
      desc: 'Kelompok 3–4 siswa mengisi Tabel Perancangan Kelas (Karakter, Warrior, Mage, Kreasi).',
      target: 'lkpd'
    },
    {
      num: 'Sintak 3',
      time: 'Incl.',
      title: 'Pembagian Jadwal',
      en: 'Create a Schedule',
      desc: 'Membagi peran penulisan file Java antar anggota & menyepakati target waktu 55 menit.',
      target: 'lkpd'
    },
    {
      num: 'Sintak 4',
      time: '55m',
      title: 'Pelaksanaan Lab',
      en: 'Monitor Students & Progress',
      desc: 'Membangun Langkah 1–6 di IDE: enkapsulasi setHp(), pewarisan, @Override, & MainGame.',
      target: 'simulator'
    },
    {
      num: 'Sintak 5',
      time: '25m',
      title: 'Uji Hasil & Demo',
      en: 'Assess the Outcome',
      desc: 'Demo 3–5 menit di proyektor menunjukkan struktur kelas, proteksi private, & polimorfisme.',
      target: 'lkpd'
    },
    {
      num: 'Sintak 6',
      time: '15m',
      title: 'Evaluasi Pengalaman',
      en: 'Evaluate the Experience',
      desc: 'Asesmen sumatif 5 studi kasus OOP, pembahasan kesalahan umum, refleksi, & tindak lanjut.',
      target: 'evaluasi'
    }
  ],

  pemantik: [
    {
      num: 'Pemantik #1',
      tag: 'Class & Object',
      question: '"Di sebuah gim RPG yang punya puluhan jenis karakter dan monster dengan data serupa (nama, HP, damage), kira-kira apa repotnya jika kita membuat variabel satu per satu secara terpisah?"',
      insight: 'Tanpa OOP, kita harus membuat ratusan variabel terpisah (nama1, hp1, dmg1, nama2, hp2...) yang rentan tertukar dan sulit dirawat. Dengan Class sebagai cetak biru, cukup buat 1 class Karakter lalu cetak banyak Object secara rapi.'
    },
    {
      num: 'Pemantik #2',
      tag: 'Enkapsulasi',
      question: '"Mengapa dalam gim atau aplikasi kasir, nilai HP pemain maupun saldo akun tidak boleh diubah langsung begitu saja dari bagian kode luar?"',
      insight: 'Jika atribut bersifat public, kode luar (atau bug) bisa mengisi hp = -999 atau saldoKoin = -500. Dengan modifier private dan setter bervalidasi (Enkapsulasi), aturan bisnis terjaga otomatis.'
    },
    {
      num: 'Pemantik #3',
      tag: 'Pewarisan & Polimorfisme',
      question: '"Bagaimana caranya karakter Warrior dan Mage sama-sama memiliki perintah serang(), tetapi efek dan cara menyerangnya berbeda-beda?"',
      insight: 'Melalui Pewarisan (extends Karakter) dan Polimorfisme Method Overriding (@Override), Warrior menebas dengan Pedang Baja (+5 dmg) sedangkan Mage melempar Bola Api (+15 dmg, -10 mana) menggunakan nama perintah serang() yang sama!'
    }
  ],

  /* Lampiran B.1: 5 Soal Asesmen Diagnostik Awal */
  diagnosticQuiz: [
    {
      id: 'd1',
      q: '1. Apa perbedaan tipe data `int` dan `String` dalam bahasa pemrograman Java?',
      options: [
        '`int` menyimpan teks/kalimat, sedangkan `String` menyimpan bilangan bulat',
        '`int` menyimpan bilangan bulat (contoh: `int hp = 100;`), sedangkan `String` menyimpan teks (contoh: `String nama = "Arjuna";`)',
        '`int` hanya untuk angka desimal, sedangkan `String` untuk nilai true/false',
        'Keduanya identik dan bisa saling menggantikan tanpa konversi'
      ],
      answer: 1,
      keyText: 'int menyimpan bilangan bulat (misal int hp = 100;); String menyimpan teks (misal String nama = "Arjuna";).'
    },
    {
      id: 'd2',
      q: '2. Manakah penulisan struktur percabangan `if-else` Java yang tepat untuk memeriksa apakah nilai `skor` lebih kecil dari 0 lalu menetapkannya ke 0?',
      options: [
        'if (skor < 0) { skor = 0; } else { skor = skor; }',
        'if skor < 0 then skor = 0;',
        'for (skor < 0) { skor = 0; }',
        'switch (skor < 0) { case 0: break; }'
      ],
      answer: 0,
      keyText: 'if (skor < 0) { skor = 0; } else { ... };'
    },
    {
      id: 'd3',
      q: '3. Jika perulangan `for (int i = 1; i <= 3; i++)` dijalankan, berapa kali isi blok perulangan tersebut dieksekusi?',
      options: ['2 kali', '3 kali', '4 kali', 'Tak terbatas (infinite loop)'],
      answer: 1,
      keyText: '3 kali (untuk i = 1, i = 2, dan i = 3 — persis seperti simulasi 3 ronde RPG di MainGame.java!).'
    },
    {
      id: 'd4',
      q: '4. Apa fungsi parameter dan nilai kembalian (`return`) pada sebuah fungsi/method?',
      options: [
        'Parameter menutup program, sedangkan `return` mencetak ke layar',
        'Parameter menerima data masukan ke dalam fungsi, sedangkan `return` mengembalikan hasil pengolahan fungsi ke pemanggilnya',
        'Parameter hanya dipakai di perulangan, sedangkan `return` untuk membuat variabel baru',
        'Keduanya hanya digunakan untuk memberi komentar pada kode'
      ],
      answer: 1,
      keyText: 'Parameter menerima data masukan ke dalam fungsi, sedangkan return mengembalikan hasil pengolahan fungsi ke pemanggilnya.'
    },
    {
      id: 'd5',
      q: '5. Jika kita ingin menyimpan 10 nama karakter gim sekaligus tanpa membuat 10 variabel terpisah, struktur data dasar apa yang dapat digunakan?',
      options: [
        'Variabel boolean tunggal',
        'Percabangan if-else bertingkat',
        'Array (misal: `String[] namaKarakter = new String[10];`)',
        'Tipe data char tunggal'
      ],
      answer: 2,
      keyText: 'Array (misal String[] namaKarakter = new String[10];).'
    }
  ],

  /* 6 Konsep Dasar OOP + Line Mapping pada Karakter.java */
  oopConcepts: [
    {
      id: 'package',
      name: 'Package',
      tag: 'Baris 1',
      lines: [1],
      desc: 'Wadah logis (folder) untuk mengelompokkan file-file class yang saling terkait agar rapi dan mencegah benturan nama class, misalnya package com.smkn2surakarta.pplg.rpg;.'
    },
    {
      id: 'class',
      name: 'Class',
      tag: 'Baris 4–36',
      lines: [4, 36],
      desc: 'Cetak biru (blueprint) yang mendefinisikan struktur data dan aksi. Class belum menempati memori sebagai data nyata sebelum dibuat objeknya.'
    },
    {
      id: 'attribute',
      name: 'Attribute (Field)',
      tag: 'Baris 5–7',
      lines: [5, 6, 7],
      desc: 'Variabel di dalam class yang menyimpan ciri atau keadaan objek (contoh: private String nama, private int hp, private int attackPower).'
    },
    {
      id: 'constructor',
      name: 'Constructor',
      tag: 'Baris 9–13',
      lines: [9, 10, 11, 12, 13],
      desc: 'Method khusus bernama persis sama dengan nama class (tanpa tipe kembalian/void) yang otomatis berjalan saat objek dibuat menggunakan kata kunci new untuk mengisi nilai awal.'
    },
    {
      id: 'method',
      name: 'Method',
      tag: 'Baris 19–35',
      lines: [19, 20, 21, 22, 23, 24, 25, 27, 28, 29, 30, 31, 33, 34, 35],
      desc: 'Fungsi di dalam class yang menggambarkan aksi atau perilaku objek (contoh: setHp(), serang(), dan tampilkanStatus()).'
    },
    {
      id: 'object',
      name: 'Object (Instance)',
      tag: 'new Warrior(...)',
      lines: [9, 12],
      desc: 'Wujud nyata (instance) yang dibentuk dari sebuah class menggunakan kata kunci new (misal: new Warrior("Arjuna", 100, 15, 10)). Satu class dapat melahirkan banyak objek dengan nilai atribut berbeda.'
    }
  ],

  /* Access Modifiers Table Data (Page 17) */
  accessModifiers: {
    public: {
      name: 'public',
      summary: 'Terbuka untuk seluruh class di proyek Java. Cocok untuk constructor, getter/setter, dan method aksi utama seperti serang() atau tampilkanStatus().',
      example: 'public void serang(Karakter target)',
      zones: [true, true, true, true]
    },
    protected: {
      name: 'protected',
      summary: 'Dapat diakses di class yang sama, package yang sama, serta subclass meskipun berbeda package. Berguna untuk helper pewarisan terkontrol.',
      example: 'protected int hitungBonusDamage()',
      zones: [true, true, true, false]
    },
    default: {
      name: '(default / package-private)',
      summary: 'Tanpa kata kunci modifier di depan deklarasi. Hanya dapat diakses oleh class yang berada di dalam package yang sama.',
      example: 'int skorInternal; // tanpa keyword',
      zones: [true, true, false, false]
    },
    private: {
      name: 'private',
      summary: 'Paling ketat! Hanya dapat diakses di dalam class itu sendiri. WAJIB dipakai pada atribut penting seperti nama, hp, attackPower, armor, dan mana untuk menegakkan Enkapsulasi.',
      example: 'private int hp; // dilindungi getter/setter',
      zones: [true, false, false, false]
    }
  },

  /* 4 File Kode Referensi Lengkap Proyek Mini OOP (Lampiran D.4 — Pages 18–20) */
  javaFiles: {
    'Karakter.java': `package com.smkn2surakarta.pplg.rpg;

// File 1: Karakter.java (Kelas Induk / Superclass)
public class Karakter {
    private String nama;
    private int hp;
    private int attackPower;

    public Karakter(String nama, int hp, int attackPower) {
        this.nama = nama;
        this.attackPower = attackPower;
        setHp(hp); // Validasi aktif sejak instansiasi
    }

    public String getNama() { return nama; }
    public int getHp() { return hp; }
    public int getAttackPower() { return attackPower; }

    public void setHp(int hp) {
        if (hp < 0) {
            this.hp = 0; // Enkapsulasi: HP tidak boleh negatif
        } else {
            this.hp = hp;
        }
    }

    public void serang(Karakter target) {
        System.out.println(nama + " menyerang " + target.getNama()
                + " (-" + attackPower + " HP)");
        target.setHp(target.getHp() - this.attackPower);
    }

    public void tampilkanStatus() {
        System.out.println("[" + nama + "] HP: " + hp);
    }
}`,

    'Warrior.java': `package com.smkn2surakarta.pplg.rpg;

// File 2: Warrior.java (Kelas Turunan / Subclass)
public class Warrior extends Karakter {
    private int armor;

    public Warrior(String nama, int hp, int attackPower, int armor) {
        super(nama, hp, attackPower);
        this.armor = armor;
    }

    public int getArmor() { return armor; }

    @Override
    public void serang(Karakter target) {
        int damage = getAttackPower() + 5;
        System.out.println(getNama() + " menebas " + target.getNama()
                + " dengan Pedang Baja (-" + damage + " HP)");
        target.setHp(target.getHp() - damage);
    }
}`,

    'Mage.java': `package com.smkn2surakarta.pplg.rpg;

// File 3: Mage.java (Kelas Turunan / Subclass)
public class Mage extends Karakter {
    private int mana;

    public Mage(String nama, int hp, int attackPower, int mana) {
        super(nama, hp, attackPower);
        this.mana = mana;
    }

    public int getMana() { return mana; }

    @Override
    public void serang(Karakter target) {
        if (mana >= 10) {
            mana -= 10;
            int damage = getAttackPower() + 15;
            System.out.println(getNama() + " melempar Bola Api ke "
                    + target.getNama() + " (-" + damage + " HP) | Sisa Mana: " + mana);
            target.setHp(target.getHp() - damage);
        } else {
            System.out.println(getNama() + " kehabisan mana! Memakai serangan dasar.");
            super.serang(target);
        }
    }
}`,

    'MainGame.java': `package com.smkn2surakarta.pplg.rpg;

// File 4: MainGame.java (Kelas Utama & Pengujian Polimorfisme)
public class MainGame {
    public static void main(String[] args) {
        Karakter p1 = new Warrior("Arjuna", 100, 15, 10);
        Karakter p2 = new Mage("Srikandi", 80, 12, 20);

        System.out.println("=== STATUS AWAL ===");
        p1.tampilkanStatus();
        p2.tampilkanStatus();

        for (int ronde = 1; ronde <= 3; ronde++) {
            System.out.println("\\n--- Ronde " + ronde + " ---");
            p1.serang(p2);
            p2.serang(p1);
            p1.tampilkanStatus();
            p2.tampilkanStatus();
        }

        // Uji Enkapsulasi: percobaan memasukkan HP negatif
        // p1.hp = -999; // DITOLAK IDE! Error: hp has private access in Karakter
        System.out.println("\\n=== UJI VALIDASI ENKAPSULASI ===");
        p2.setHp(-50);
        p2.tampilkanStatus(); // Output pasti 0, bukan -50
    }
}`
  },

  /* Langkah 1-6 LKPD Proyek Mini (Pages 11-13) */
  lkpdSteps: [
    {
      id: 'L1',
      title: 'Langkah 1: Persiapan Proyek & Package',
      time: '5 Menit',
      items: [
        'Buka IDE di komputer lab (IntelliJ IDEA / NetBeans / Eclipse / VS Code) → File → New Project (Java).',
        'Beri nama proyek RPG_OOP_KelompokX (misal: RPG_OOP_Kelompok2).',
        'Klik kanan folder src → buat Package baru bernama com.smkn2surakarta.pplg.rpg.',
        'Buat 4 file Java di dalamnya: Karakter.java, Warrior.java, Mage.java, dan MainGame.java.'
      ]
    },
    {
      id: 'L2',
      title: 'Langkah 2: Kelas Induk Karakter.java & Enkapsulasi',
      time: '12 Menit',
      items: [
        'Deklarasikan 3 atribut private: private String nama; private int hp; private int attackPower;.',
        'Buat constructor public Karakter(String nama, int hp, int attackPower) dan panggil setHp(hp); agar validasi aktif sejak awal.',
        'Buat getter public: getNama(), getHp(), dan getAttackPower().',
        'Buat setter bervalidasi public void setHp(int hp) yang mengunci nilai negatif menjadi 0.',
        'Tambahkan method serang(Karakter target) dan tampilkanStatus().'
      ]
    },
    {
      id: 'L3',
      title: 'Langkah 3: Kelas Turunan Warrior.java & Mage.java',
      time: '18 Menit',
      items: [
        'Buat public class Warrior extends Karakter dengan atribut private int armor;, getArmor(), constructor super(...), dan @Override serang() (+5 damage Pedang Baja).',
        'Buat public class Mage extends Karakter dengan atribut private int mana;, getMana(), constructor super(...), dan @Override serang() (jika mana >= 10: kurangi 10 & damage +15 Bola Api; else: panggil super.serang(target)).',
        '(Opsional – Kreativitas): Tambah 1 kelas kreasi tim (misal Archer.java dengan jumlahPanah atau Healer.java dengan interface DapatPulih).'
      ]
    },
    {
      id: 'L4',
      title: 'Langkah 4: Simulasi di MainGame.java',
      time: '10 Menit',
      items: [
        'Buat public static void main(String[] args).',
        'Buat objek bertipe referensi induk: Karakter p1 = new Warrior("Arjuna", 100, 15, 10); dan Karakter p2 = new Mage("Srikandi", 80, 12, 20);.',
        'Panggil p1.tampilkanStatus(); dan p2.tampilkanStatus(); untuk status awal.',
        'Buat perulangan for (int ronde = 1; ronde <= 3; ronde++) yang memanggil p1.serang(p2);, p2.serang(p1);, dan status tiap ronde.'
      ]
    },
    {
      id: 'L5',
      title: 'Langkah 5: Pengujian & Verifikasi Enkapsulasi',
      time: '5 Menit',
      items: [
        'Run MainGame.java dan cek perbedaan aksi serta kerusakan serang() antara p1 dan p2.',
        'Uji Akses Private: tulis sementara p1.hp = -999; → amati IDE menolak dengan tanda merah, lalu hapus/komentari.',
        'Uji Validasi Setter: jalankan p2.setHp(-50); diikuti p2.tampilkanStatus(); → pastikan HP berhenti pada 0.',
        'Uji Mana Habis: pastikan pada Ronde 3 serangan Srikandi kembali ke serangan dasar kelas induk.'
      ]
    },
    {
      id: 'L6',
      title: 'Langkah 6: Dokumentasi & Demo Singkat',
      time: '5 Menit',
      items: [
        'Simpan seluruh file (Ctrl + S) tanpa error kompilasi.',
        'Ambil 3 screenshot: (1) struktur folder package, (2) kode validasi setHp() & @Override, (3) output konsol.',
        'Bagi peran demo (3–5 menit): Anggota 1 (struktur & enkapsulasi), Anggota 2 (pewarisan & polimorfisme), Anggota 3 (jalankan program & uji HP negatif).'
      ]
    }
  ],

  /* Rubrik Penilaian Proyek Mini OOP (Page 6) */
  rubricCriteria: [
    {
      id: 'konsep',
      name: 'Penerapan Konsep OOP',
      weight: 35,
      levels: {
        4: 'Seluruh konsep (package, class, enkapsulasi bervalidasi, pewarisan, @Override) lengkap dan tepat.',
        3: 'Sebagian besar konsep OOP diterapkan benar, hanya kurang validasi minor atau interface.',
        2: 'Class dan pewarisan sudah dibuat, namun enkapsulasi atau polimorfisme belum berjalan tepat.',
        1: 'Baru membuat class dasar tanpa pewarisan maupun enkapsulasi.'
      }
    },
    {
      id: 'fungsional',
      name: 'Fungsionalitas & Penalaran Kritis',
      weight: 25,
      levels: {
        4: 'Program berjalan mulus tanpa error, alur logika rapi, dan mampu menolak data tidak valid (HP negatif).',
        3: 'Program berjalan sesuai skenario utama, masih ada kekurangan kecil pada penanganan input.',
        2: 'Program bisa dijalankan, tetapi masih muncul bug logika pada beberapa skenario aksi.',
        1: 'Program belum dapat dikompilasi atau berhenti karena error saat dijalankan.'
      }
    },
    {
      id: 'kreativitas',
      name: 'Kreativitas & Kerapian Kode',
      weight: 20,
      levels: {
        4: 'Ada pengembangan fitur/kelas tambahan orisinal; penamaan variabel dan indentasi sangat rapi.',
        3: 'Sesuai skenario LKPD dengan sedikit variasi; kode mudah dibaca dan tertata cukup rapi.',
        2: 'Mengikuti contoh secara langsung tanpa variasi; struktur penamaan kode kurang konsisten.',
        1: 'Kode disalin mentah, sulit dibaca, dan tidak terstruktur dalam package.'
      }
    },
    {
      id: 'kolaborasi',
      name: 'Kolaborasi & Komunikasi',
      weight: 20,
      levels: {
        4: 'Semua anggota berkontribusi seimbang dan mampu menjawab pertanyaan teknis dengan jelas.',
        3: 'Kerja tim baik dan demo berjalan runtut, meski sebagian anggota masih kurang aktif.',
        2: 'Pengerjaan didominasi 1–2 siswa; penjelasan konsep saat demo masih ragu-ragu.',
        1: 'Pembagian tugas tidak jelas dan tim kesulitan menjelaskan kode yang dibuat.'
      }
    }
  ],

  /* Lampiran B.3: 5 Soal Evaluasi Sumatif Individu (Skor Maksimal 100) */
  summativeQuestions: [
    {
      id: 's1',
      num: 1,
      weight: 15,
      type: 'choice-plus-reason',
      title: 'Konsep Class vs Object',
      prompt: 'Jelaskan perbedaan mendasar antara Class dan Object menggunakan satu contoh objek pada gim atau aplikasi sehari-hari!',
      options: [
        'Class adalah wujud nyata di memori, sedangkan Object adalah file kode yang belum dijalankan.',
        'Class adalah cetak biru (blueprint/templat) yang mendefinisikan atribut dan method, sedangkan Object adalah wujud nyata (instance) yang diciptakan dari class tersebut (contoh: Class Senjata → objek pedangBaja & busurKayu).',
        'Class hanya menyimpan fungsi saja, sedangkan Object hanya menyimpan variabel angka saja.',
        'Class dan Object adalah istilah berbeda untuk hal yang sama di bahasa Java.'
      ],
      correctIndex: 1,
      officialKey: 'Class adalah cetak biru/templat yang mendefinisikan atribut dan method, sedangkan Object adalah wujud nyata (instance) yang diciptakan dari class tersebut. Contoh: Class Senjata memiliki objek pedangBaja dan busurKayu. (Skor 15)'
    },
    {
      id: 's2',
      num: 2,
      weight: 25,
      type: 'code-fix',
      title: 'Audit & Perbaikan Enkapsulasi (AkunPemain)',
      prompt: 'Perhatikan potongan kode berikut. Mengapa kode ini melanggar prinsip enkapsulasi, dan tuliskan kode perbaikannya agar nilai saldo tidak dapat bernilai negatif!',
      snippet: `public class AkunPemain {\n    public int saldoKoin;\n}\n// Di kelas Main:\nAkunPemain a = new AkunPemain();\na.saldoKoin = -500;`,
      placeholder: 'Tulis penjelasan singkat & perbaikan kode Java (gunakan private, getSaldoKoin, setSaldoKoin, dan validasi if)...',
      requiredTokens: ['private', 'setSaldoKoin', 'getSaldoKoin', 'if'],
      officialKey: 'Melanggar enkapsulasi karena saldoKoin menggunakan access modifier public sehingga bisa diubah langsung menjadi -500. Perbaikan: ubah menjadi private int saldoKoin;, lalu tambahkan getter getSaldoKoin() dan setter setSaldoKoin(int s) dengan validasi if (s >= 0) { this.saldoKoin = s; }. (Skor 25)'
    },
    {
      id: 's3',
      num: 3,
      weight: 20,
      type: 'code-fix',
      title: 'Deklarasi Subclass & Constructor Archer',
      prompt: 'Tuliskan deklarasi header kelas dan constructor kelas turunan Archer yang mewarisi kelas Karakter (atribut induk: nama, hp, attackPower) serta menambahkan atribut private int anakPanah!',
      snippet: '',
      placeholder: 'public class Archer extends Karakter {\n    private int anakPanah;\n    public Archer(String nama, int hp, int attackPower, int anakPanah) {\n        ...\n    }\n}',
      requiredTokens: ['extends Karakter', 'private int anakPanah', 'super(', 'this.anakPanah'],
      officialKey: 'public class Archer extends Karakter { private int anakPanah; public Archer(String nama, int hp, int attackPower, int anakPanah) { super(nama, hp, attackPower); this.anakPanah = anakPanah; } } (Skor 20)'
    },
    {
      id: 's4',
      num: 4,
      weight: 20,
      type: 'choice-plus-reason',
      title: 'Polimorfisme: Overloading vs Overriding',
      prompt: 'Jelaskan perbedaan Method Overloading dan Method Overriding pada konsep polimorfisme!',
      options: [
        'Method Overloading terjadi dalam satu class yang sama dengan nama method sama tetapi daftar parameter (jumlah/tipe) berbeda; Method Overriding terjadi pada subclass yang menulis ulang isi method kelas induk dengan nama & parameter sama memakai @Override.',
        'Method Overloading wajib memakai @Override di kelas anak, sedangkan Method Overriding terjadi di kelas induk saja.',
        'Method Overloading hanya untuk atribut private, sedangkan Method Overriding hanya untuk constructor.',
        'Method Overloading menghapus method lama di induk, sedangkan Method Overriding menggandakan nama class.'
      ],
      correctIndex: 0,
      officialKey: 'Method Overloading terjadi dalam satu class yang sama dengan nama method sama tetapi daftar parameter (jumlah/tipe) berbeda. Method Overriding terjadi pada kelas turunan (subclass) yang menulis ulang isi method milik kelas induk dengan nama dan parameter yang sama menggunakan @Override. (Skor 20)'
    },
    {
      id: 's5',
      num: 5,
      weight: 20,
      type: 'choice-plus-reason',
      title: 'Tracing Output Eksekusi Polimorfisme',
      prompt: 'Perhatikan kode berikut dan tentukan output serta sisa HP Bima yang tepat saat dijalankan!',
      snippet: `Karakter hero = new Mage("Srikandi", 80, 12, 5);\nhero.serang(new Warrior("Bima", 100, 15, 10));\n// Diketahui: Mage.serang() melempar Bola Api jika mana >= 10,\n// selain itu memanggil super.serang(target) dengan damage = attackPower.`,
      options: [
        'Srikandi melempar Bola Api (-27 HP), sisa HP Bima menjadi 73.',
        'Program mengalami error kompilasi karena mana kurang dari 10.',
        'Karena mana awal Srikandi bernilai 5 (< 10), program mengeksekusi super.serang(target): Srikandi kehabisan mana dan memakai serangan dasar (-12 HP), sehingga sisa HP Bima menjadi 88.',
        'Serangan dibatalkan sepenuhnya (0 damage), sehingga sisa HP Bima tetap 100.'
      ],
      correctIndex: 2,
      officialKey: 'Karena mana awal Srikandi bernilai 5 (< 10), maka kondisi if tidak terpenuhi dan program mengeksekusi super.serang(target). Output menampilkan serangan dasar Srikandi kepada Bima dengan pengurangan 12 HP sehingga sisa HP Bima menjadi 88. (Skor 20)'
    }
  ],

  /* Lampiran C.1: Program Pengayaan (3 Tantangan + Contoh Solusi Referensi) */
  enrichmentChallenges: [
    {
      id: 'e1',
      badge: 'Tantangan #1 • Abstract Class',
      title: 'Ubah Karakter menjadi abstract class dengan skillKhusus()',
      desc: 'Ubah kelas induk Karakter menjadi abstract class dengan abstract method public abstract void skillKhusus(Karakter target); lalu wajibkan Warrior dan Mage mengimplementasikannya.',
      code: `public abstract class Karakter {
    // ... atribut & constructor sama ...
    public abstract void skillKhusus(Karakter target);
}

// Di Warrior.java:
@Override
public void skillKhusus(Karakter target) {
    int dmg = getAttackPower() * 2;
    System.out.println(getNama() + " mengaktifkan TEBASAN GARUDA (-" + dmg + " HP)!");
    target.setHp(target.getHp() - dmg);
}`
    },
    {
      id: 'e2',
      badge: 'Tantangan #2 • Interface',
      title: 'Buat Interface DapatPulih & Subclass Healer',
      desc: 'Buat interface DapatPulih dengan method void heal(int jumlah); lalu terapkan pada kelas baru Healer (extends Karakter implements DapatPulih).',
      code: `public interface DapatPulih {
    void heal(int jumlah);
}

public class Healer extends Karakter implements DapatPulih {
    public Healer(String nama, int hp, int attackPower) {
        super(nama, hp, attackPower);
    }

    @Override
    public void heal(int jumlah) {
        setHp(getHp() + jumlah);
        System.out.println(getNama() + " memulihkan +" + jumlah + " HP! Total: " + getHp());
    }
}`
    },
    {
      id: 'e3',
      badge: 'Tantangan #3 • ArrayList & Scanner',
      title: 'Menu Interaktif Konsol Multi-Karakter',
      desc: 'Simpan seluruh objek karakter ke dalam ArrayList<Karakter> dan tambahkan menu interaktif berbasis konsol menggunakan java.util.Scanner agar pengguna bisa memilih penyerang dan target tiap ronde.',
      code: `import java.util.ArrayList;
import java.util.Scanner;

ArrayList<Karakter> daftarHero = new ArrayList<>();
daftarHero.add(new Warrior("Arjuna", 100, 15, 10));
daftarHero.add(new Mage("Srikandi", 80, 12, 20));
daftarHero.add(new Healer("Sadewa", 90, 8));

Scanner input = new Scanner(System.in);
System.out.print("Pilih indeks penyerang (0-2): ");
int atkIdx = input.nextInt();
System.out.print("Pilih indeks target (0-2): ");
int tgtIdx = input.nextInt();
daftarHero.get(atkIdx).serang(daftarHero.get(tgtIdx));`
    }
  ],

  /* Lampiran H: Refleksi Peserta Didik & Guru */
  studentReflections: [
    'Saya dapat membedakan fungsi class dan object lewat contoh serta praktik langsung di lab.',
    'Saya paham alasan atribut penting perlu dilindungi dengan private dan getter/setter.',
    'Saya bisa menerapkan pewarisan (extends) dan menulis ulang method (@Override) pada kelas turunan.',
    'Saya berperan aktif berdiskusi dan membantu memecahkan error bersama anggota kelompok.',
    'Saya cukup percaya diri saat menjelaskan cara kerja kode program kepada teman atau guru.'
  ],

  teacherReflections: [
    'Tiga hal apa yang sudah berjalan baik saat mendampingi siswa mengerjakan proyek mini OOP pada pertemuan hari ini?',
    'Kendala teknis atau konseptual apa yang paling banyak ditemui siswa (misalnya saat membedakan private/protected atau penggunaan super())?',
    'Apakah alokasi waktu 4 JP (180 menit) serta pembagian media visual, penjelasan lisan, dan praktik langsung sudah menjangkau siswa dengan gaya belajar berbeda?',
    'Dua perbaikan konkret apa yang perlu saya terapkan pada pertemuan pembelajaran berikutnya?'
  ],

  /* Lampiran E: Glosarium (14 Istilah Resmi — Pages 20-21) */
  glossary: [
    { term: 'Abstract Class', cat: 'Abstraksi', def: 'Kelas abstrak yang tidak dapat dibuat objeknya secara langsung dan berfungsi sebagai kerangka bagi kelas turunannya.', code: 'public abstract class Karakter' },
    { term: 'Access Modifier', cat: 'Enkapsulasi', def: 'Kata kunci (public, private, protected, default) untuk mengatur batasan akses terhadap class, atribut, dan method.', code: 'private int hp;' },
    { term: 'Attribute (Field)', cat: 'Dasar OOP', def: 'Variabel di dalam class yang menyimpan data atau sifat milik suatu objek.', code: 'private String nama;' },
    { term: 'Class', cat: 'Dasar OOP', def: 'Cetak biru atau kerangka yang mendefinisikan atribut dan method untuk membentuk objek.', code: 'public class Karakter { ... }' },
    { term: 'Constructor', cat: 'Dasar OOP', def: 'Method khusus bernama sama dengan class yang otomatis dijalankan saat objek baru dibuat.', code: 'public Karakter(String nama, ...)' },
    { term: 'Debugging', cat: 'Praktikum', def: 'Kegiatan melacak sumber kesalahan (error/bug) pada kode lalu memperbaikinya.', code: '// Cek garis merah IDE' },
    { term: 'Encapsulation', cat: 'Enkapsulasi', def: 'Pembungkusan data di dalam class disertai pembatasan akses langsung agar keutuhan data terjaga lewat getter dan setter.', code: 'if (hp < 0) this.hp = 0;' },
    { term: 'IDE', cat: 'Praktikum', def: 'Integrated Development Environment; aplikasi terpadu untuk menulis, mengompilasi, dan menguji kode (IntelliJ IDEA, NetBeans, Eclipse, VS Code).', code: 'JDK + IntelliJ / VS Code' },
    { term: 'Inheritance', cat: 'Pewarisan', def: 'Pewarisan atribut dan method dari kelas induk (superclass) kepada kelas turunan (subclass).', code: 'class Warrior extends Karakter' },
    { term: 'Interface', cat: 'Abstraksi', def: 'Kontrak abstrak berisi daftar nama method tanpa isi implementasi yang wajib dilengkapi oleh kelas penerapnya.', code: 'implements DapatPulih' },
    { term: 'Method', cat: 'Dasar OOP', def: 'Fungsi di dalam class yang menggambarkan perilaku atau aksi yang dapat dilakukan objek.', code: 'public void serang(Karakter t)' },
    { term: 'Object', cat: 'Dasar OOP', def: 'Wujud nyata (instance) yang diciptakan dari sebuah class dengan nilai data tertentu.', code: 'new Warrior("Arjuna", 100, 15, 10)' },
    { term: 'Package', cat: 'Dasar OOP', def: 'Folder/pengelompokan logis untuk merapikan file class agar tidak saling bertabrakan namanya.', code: 'package com.smkn2surakarta.pplg.rpg;' },
    { term: 'Polymorphism', cat: 'Polimorfisme', def: 'Kemampuan satu nama method menghasilkan perilaku berbeda sesuai kelas objek yang menjalankannya.', code: '@Override public void serang(...)' }
  ],

  /* Lampiran F: Daftar Pustaka Resmi (Page 21) */
  references: [
    'Deitel, P., & Deitel, H. (2018). Java How to Program, Early Objects (Edisi ke-11). Pearson Education.',
    'Kadir, A. (2020). Logika Pemrograman Menggunakan Java. Jakarta: PT Elex Media Komputindo.',
    'Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi. (2022). Dasar-Dasar Pengembangan Perangkat Lunak dan Gim untuk SMK/MAK Kelas X. Jakarta: Pusat Perbukuan Kemendikbudristek.',
    'Liang, Y. D. (2019). Introduction to Java Programming and Data Structures, Comprehensive Version (Edisi ke-12). Pearson.',
    'Oracle Corporation. The Java Tutorials: Learning the Java Language – Object-Oriented Programming Concepts. Diakses melalui docs.oracle.com.'
  ]
};
