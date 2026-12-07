/* ==========================================================================
   LEGEND OF OOP — GAME CURRICULUM & FANTASY REALM DATASET
   100% Selaras dengan Modul Ajar Kurikulum Merdeka (SMK Negeri 2 Surakarta)
   ========================================================================== */

window.OOP_DATA = {
  meta: {
    gameTitle: 'Legend of OOP: Nusantara Realm',
    sekolah: 'SMK Negeri 2 Surakarta',
    mapel: 'Dasar-Dasar PPLG — Kelas X / Fase E',
    alokasi: '4 JP (180 Menit) • PjBL',
    penyusun: 'Varrel Ferryanto (NIM K3524069)',
    pembimbing: 'Dr. Aris Budianto, S.T., M.Eng.',
    packageName: 'com.smkn2surakarta.pplg.rpg'
  },

  teacherAccounts: [
    { user: 'guru', pass: 'smkn2pplg', name: 'Varrel Ferryanto (Guru PPLG)', roleTitle: 'Grandmaster Pengajar' },
    { user: 'admin', pass: '123456', name: 'Dr. Aris Budianto, S.T., M.Eng.', roleTitle: 'Grandmaster Pembimbing' }
  ],

  heroes: [
    {
      id: 'warrior',
      name: 'Arjuna',
      cls: 'Warrior',
      img: 'assets/arjuna-warrior.svg',
      tagline: 'Pedang Baja (+5 DMG) & Armor',
      hp: 100,
      atk: 15,
      specialLabel: 'Armor: 10',
      javaHint: 'new Warrior("Arjuna", 100, 15, 10)'
    },
    {
      id: 'mage',
      name: 'Srikandi',
      cls: 'Mage',
      img: 'assets/srikandi-mage.svg',
      tagline: 'Bola Api (+15 DMG) & Mana',
      hp: 80,
      atk: 12,
      specialLabel: 'Mana: 20',
      javaHint: 'new Mage("Srikandi", 80, 12, 20)'
    },
    {
      id: 'archer',
      name: 'Bima',
      cls: 'Archer',
      img: 'assets/hero-archer.svg',
      tagline: 'Panah Petir (Kelas Kreasi)',
      hp: 90,
      atk: 14,
      specialLabel: 'Anak Panah: 15',
      javaHint: 'new Archer("Bima", 90, 14, 15)'
    },
    {
      id: 'healer',
      name: 'Sadewa',
      cls: 'Healer',
      img: 'assets/hero-healer.svg',
      tagline: 'Tabib Cahaya (DapatPulih)',
      hp: 95,
      atk: 10,
      specialLabel: 'Heal: +20 HP',
      javaHint: 'implements DapatPulih'
    }
  ],

  relics: [
    { id: 'inheritance', name: 'Mahkota Pewarisan', sub: 'Quest 1 • Dasar & extends', img: 'assets/relic-inheritance.svg' },
    { id: 'encapsulation', name: 'Perisai Enkapsulasi', sub: 'Quest 2 • private & setHp()', img: 'assets/relic-encapsulation.svg' },
    { id: 'polymorphism', name: 'Topeng Polimorfisme', sub: 'Quest 3 • @Override Arena', img: 'assets/relic-polymorphism.svg' },
    { id: 'abstraction', name: 'Gulungan Abstraksi', sub: 'Quest 4 • Boss Malakor', img: 'assets/relic-abstraction.svg' }
  ],

  quests: [
    {
      id: 'q1',
      num: 'QUEST 1',
      title: 'Gerbang Pelatihan',
      sub: 'Pemantik & Diagnostik',
      pinX: '14%',
      pinY: '68%',
      xp: 100,
      relic: 'inheritance',
      icon: '🗡️',
      boss: false
    },
    {
      id: 'q2',
      num: 'QUEST 2',
      title: 'Bengkel Cetak Biru',
      sub: 'Class, Object & Perisai',
      pinX: '32%',
      pinY: '38%',
      xp: 120,
      relic: 'encapsulation',
      icon: '🛡️',
      boss: false
    },
    {
      id: 'q3',
      num: 'QUEST 3',
      title: 'Koloseum RPG',
      sub: 'Duel Arjuna vs Srikandi',
      pinX: '52%',
      pinY: '69%',
      xp: 150,
      relic: 'polymorphism',
      icon: '⚔️',
      boss: false
    },
    {
      id: 'q4',
      num: 'BOSS QUEST',
      title: 'Kastil Raja Bug',
      sub: 'Evaluasi Sumatif B.3',
      pinX: '74%',
      pinY: '35%',
      xp: 200,
      relic: 'abstraction',
      icon: '👹',
      boss: true
    },
    {
      id: 'q5',
      num: 'QUEST 5',
      title: 'Menara Grimoire',
      sub: 'LKPD, Remedial & Glosarium',
      pinX: '87%',
      pinY: '74%',
      xp: 100,
      relic: null,
      icon: '📜',
      boss: false
    }
  ],

  timerPhases: [
    { label: 'Pendahuluan', mins: 20, desc: 'Login, Diagnostik & Pemantik' },
    { label: 'Fase 1 PjBL', mins: 30, desc: 'Bengkel Konsep & Demo Arena' },
    { label: 'Fase 2 & 3', mins: 15, desc: 'Rancangan Kelas & Jadwal Tim' },
    { label: 'Fase 4 PjBL', mins: 55, desc: 'Praktikum Proyek RPG di IDE' },
    { label: 'Fase 5 PjBL', mins: 25, desc: 'Demo Singkat Kelompok' },
    { label: 'Fase 6 PjBL', mins: 15, desc: 'Boss Battle Sumatif B.3' },
    { label: 'Penutup', mins: 20, desc: 'Refleksi & Pengayaan/Remedial' }
  ],

  pemantik: [
    {
      tag: 'Rahasia Class',
      q: 'Jika gim RPG punya 50 monster, kenapa repot membuat variabel satu per satu (hp1, hp2... hp50)?',
      ans: 'Dengan Class sebagai cetak biru, cukup buat 1 cetakan Karakter lalu cetak banyak Object secara rapi!'
    },
    {
      tag: 'Rahasia Enkapsulasi',
      q: 'Mengapa HP pemain atau saldo koin tidak boleh bebas diubah langsung dari kode luar?',
      ans: 'Agar hacker atau bug tidak bisa mengubahnya menjadi -999! Gunakan private + setter bervalidasi.'
    },
    {
      tag: 'Rahasia Polimorfisme',
      q: 'Bagaimana Warrior dan Mage sama-sama punya perintah serang(), tapi jurusnya berbeda?',
      ans: 'Dengan Pewarisan (extends) dan @Override, satu mantra serang() menghasilkan Pedang Baja atau Bola Api!'
    }
  ],

  /* Quest 1: 5 Soal Diagnostik Cepat (Lampiran B.1) */
  diagnosticCards: [
    {
      q: 'Apa perbedaan tipe data `int` dan `String` di Java?',
      opts: [
        '`int` untuk bilangan bulat (misal `hp = 100`), `String` untuk teks (misal `"Arjuna"`)',
        '`int` untuk teks kalimat, `String` untuk bilangan bulat',
        '`int` untuk nilai true/false, `String` untuk desimal',
        'Keduanya identik di Java'
      ],
      ans: 0,
      key: 'int menyimpan bilangan bulat (int hp = 100;), String menyimpan teks (String nama = "Arjuna";).'
    },
    {
      q: 'Mantra `if-else` mana yang benar agar `skor` negatif dikunci ke 0?',
      opts: [
        'if skor < 0 then skor = 0;',
        'if (skor < 0) { skor = 0; } else { ... }',
        'for (skor < 0) { skor = 0; }',
        'while skor < 0 -> 0'
      ],
      ans: 1,
      key: 'if (skor < 0) { skor = 0; } else { ... };'
    },
    {
      q: 'Berapa kali blok `for (int i = 1; i <= 3; i++)` dijalankan?',
      opts: ['1 kali', '2 kali', '3 kali (Ronde 1, 2, 3!)', '4 kali'],
      ans: 2,
      key: '3 kali (i = 1, 2, 3 — sama seperti simulasi 3 ronde di MainGame.java).'
    },
    {
      q: 'Apa peran Parameter & `return` pada sebuah method?',
      opts: [
        'Parameter menerima masukan data; `return` mengembalikan hasil olahan ke pemanggil',
        'Parameter menghapus variabel; `return` menghentikan komputer',
        'Parameter hanya untuk komentar; `return` hanya untuk mencetak teks',
        'Keduanya hanya dipakai pada variabel global'
      ],
      ans: 0,
      key: 'Parameter menerima masukan data ke dalam fungsi; return mengembalikan hasil pengolahan ke pemanggilnya.'
    },
    {
      q: 'Untuk menyimpan 10 nama hero sekaligus tanpa 10 variabel terpisah, gunakan...',
      opts: [
        'Tipe data char tunggal',
        'Variabel boolean',
        'Array (misal `String[] namaKarakter = new String[10];`)',
        'Percabangan if bertingkat'
      ],
      ans: 2,
      key: 'Array (misal String[] namaKarakter = new String[10];).'
    }
  ],

  /* Quest 2: Access Modifier Shield Game */
  accessModifiers: {
    private: {
      name: 'private',
      badge: 'PERISAI TERKUAT (ENKAPSULASI)',
      desc: 'Hanya bisa disentuh di dalam Class Karakter sendiri! Goblin Hacker dari luar langsung MENTAL.',
      zones: [true, false, false, false]
    },
    default: {
      name: '(default)',
      badge: 'PERISAI PACKAGE',
      desc: 'Bisa diakses sesama class dalam 1 package (com.smkn2surakarta.pplg.rpg), tapi tertutup bagi package lain.',
      zones: [true, true, false, false]
    },
    protected: {
      name: 'protected',
      badge: 'PERISAI PEWARISAN',
      desc: 'Terbuka untuk class sendiri, package sama, dan seluruh Subclass (pewaris) walau beda package.',
      zones: [true, true, true, false]
    },
    public: {
      name: 'public',
      badge: 'GERBANG TERBUKA',
      desc: 'Dapat diakses semua class di mana pun. Ideal untuk method aksi seperti serang() & getter/setter.',
      zones: [true, true, true, true]
    }
  },

  /* Quest 4: Boss Malakor — 5 Fase Evaluasi Sumatif Individu (Lampiran B.3, Total Bobot 100) */
  bossPhases: [
    {
      id: 'b1',
      weight: 15,
      title: 'Fase 1/5 — Cetak Biru vs Wujud Nyata (Bobot 15)',
      attackName: 'Jurus Blueprint Strike',
      prompt: 'Malakor mengejek: "Class dan Object itu sama saja!" Pilih mantra yang tepat untuk mematahkan argumennya:',
      snippet: '',
      opts: [
        'Class adalah cetak biru/templat (atribut & method), sedangkan Object adalah wujud nyata (instance) hasil `new` — misal Class Senjata → objek `pedangBaja` & `busurKayu`.',
        'Class adalah data nyata di memori RAM, sedangkan Object hanya nama folder package.',
        'Class hanya berisi angka `int`, sedangkan Object hanya berisi teks `String`.',
        'Class tidak bisa punya method, sedangkan Object tidak bisa punya atribut.'
      ],
      ans: 0,
      key: 'Class = cetak biru/templat atribut & method; Object = wujud nyata (instance) dari class. Contoh: Class Senjata → pedangBaja & busurKayu. (Skor 15)'
    },
    {
      id: 'b2',
      weight: 25,
      title: 'Fase 2/5 — Tambal Celah Enkapsulasi AkunPemain (Bobot 25)',
      attackName: 'Perisai Enkapsulasi Maksimal',
      prompt: 'Malakor meretas `a.saldoKoin = -500;` pada kode berikut! Perbaikan mana yang BENAR sesuai prinsip enkapsulasi?',
      snippet: `public class AkunPemain {\n    public int saldoKoin; // CELAH TERBUKA!\n}\nAkunPemain a = new AkunPemain();\na.saldoKoin = -500;`,
      opts: [
        'Biarkan `public int saldoKoin;` lalu beri komentar agar jangan diisi negatif.',
        'Ubah menjadi `private int saldoKoin;`, tambahkan `getSaldoKoin()` serta `setSaldoKoin(int s)` dengan validasi `if (s >= 0) { this.saldoKoin = s; }`.',
        'Hapus variabel `saldoKoin` dari class `AkunPemain`.',
        'Ganti tipe data `int` menjadi `String` agar tidak bisa negatif.'
      ],
      ans: 1,
      key: 'Melanggar enkapsulasi karena saldoKoin bersifat public. Perbaikan: ubah jadi private int saldoKoin;, tambah getter getSaldoKoin() dan setter setSaldoKoin(int s) dengan if (s >= 0) { this.saldoKoin = s; }. (Skor 25)'
    },
    {
      id: 'b3',
      weight: 20,
      title: 'Fase 3/5 — Panggil Sekutu Archer extends Karakter (Bobot 20)',
      attackName: 'Hujan Panah Pewarisan',
      prompt: 'Pilih deklarasi class & constructor `Archer` (mewarisi `Karakter` + menambah `private int anakPanah`) yang valid!',
      snippet: '// Atribut induk Karakter: nama, hp, attackPower',
      opts: [
        'public class Archer implements Karakter { public int anakPanah; }',
        'public class Archer extends Karakter { private int anakPanah; public Archer(String nama, int hp, int attackPower, int anakPanah) { super(nama, hp, attackPower); this.anakPanah = anakPanah; } }',
        'public class Archer extends Karakter { private int anakPanah; public void Archer() { anakPanah = 10; } }',
        'class Archer { super(nama, hp); private int anakPanah; }'
      ],
      ans: 1,
      key: 'public class Archer extends Karakter { private int anakPanah; public Archer(String nama, int hp, int attackPower, int anakPanah) { super(nama, hp, attackPower); this.anakPanah = anakPanah; } } (Skor 20)'
    },
    {
      id: 'b4',
      weight: 20,
      title: 'Fase 4/5 — Ilusi Kembar Polimorfisme (Bobot 20)',
      attackName: 'Tebasan @Override Sejati',
      prompt: 'Malakor meluncurkan ilusi Overloading vs Overriding! Mana penjelasan perbedaan yang tepat?',
      snippet: '',
      opts: [
        'Method Overloading terjadi dalam 1 class sama (nama sama, parameter beda); Method Overriding terjadi di subclass menulis ulang method induk dengan nama & parameter sama memakai `@Override`.',
        'Method Overloading wajib di kelas anak memakai `@Override`; Method Overriding hanya di kelas induk.',
        'Overloading menghapus constructor; Overriding membuat variabel menjadi `private`.',
        'Keduanya hanya berlaku pada perulangan `for`.'
      ],
      ans: 0,
      key: 'Overloading: 1 class sama, nama method sama, daftar parameter berbeda. Overriding: subclass menulis ulang method induk dengan nama & parameter sama menggunakan @Override. (Skor 20)'
    },
    {
      id: 'b5',
      weight: 20,
      title: 'Fase 5/5 — Serangan Pamungkas: Tracing Output Java (Bobot 20)',
      attackName: 'Pamungkas Nusantara Strike',
      prompt: 'Tebak output & sisa HP Bima saat kode berikut dieksekusi untuk menghabisi Malakor!',
      snippet: `Karakter hero = new Mage("Srikandi", 80, 12, 5);\nhero.serang(new Warrior("Bima", 100, 15, 10));\n// Mage.serang(): Bola Api (+15 dmg) jika mana >= 10,\n// else panggil super.serang(target) (dmg = attackPower).`,
      opts: [
        'Bola Api keluar (-27 HP), sisa HP Bima = 73.',
        'Program gagal kompilasi karena mana kurang dari 10.',
        'Karena mana awal Srikandi 5 (< 10), blok `else` memanggil `super.serang(target)`: serangan dasar (-12 HP), sisa HP Bima menjadi 88!',
        'Damage bernilai 0, sisa HP Bima tetap 100.'
      ],
      ans: 2,
      key: 'Mana awal Srikandi 5 (< 10) sehingga masuk else dan memanggil super.serang(target). Pengurangan 12 HP → sisa HP Bima menjadi 88. (Skor 20)'
    }
  ],

  /* 4 File Kode Java Referensi (Lampiran D.4 — 100% Exact) */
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

        // Uji Enkapsulasi:
        // p1.hp = -999; // DITOLAK IDE! Error: hp has private access
        System.out.println("\\n=== UJI VALIDASI ENKAPSULASI ===");
        p2.setHp(-50);
        p2.tampilkanStatus(); // Output pasti 0, bukan -50
    }
}`
  },

  /* Langkah 1-6 LKPD (Compact Quest Log) */
  lkpdSteps: [
    { id: 'L1', time: '5m', title: 'Langkah 1 — Proyek & Package', desc: 'Buat proyek RPG_OOP_KelompokX + package com.smkn2surakarta.pplg.rpg + 4 file Java.' },
    { id: 'L2', time: '12m', title: 'Langkah 2 — Karakter.java & Enkapsulasi', desc: 'Atribut private (nama, hp, attackPower), constructor + setHp() anti-negatif, getter, serang().' },
    { id: 'L3', time: '18m', title: 'Langkah 3 — Warrior & Mage (@Override)', desc: 'extends Karakter, panggil super(...), @Override serang() (+5 Pedang Baja / +15 Bola Api & mana).' },
    { id: 'L4', time: '10m', title: 'Langkah 4 — Simulasi MainGame.java', desc: 'Buat p1 (Warrior) & p2 (Mage) bertipe Karakter, jalankan loop for 3 ronde.' },
    { id: 'L5', time: '5m', title: 'Langkah 5 — Uji Enkapsulasi & Mana Habis', desc: 'Coba p1.hp = -999 (ditolak IDE), uji p2.setHp(-50) → 0, cek Ronde 3 pakai super.serang().' },
    { id: 'L6', time: '5m', title: 'Langkah 6 — Screenshot & Demo 3–5 Menit', desc: 'Ambil 3 screenshot bukti proyek & bagi peran demo antar anggota kelompok.' }
  ],

  enrichmentChallenges: [
    {
      title: '1. Abstract Class & skillKhusus()',
      desc: 'Ubah Karakter menjadi abstract class dengan public abstract void skillKhusus(Karakter target); wajib di Warrior & Mage.',
      code: `public abstract class Karakter {\n    public abstract void skillKhusus(Karakter target);\n}`
    },
    {
      title: '2. Interface DapatPulih & Healer',
      desc: 'Buat interface DapatPulih { void heal(int jumlah); } lalu terapkan pada Healer extends Karakter implements DapatPulih.',
      code: `public interface DapatPulih { void heal(int jumlah); }\npublic class Healer extends Karakter implements DapatPulih {\n    @Override public void heal(int jumlah) { setHp(getHp() + jumlah); }\n}`
    },
    {
      title: '3. ArrayList<Karakter> + Scanner Menu',
      desc: 'Simpan hero ke ArrayList<Karakter> & pakai java.util.Scanner agar pemain bebas memilih penyerang dan target tiap ronde.',
      code: `ArrayList<Karakter> party = new ArrayList<>();\nparty.add(new Warrior("Arjuna", 100, 15, 10));\nparty.add(new Mage("Srikandi", 80, 12, 20));`
    }
  ],

  rubricCriteria: [
    { id: 'konsep', name: 'Penerapan Konsep OOP', weight: 35 },
    { id: 'fungsional', name: 'Fungsionalitas & Penalaran Kritis', weight: 25 },
    { id: 'kreativitas', name: 'Kreativitas & Kerapian Kode', weight: 20 },
    { id: 'kolaborasi', name: 'Kolaborasi & Komunikasi', weight: 20 }
  ],

  glossary: [
    { term: 'Class', cat: 'Dasar', def: 'Cetak biru (blueprint) yang mendefinisikan atribut dan method objek.', code: 'public class Karakter' },
    { term: 'Object', cat: 'Dasar', def: 'Wujud nyata (instance) yang dicetak dari class memakai kata kunci new.', code: 'new Warrior("Arjuna",...)' },
    { term: 'Package', cat: 'Dasar', def: 'Folder logis pengelompokan file class agar rapi & tidak bentrok.', code: 'package com.smkn2surakarta.pplg.rpg;' },
    { term: 'Attribute', cat: 'Dasar', def: 'Variabel penyimpan data/sifat objek di dalam class.', code: 'private int hp;' },
    { term: 'Constructor', cat: 'Dasar', def: 'Method khusus bernama sama dengan class, jalan otomatis saat new.', code: 'public Karakter(...)' },
    { term: 'Method', cat: 'Dasar', def: 'Fungsi di dalam class yang menggambarkan perilaku/aksi objek.', code: 'public void serang(...)' },
    { term: 'Encapsulation', cat: 'Pilar OOP', def: 'Melindungi atribut dengan private dan membatasi ubahan lewat getter/setter.', code: 'if (hp < 0) this.hp = 0;' },
    { term: 'Access Modifier', cat: 'Pilar OOP', def: 'Pengatur hak akses: public, protected, (default), dan private.', code: 'private / public' },
    { term: 'Inheritance', cat: 'Pilar OOP', def: 'Pewarisan atribut & method dari superclass ke subclass via extends.', code: 'Warrior extends Karakter' },
    { term: 'Polymorphism', cat: 'Pilar OOP', def: 'Satu nama method menghasilkan aksi berbeda (Overloading & @Override).', code: '@Override serang()' },
    { term: 'Abstract Class', cat: 'Pilar OOP', def: 'Kelas kerangka abstrak yang tidak bisa langsung dibuat objeknya.', code: 'abstract class Karakter' },
    { term: 'Interface', cat: 'Pilar OOP', def: 'Kontrak abstrak berisi daftar method wajib bagi kelas penerapnya.', code: 'implements DapatPulih' },
    { term: 'Debugging', cat: 'Praktikum', def: 'Proses melacak & memperbaiki bug/error kompilasi pada kode.', code: '// Cek error IDE' },
    { term: 'IDE', cat: 'Praktikum', def: 'Aplikasi editor & compiler Java (IntelliJ, VS Code, NetBeans, Eclipse).', code: 'JDK + IDE' }
  ]
};
