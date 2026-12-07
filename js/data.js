/* ==========================================================================
   LEGEND OF OOP — FULL OOP TACTICAL RPG CAMPAIGN (5 STAGES)
   Opsi kartu dirancang setara panjangnya, teknis, dan diacak tiap giliran.
   ========================================================================== */

window.OOP_DATA = {
  meta: {
    gameTitle: 'Legend of OOP',
    sekolah: 'SMK Negeri 2 Surakarta',
    mapel: 'Dasar-Dasar PPLG — Kelas X',
    penyusun: 'Varrel Ferryanto (K3524069)',
    pembimbing: 'Dr. Aris Budianto, S.T., M.Eng.',
    packageName: 'com.smkn2surakarta.pplg.rpg'
  },

  teacherAccounts: [
    { user: 'guru', pass: 'smkn2pplg', name: 'Varrel Ferryanto (Guru PPLG)' },
    { user: 'admin', pass: '123456', name: 'Dr. Aris Budianto, S.T., M.Eng.' }
  ],

  heroes: [
    {
      id: 'warrior',
      name: 'Arjuna',
      cls: 'Warrior',
      img: 'assets/arjuna-warrior.svg',
      maxHp: 115,
      baseDmg: 24,
      potionHeal: 30,
      trait: 'HP +15 • Pedang Baja',
      passive: 'Armor tebal: Guard potong 70% damage'
    },
    {
      id: 'mage',
      name: 'Srikandi',
      cls: 'Mage',
      img: 'assets/srikandi-mage.svg',
      maxHp: 95,
      baseDmg: 29,
      potionHeal: 28,
      trait: 'DMG +5 • Bola Api',
      passive: 'Sihir murni: Damage dasar tertinggi'
    },
    {
      id: 'archer',
      name: 'Bima',
      cls: 'Archer',
      img: 'assets/hero-archer.svg',
      maxHp: 100,
      baseDmg: 26,
      potionHeal: 28,
      trait: 'Combo Crit • Panah Petir',
      passive: 'Combo x2 beri bonus +10 damage ekstra'
    },
    {
      id: 'healer',
      name: 'Sadewa',
      cls: 'Healer',
      img: 'assets/hero-healer.svg',
      maxHp: 105,
      baseDmg: 23,
      potionHeal: 44,
      trait: 'Regen +44 • DapatPulih',
      passive: 'Elixir pulihkan HP jauh lebih besar'
    }
  ],

  relics: [
    { id: 'r_dasar', stageId: 's1', name: 'Kristal Object', sub: 'Stage 1 • Class & Object', img: 'assets/relic-inheritance.svg' },
    { id: 'r_encap', stageId: 's2', name: 'Perisai Enkapsulasi', sub: 'Stage 2 • Encapsulation', img: 'assets/relic-encapsulation.svg' },
    { id: 'r_inherit', stageId: 's3', name: 'Mahkota Pewarisan', sub: 'Stage 3 • Inheritance', img: 'assets/relic-polymorphism.svg' },
    { id: 'r_poly', stageId: 's4', name: 'Topeng Polimorfisme', sub: 'Stage 4 • Polymorphism', img: 'assets/relic-abstraction.svg' }
  ],

  timerPhases: [
    { label: 'Pendahuluan', mins: 20, desc: 'Login & Stage 1 (Class/Object)' },
    { label: 'Fase 1 PjBL', mins: 30, desc: 'Stage 2–3 (Enkapsulasi & Inheritance)' },
    { label: 'Fase 2 & 3', mins: 15, desc: 'Diskusi Desain Kelas Tim' },
    { label: 'Fase 4 PjBL', mins: 55, desc: 'Stage 4 + Praktikum IDE' },
    { label: 'Fase 5 PjBL', mins: 25, desc: 'Demo Kelompok' },
    { label: 'Fase 6 PjBL', mins: 15, desc: 'Stage 5 Final Boss Malakor' },
    { label: 'Penutup', mins: 20, desc: 'Review Skor & Refleksi' }
  ],

  /* ========================================================================
     5-STAGE UNIFIED OOP TACTICAL BATTLE CAMPAIGN
     Each stage maps silently to an OOP mastery pillar for Teacher Portal!
     ======================================================================== */
  stages: [
    {
      id: 's1',
      num: 'STAGE 1',
      pillarKey: 'dasar',
      pillarName: 'Class & Object',
      title: 'Hutan Instansiasi',
      pinX: '14%',
      pinY: '68%',
      icon: '🗡️',
      xp: 100,
      relic: 'r_dasar',
      boss: {
        name: 'Goblin Duplikat',
        title: 'Pengacau Instance',
        img: 'assets/enemy-dummy.svg',
        maxHp: 85,
        atk: 15,
        mechanic: 'Serangan bug biasa — kalahkan dengan sintaks Class & Object yang valid.'
      },
      challenges: [
        {
          prompt: 'Cetak objek nyata dari class Warrior:',
          code: '// Buat instance p1 (nama, hp, atk)',
          opts: [
            'Warrior p1 = new Warrior("Arjuna", 100, 15);',
            'Warrior p1 = create Warrior("Arjuna", 100, 15);',
            'new Warrior p1 = Warrior("Arjuna", 100, 15);',
            'class p1 = instance Warrior("Arjuna", 100, 15);'
          ],
          ans: 0,
          note: 'Objek dibuat dengan kata kunci new diikuti pemanggilan constructor.'
        },
        {
          prompt: 'Deklarasi Constructor yang sah untuk class Karakter:',
          code: 'public class Karakter {\n    private String nama;\n    // ... constructor di sini\n}',
          opts: [
            'public Karakter(String nama) { this.nama = nama; }',
            'public void Karakter(String nama) { nama = nama; }',
            'public int Karakter(String nama) { return nama; }',
            'static Karakter(String nama) { super = nama; }'
          ],
          ans: 0,
          note: 'Constructor bernama persis sama dengan class dan tanpa tipe kembalian (tidak pakai void).'
        },
        {
          prompt: 'Peran kata kunci this pada baris berikut:',
          code: 'public Karakter(int hp) {\n    this.hp = hp;\n}',
          opts: [
            'Merujuk atribut milik objek, bukan parameter lokal',
            'Menghapus variabel parameter lokal di dalam stack',
            'Memanggil constructor milik kelas induk superclass',
            'Mengubah hak akses atribut menjadi bersifat public'
          ],
          ans: 0,
          note: 'this.hp menunjuk ke atribut/field milik instance saat ini agar tidak tertukar dengan parameter.'
        },
        {
          prompt: 'Beda mendasar antara Class dan Object di memori:',
          code: '// Blueprint vs Instance',
          opts: [
            'Class cetak biru kode; Object wujud nyata di heap',
            'Class wujud nyata di heap; Object folder package',
            'Class menyimpan angka; Object menyimpan komentar',
            'Class hanya berisi loop; Object hanya berisi if'
          ],
          ans: 0,
          note: 'Class adalah templat/blueprint; Object adalah instance nyata yang menempati memori saat new.'
        },
        {
          prompt: 'Cara memanggil method serang() milik objek p1 ke target p2:',
          code: 'Karakter p1 = new Warrior("Arjuna", 100, 15);\nKarakter p2 = new Mage("Srikandi", 80, 12);',
          opts: [
            'p1.serang(p2);',
            'serang.p1(p2);',
            'Karakter->serang(p1, p2);',
            'call p1::serang(p2);'
          ],
          ans: 0,
          note: 'Di Java, method milik objek dipanggil dengan operator titik: objek.namaMethod(argumen).'
        },
        {
          prompt: 'Fungsi deklarasi package di baris pertama file Java:',
          code: 'package com.smkn2surakarta.pplg.rpg;',
          opts: [
            'Mengelompokkan class agar rapi dan cegah bentrok nama',
            'Mengompilasi otomatis semua gambar menjadi file binary',
            'Mengunci seluruh variabel agar tidak bisa bernilai nol',
            'Menjalankan perulangan for sebanyak jumlah file Java'
          ],
          ans: 0,
          note: 'Package bertindak sebagai namespace/folder logis supaya struktur class terorganisir.'
        }
      ]
    },

    {
      id: 's2',
      num: 'STAGE 2',
      pillarKey: 'enkapsulasi',
      pillarName: 'Enkapsulasi',
      title: 'Benteng Perisai',
      pinX: '32%',
      pinY: '38%',
      icon: '🛡️',
      xp: 120,
      relic: 'r_encap',
      boss: {
        name: 'Shadow Hacker',
        title: 'Peretas Atribut Public',
        img: 'assets/boss-hacker.svg',
        maxHp: 105,
        atk: 19,
        mechanic: 'Mencoba meretas HP & saldo langsung — counter pakai private & setter validasi!'
      },
      challenges: [
        {
          prompt: 'COUNTER HACK! Shadow Hacker mencoba p1.hp = -999;. Kunci atributnya:',
          code: 'public class Karakter {\n    ___ int hp;\n}',
          opts: [
            'private int hp;',
            'public int hp;',
            'static int hp;',
            'global int hp;'
          ],
          ans: 0,
          isHack: true,
          note: 'Modifier private mencegah kode dari luar class mengubah atribut hp secara langsung.'
        },
        {
          prompt: 'Validasi setter yang tepat agar HP tidak pernah negatif:',
          code: 'public void setHp(int hp) {\n    // cegah nilai < 0\n}',
          opts: [
            'this.hp = (hp < 0) ? 0 : hp;',
            'this.hp = (hp > 0) ? 0 : hp;',
            'this.hp = hp - 100;',
            'return hp < 0 ? 0 : hp;'
          ],
          ans: 0,
          isHack: true,
          note: 'Jika input hp < 0 maka dikunci ke 0; method void juga tidak menggunakan return nilai.'
        },
        {
          prompt: 'Celah pada AkunPemain: a.saldo = -500;. Solusi enkapsulasi yang tepat:',
          code: 'public class AkunPemain {\n    public int saldo;\n}',
          opts: [
            'Ubah private + tambah getSaldo() & setSaldo() bervalidasi',
            'Ubah public static + beri komentar peringatan di atasnya',
            'Ubah tipe int jadi String + cetak error di dalam main()',
            'Biarkan public + tambahkan variabel cadangan saldo2'
          ],
          ans: 0,
          isHack: true,
          note: 'Enkapsulasi menyembunyikan data dengan private dan membuka akses terkontrol lewat getter/setter.'
        },
        {
          prompt: 'Access modifier mana yang bisa diakses Subclass walau beda package?',
          code: '// Urutan akses: public > ? > (default) > private',
          opts: [
            'protected',
            'private',
            '(default)',
            'hidden'
          ],
          ans: 0,
          note: 'protected terbuka bagi class sama, package sama, dan subclass di package berbeda.'
        },
        {
          prompt: 'Kenapa constructor sebaiknya memanggil setHp(hp) bukan this.hp = hp?',
          code: 'public Karakter(String n, int hp) {\n    this.nama = n;\n    setHp(hp);\n}',
          opts: [
            'Agar aturan validasi HP langsung aktif sejak objek dibuat',
            'Agar variabel hp otomatis berubah menjadi tipe String',
            'Karena Java melarang penulisan this.hp di constructor',
            'Supaya constructor bisa dipanggil tanpa kata kunci new'
          ],
          ans: 0,
          note: 'Memanggil setHp(hp) di constructor menjamin objek tidak bisa lahir dengan HP negatif.'
        },
        {
          prompt: 'Cara resmi membaca nilai private int hp dari kelas MainGame:',
          code: '// Di dalam MainGame.java (luar class Karakter)',
          opts: [
            'int sisa = p1.getHp();',
            'int sisa = p1.hp;',
            'int sisa = Karakter.hp;',
            'int sisa = private(p1.hp);'
          ],
          ans: 0,
          note: 'Atribut private dibaca dari luar class melalui method getter publik seperti getHp().'
        }
      ]
    },

    {
      id: 's3',
      num: 'STAGE 3',
      pillarKey: 'pewarisan',
      pillarName: 'Pewarisan',
      title: 'Puncak Pewarisan',
      pinX: '52%',
      pinY: '69%',
      icon: '👑',
      xp: 140,
      relic: 'r_inherit',
      boss: {
        name: 'Golem Induk',
        title: 'Penjaga Hierarki Class',
        img: 'assets/boss-golem.svg',
        maxHp: 125,
        atk: 21,
        mechanic: 'Tembus zirah batunya dengan rantai pewarisan extends & super() yang benar!'
      },
      challenges: [
        {
          prompt: 'Buat Warrior mewarisi seluruh sifat dari superclass Karakter:',
          code: '// Hubungan IS-A: Warrior adalah Karakter',
          opts: [
            'public class Warrior extends Karakter',
            'public class Warrior implements Karakter',
            'public class Warrior inherits Karakter',
            'public class Warrior import Karakter'
          ],
          ans: 0,
          note: 'Di Java, pewarisan antar-class menggunakan kata kunci extends.'
        },
        {
          prompt: 'Baris pertama yang WAJIB ada pada constructor subclass Warrior:',
          code: 'public Warrior(String n, int hp, int atk, int armor) {\n    ___;\n    this.armor = armor;\n}',
          opts: [
            'super(n, hp, atk)',
            'Karakter(n, hp, atk)',
            'this.super(n, hp, atk)',
            'extends(n, hp, atk)'
          ],
          ans: 0,
          note: 'super(...) memanggil constructor superclass dan wajib berada di baris pertama constructor subclass.'
        },
        {
          prompt: 'Apa yang terjadi jika super(n, hp, atk) dihapus saat induk tak punya constructor kosong?',
          code: '// Karakter hanya punya Karakter(String, int, int)',
          opts: [
            'Error kompilasi: constructor induk wajib dipanggil',
            'Program tetap jalan dengan nilai nama = "default"',
            'Atribut induk otomatis berubah menjadi angka nol',
            'Java otomatis menyalin isi class induk ke subclass'
          ],
          ans: 0,
          note: 'Kompiler gagal memanggil super() implisit karena superclass tidak memiliki no-arg constructor.'
        },
        {
          prompt: 'Cara subclass Mage tetap menjalankan method serang() versi kelas induk:',
          code: '// Di dalam @Override serang() saat mana habis:',
          opts: [
            'super.serang(target);',
            'this.serang(target);',
            'parent::serang(target);',
            'Karakter.serang(target);'
          ],
          ans: 0,
          note: 'super.serang(target) memanggil implementasi milik superclass; this.serang() malah rekursi tak terbatas!'
        },
        {
          prompt: 'Manakah contoh relasi pewarisan (IS-A) vs komposisi (HAS-A) yang benar?',
          code: '// Desain OOP yang bersih',
          opts: [
            'Mage extends Karakter (IS-A); Mage punya Staf (HAS-A)',
            'Staf extends Mage (IS-A); Karakter punya extends (HAS-A)',
            'HP extends Karakter (IS-A); Nama extends String (HAS-A)',
            'Package extends Class (IS-A); Method extends Loop (HAS-A)'
          ],
          ans: 0,
          note: 'Pewarisan dipakai saat objek memang jenis dari induk (IS-A), sedangkan kepemilikan komponen pakai atribut (HAS-A).'
        },
        {
          prompt: 'Bolehkah satu class di Java mewarisi 2 superclass sekaligus (class A extends B, C)?',
          code: '// Aturan pewarisan class di Java',
          opts: [
            'Tidak boleh; Java hanya izinkan single inheritance class',
            'Boleh; maksimal 3 superclass dipisahkan tanda koma',
            'Boleh; asalkan kedua superclass memakai keyword private',
            'Tidak boleh; class di Java tidak bisa diwarisi sama sekali'
          ],
          ans: 0,
          note: 'Java menghindari Diamond Problem dengan single inheritance untuk class (multi-kontrak dilakukan via interface).'
        }
      ]
    },

    {
      id: 's4',
      num: 'STAGE 4',
      pillarKey: 'polimorfisme',
      pillarName: 'Polimorfisme',
      title: 'Koloseum Ilusi',
      pinX: '74%',
      pinY: '35%',
      icon: '⚔️',
      xp: 160,
      relic: 'r_poly',
      boss: {
        name: 'Srikandi Ilusionis',
        title: 'Master @Override • Mana 30',
        img: 'assets/srikandi-mage.svg',
        maxHp: 145,
        atk: 26,
        mana: 30,
        maxMana: 30,
        mechanic: 'Bola Api (-26 HP) kuras 10 Mana! Gunakan 🛡️ Guard saat Mana penuh, serang saat Mana habis (-12 HP)!'
      },
      challenges: [
        {
          prompt: 'Perbedaan tepat Method Overloading vs Method Overriding:',
          code: '// Dua bentuk Polimorfisme Java',
          opts: [
            'Overloading: 1 class, parameter beda | Overriding: subclass, sama',
            'Overloading: subclass, @Override | Overriding: 1 class, parameter beda',
            'Overloading: atribut private | Overriding: hapus method induk',
            'Overloading: wajib abstract | Overriding: khusus variabel static'
          ],
          ans: 0,
          note: 'Overloading terjadi dalam 1 class dengan daftar parameter berbeda; Overriding di subclass dengan signature identik.'
        },
        {
          prompt: 'Hasil runtime saat tipe referensi induk memegang objek subclass:',
          code: 'Karakter hero = new Warrior("Arjuna", 100, 15, 10);\nhero.serang(target);',
          opts: [
            'Menjalankan serang() milik Warrior (dynamic dispatch)',
            'Menjalankan serang() milik Karakter secara paksa',
            'Gagal kompilasi karena tipe kiri dan kanan berbeda',
            'Menjalankan kedua method serang() secara bersamaan'
          ],
          ans: 0,
          note: 'Saat runtime, JVM memanggil versi method sesuai tipe objek aslinya (Warrior), bukan tipe referensinya.'
        },
        {
          prompt: 'Srikandi punya mana = 5. Berapa sisa HP Bima (awal 100) setelah diserang?',
          code: 'Karakter s = new Mage("Srikandi", 80, 12, 5);\ns.serang(bima); // Bola Api butuh mana >= 10, else dmg 12',
          opts: [
            '88 HP (mana < 10 -> fallback super.serang -12 HP)',
            '73 HP (Bola Api tetap aktif memberi -27 HP)',
            '100 HP (serangan gagal karena mana tidak cukup)',
            '0 HP (error runtime karena mana menjadi negatif)'
          ],
          ans: 0,
          note: 'Karena 5 < 10, cabang else memanggil super.serang() dengan damage attackPower (12) → 100 - 12 = 88.'
        },
        {
          prompt: 'Manakah pasangan Method Overloading yang SAH di dalam 1 class?',
          code: 'public void serang(Karakter target) { ... }',
          opts: [
            'public void serang(Karakter target, int bonus) { ... }',
            'public int serang(Karakter target) { return 10; }',
            'private void serang(Karakter target) { ... }',
            'public void serang(Karakter musuh) { ... }'
          ],
          ans: 0,
          note: 'Overloading wajib berbeda jumlah atau tipe parameter; beda return type atau nama parameter saja tidak sah!'
        },
        {
          prompt: 'Apa manfaat utama menulis anotasi @Override di atas method subclass?',
          code: '@Override\npublic void serang(Karakter target) { ... }',
          opts: [
            'Kompiler otomatis mengecek typo nama & parameter method induk',
            'Mempercepat proses rendering grafis game hingga dua kali lipat',
            'Mengubah hak akses atribut kelas induk dari private ke public',
            'Menghapus kebutuhan pemanggilan super() pada constructor anak'
          ],
          ans: 0,
          note: 'Jika ada typo (misal serangg()), @Override langsung memunculkan error kompilasi agar bug cepat ketahuan.'
        },
        {
          prompt: 'Jika method serang() di superclass diberi kata kunci final, apa akibatnya?',
          code: 'public final void serang(Karakter target) { ... }',
          opts: [
            'Subclass dilarang melakukan @Override pada method tersebut',
            'Method tersebut hanya boleh dipanggil satu kali sepanjang game',
            'Atribut di dalam method tersebut tidak bisa dicetak ke konsol',
            'Class induk otomatis berubah menjadi interface tanpa isi'
          ],
          ans: 0,
          note: 'Modifier final pada method mengunci implementasinya agar tidak bisa ditimpa (override) oleh subclass.'
        }
      ]
    },

    {
      id: 's5',
      num: 'FINAL BOSS',
      pillarKey: 'abstraksi',
      pillarName: 'Abstraksi & Penguasaan',
      title: 'Singgasana Malakor',
      pinX: '87%',
      pinY: '74%',
      icon: '👹',
      xp: 250,
      relic: null,
      boss: {
        name: 'Malakor, Raja Glitch',
        title: 'Penguasa Kode Korup',
        img: 'assets/boss-malakor.svg',
        maxHp: 180,
        atk: 24,
        mechanic: 'Final Boss! Gabungkan Abstraksi, Interface, & seluruh 4 Pilar OOP untuk menamatkannya!'
      },
      challenges: [
        {
          prompt: 'Karakter diubah jadi abstract class. Manakah baris kode yang ERROR?',
          code: 'public abstract class Karakter { ... }\npublic class Warrior extends Karakter { ... }',
          opts: [
            'Karakter k = new Karakter("Anon", 100, 10);',
            'Karakter k = new Warrior("Arjuna", 100, 15, 10);',
            'Warrior w = new Warrior("Arjuna", 100, 15, 10);',
            'ArrayList<Karakter> tim = new ArrayList<>();'
          ],
          ans: 0,
          note: 'Abstract class tidak bisa diinstansiasi langsung (new Karakter), tapi tetap bisa dipakai sebagai tipe referensi!'
        },
        {
          prompt: 'Penulisan abstract method yang sah di dalam abstract class Karakter:',
          code: 'public abstract class Karakter {\n    // wajib diisi setiap subclass\n}',
          opts: [
            'public abstract void skillKhusus(Karakter t);',
            'public abstract void skillKhusus(Karakter t) {}',
            'private abstract void skillKhusus(Karakter t);',
            'public static abstract void skillKhusus();'
          ],
          ans: 0,
          note: 'Abstract method diakhiri titik koma (tanpa body {}), tidak boleh private maupun static.'
        },
        {
          prompt: 'Cara Healer mewarisi Karakter sekaligus menerapkan kontrak DapatPulih:',
          code: 'public interface DapatPulih {\n    void heal(int jumlah);\n}',
          opts: [
            'class Healer extends Karakter implements DapatPulih',
            'class Healer implements Karakter extends DapatPulih',
            'class Healer extends Karakter, DapatPulih',
            'class Healer uses Karakter implements DapatPulih'
          ],
          ans: 0,
          note: 'Urutan sintaks Java yang benar: extends [1 Superclass] terlebih dahulu, lalu implements [Interface...].'
        },
        {
          prompt: 'Kapan lebih tepat memakai interface daripada abstract class di Java?',
          code: '// Keputusan arsitektur OOP',
          opts: [
            'Saat class butuh banyak kontrak aksi lintas hierarki berbeda',
            'Saat class ingin menyimpan banyak atribut private bersama',
            'Saat class butuh constructor berparameter untuk inisialisasi',
            'Saat ingin mencegah seluruh method ditimpa oleh subclass'
          ],
          ans: 0,
          note: 'Satu class Java bisa implements banyak interface (misal DapatPulih, BisaTerbang) walau beda induk.'
        },
        {
          prompt: 'Lengkapi 2 bagian rumpang agar Motor mewarisi Kendaraan dengan benar:',
          code: 'public class Motor ___ Kendaraan {\n    public Motor(String m, int k) { ___(m, k); }\n}',
          opts: [
            'extends dan super',
            'implements dan this',
            'inherits dan parent',
            'extends dan new'
          ],
          ans: 0,
          note: 'Pewarisan class memakai extends, dan pemanggilan constructor induk memakai super(m, k).'
        },
        {
          prompt: 'Kenapa List<Karakter> party bisa menampung Warrior, Mage, dan Healer sekaligus?',
          code: 'ArrayList<Karakter> party = new ArrayList<>();\nparty.add(new Warrior(...));\nparty.add(new Mage(...));',
          opts: [
            'Karena Polimorfisme & Upcasting: semua subclass adalah Karakter',
            'Karena ArrayList otomatis mengubah semua objek menjadi String',
            'Karena Warrior dan Mage tidak memiliki atribut private sendiri',
            'Karena setiap class di Java otomatis menjadi interface abstrak'
          ],
          ans: 0,
          note: 'Upcasting polimorfik memungkinkan koleksi bertipe superclass menyimpan berbagai objek subclass secara seragam.'
        },
        {
          prompt: 'Kode mana yang melanggar Enkapsulasi paling fatal di aplikasi gim?',
          code: '// Audit keamanan kode OOP',
          opts: [
            'public int hp; diakses & diubah langsung dari kelas lain',
            'private int hp; diubah lewat setHp() yang menolak nilai < 0',
            'private String nama; dibaca dari luar lewat getNama()',
            'protected int baseAtk; dipakai oleh subclass di package sama'
          ],
          ans: 0,
          note: 'Ekspos atribut penting sebagai public tanpa validasi merusak integritas state objek.'
        }
      ]
    }
  ],

  /* 4 File Kode Referensi (Codex & Teacher Reference) */
  javaFiles: {
    'Karakter.java': `package com.smkn2surakarta.pplg.rpg;

public class Karakter {
    private String nama;
    private int hp;
    private int attackPower;

    public Karakter(String nama, int hp, int attackPower) {
        this.nama = nama;
        this.attackPower = attackPower;
        setHp(hp);
    }

    public String getNama() { return nama; }
    public int getHp() { return hp; }
    public int getAttackPower() { return attackPower; }

    public void setHp(int hp) {
        if (hp < 0) { this.hp = 0; }
        else { this.hp = hp; }
    }

    public void serang(Karakter target) {
        System.out.println(nama + " menyerang " + target.getNama() + " (-" + attackPower + " HP)");
        target.setHp(target.getHp() - this.attackPower);
    }
}`,
    'Warrior.java': `package com.smkn2surakarta.pplg.rpg;

public class Warrior extends Karakter {
    private int armor;

    public Warrior(String nama, int hp, int attackPower, int armor) {
        super(nama, hp, attackPower);
        this.armor = armor;
    }

    @Override
    public void serang(Karakter target) {
        int damage = getAttackPower() + 5;
        System.out.println(getNama() + " menebas " + target.getNama() + " (-" + damage + " HP)");
        target.setHp(target.getHp() - damage);
    }
}`,
    'Mage.java': `package com.smkn2surakarta.pplg.rpg;

public class Mage extends Karakter {
    private int mana;

    public Mage(String nama, int hp, int attackPower, int mana) {
        super(nama, hp, attackPower);
        this.mana = mana;
    }

    @Override
    public void serang(Karakter target) {
        if (mana >= 10) {
            mana -= 10;
            int damage = getAttackPower() + 15;
            System.out.println(getNama() + " lempar Bola Api (-" + damage + " HP) | Mana: " + mana);
            target.setHp(target.getHp() - damage);
        } else {
            super.serang(target);
        }
    }
}`,
    'DapatPulih.java': `package com.smkn2surakarta.pplg.rpg;

public interface DapatPulih {
    void heal(int jumlah);
}

public class Healer extends Karakter implements DapatPulih {
    public Healer(String nama, int hp, int attackPower) {
        super(nama, hp, attackPower);
    }

    @Override
    public void heal(int jumlah) {
        setHp(getHp() + jumlah);
    }
}`
  },

  rubricCriteria: [
    { id: 'konsep', name: 'Penerapan Konsep OOP', weight: 35 },
    { id: 'fungsional', name: 'Fungsionalitas & Penalaran Kritis', weight: 25 },
    { id: 'kreativitas', name: 'Kreativitas & Kerapian Kode', weight: 20 },
    { id: 'kolaborasi', name: 'Kolaborasi & Komunikasi', weight: 20 }
  ],

  glossary: [
    { term: 'Class', cat: 'Dasar', def: 'Cetak biru pendefinisi atribut dan method.', code: 'public class Karakter' },
    { term: 'Object', cat: 'Dasar', def: 'Instance nyata hasil instansiasi class dengan new.', code: 'new Warrior(...)' },
    { term: 'Constructor', cat: 'Dasar', def: 'Method khusus bernama sama dengan class, tanpa return type.', code: 'public Karakter(...)' },
    { term: 'this', cat: 'Dasar', def: 'Referensi ke instance objek saat ini.', code: 'this.hp = hp;' },
    { term: 'Package', cat: 'Dasar', def: 'Namespace/folder logis pengelompokan file class.', code: 'package com.smkn2.rpg;' },
    { term: 'Encapsulation', cat: 'Enkapsulasi', def: 'Menyembunyikan atribut (private) & kontrol lewat getter/setter.', code: 'if (hp < 0) this.hp = 0;' },
    { term: 'Access Modifier', cat: 'Enkapsulasi', def: 'Batas visibilitas: public, protected, (default), private.', code: 'private int hp;' },
    { term: 'Inheritance', cat: 'Pewarisan', def: 'Pewarisan superclass ke subclass menggunakan extends.', code: 'Warrior extends Karakter' },
    { term: 'super', cat: 'Pewarisan', def: 'Memanggil constructor atau method milik kelas induk.', code: 'super(nama, hp, atk);' },
    { term: 'Overloading', cat: 'Polimorfisme', def: 'Method bernama sama di 1 class dengan parameter berbeda.', code: 'serang(t) & serang(t, b)' },
    { term: 'Overriding', cat: 'Polimorfisme', def: 'Subclass menulis ulang method induk dengan @Override.', code: '@Override void serang()' },
    { term: 'Dynamic Dispatch', cat: 'Polimorfisme', def: 'JVM memanggil method sesuai objek runtime, bukan tipe referensi.', code: 'Karakter p = new Mage();' },
    { term: 'Abstract Class', cat: 'Abstraksi', def: 'Kelas kerangka yang tak bisa langsung di-new.', code: 'abstract class Karakter' },
    { term: 'Interface', cat: 'Abstraksi', def: 'Kontrak method abstrak yang diterapkan dengan implements.', code: 'implements DapatPulih' }
  ]
};
