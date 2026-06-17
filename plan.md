# **Project Overview: KOLAB \- Kolaborasi Belajar (Tugas Besar Komputasi Awan)**

## **1\. Konteks Proyek & Tujuan**

Membangun aplikasi web "KOLAB" (Study Group Finder) yang ringan menggunakan stack React, Node.js, Express, dan PostgreSQL dengan **Sequelize ORM**.

Fokus utama adalah pemenuhan syarat arsitektur Tugas Besar Komputasi Awan:

* Web Server on Instance (Minimal 2 Instance EC2)  
* Database Server on Instance (1 Instance Amazon RDS)  
* Load Balancer (AWS ALB mendistribusikan trafik ke Web Server 1 & 2\)

## **2\. Tech Stack**

* **Frontend**: React.js (Vite) \+ Tailwind CSS  
* **Backend**: Node.js, Express.js  
* **Database & ORM**: PostgreSQL dengan **Sequelize ORM** (termasuk CLI untuk Migrations & Seeders).  
* **Deployment Build**: Monolitik. Express akan menyajikan (*serve*) file statis dari folder dist (hasil build React).

## **3\. Fitur Utama (Berdasarkan Syarat Tugas)**

1. **Identitas Kelompok**: Menampilkan data anggota kelompok Tugas Besar.  
2. **Autentikasi**: Fitur Login dan Register sederhana.  
3. **Menu Utama (Study Group)**: Menampilkan daftar kelompok belajar yang tersedia (KOLAB) dan fitur pembuatannya.  
4. **Indikator & Perbedaan Visual ALB (CRITICAL FOR DEMO)**: 
   Aplikasi HARUS menampilkan status server aktif secara mencolok pada komponen Navbar/Header. Tampilan UI akan berubah warna secara dinamis berdasarkan nilai `process.env.SERVER_ID` yang dikirim oleh backend untuk mempermudah penilaian dosen:
   * **Jika SERVER_ID = 1**: Navbar/Badge berwarna **Hijau (Emerald)** dengan teks "🟢 Connected to: Server 1".
   * **Jika SERVER_ID = 2**: Navbar/Badge berwarna **Biru (Indigo)** dengan teks "🔵 Connected to: Server 2".
   * **Jika Gagal/Unknown**: Berwarna Abu-abu dengan teks "⚪ Server Status: Unknown".

## **4\. Skema Database (Sequelize Models & Migrations)**

Skema dikelola menggunakan sequelize-cli.

* **Model AssignmentMember** (Tabel: assignment\_members)  
  * id (UUID/Integer, PK)  
  * nim (String)  
  * name (String)  
  * role (String)  
* **Model User** (Tabel: users)  
  * id (UUID/Integer, PK)  
  * name (String)  
  * email (String, Unique)  
  * password (String, Hashed)  
* **Model StudyGroup** (Tabel: study\_groups)  
  * id (UUID/Integer, PK)  
  * course\_name (String)  
  * topic (String)  
  * creator\_name (String)

## **5\. API Endpoints (Express)**

* GET /api/server-status : Mengembalikan { serverId: process.env.SERVER\_ID || 'Unknown' }.  
* GET /api/assignment-members : Fetch all dari model AssignmentMember.  
* POST /api/auth/register : Create model User.  
* POST /api/auth/login : Validasi User.  
* GET /api/groups : Fetch all dari model StudyGroup.  
* POST /api/groups : Create model StudyGroup.

## **6\. Instruksi Khusus untuk AI Agent (Sequelize Workflow)**

* **Inisialisasi ORM**: Gunakan npx sequelize-cli init di folder backend.  
* **Konfigurasi Database**: Sesuaikan config/config.json (atau .js) untuk menggunakan *environment variable* DATABASE\_URL agar dinamis saat di cloud.  
* **Migrations**: Buat file migration untuk ketiga tabel di atas menggunakan npx sequelize-cli model:generate.  
* **Seeders**: Wajib membuat satu seeder (npx sequelize-cli seed:generate) untuk mengisi tabel assignment\_members dengan data dummy anggota kelompok tugas besar agar langsung tampil setelah deployment.  
* **Frontend Serving**: Setup Express menggunakan app.use(express.static(path.join(\_\_dirname, '../frontend/dist'))); dan fallback routing ke index.html.

## **7\. Langkah Deployment (AWS Architecture)**

1. **Database Server (Amazon RDS)**:  
   * Buat 1 instance RDS PostgreSQL.  
   * Pastikan *Security Group* mengizinkan Inbound TCP 5432 dari subnet/EC2.  
   * Dari lokal komputer (atau dari dalam EC2), jalankan npx sequelize-cli db:migrate dan npx sequelize-cli db:seed:all dengan .env yang mengarah ke *endpoint* RDS untuk menyiapkan tabel dan isi data awal.  
2. **Web Server 1 (Amazon EC2)**:  
   * Launch EC2 Ubuntu, install Node.js. Clone repo.  
   * Build frontend: npm run build.  
   * Setup .env dengan DATABASE\_URL=\[RDS\_ENDPOINT\], SERVER\_ID=1, PORT=80.  
   * Jalankan backend (Express) di port 80 (menggunakan sudo node / pm2).  
3. **Web Server 2 (Amazon EC2 via AMI)**:  
   * Buat AMI dari EC2 Web Server 1\. Launch instance EC2 baru dari AMI tersebut.  
   * SSH ke EC2 baru, cukup edit .env ubah SERVER\_ID=2. Restart node/pm2.  
4. **Load Balancer (AWS ALB)**: 
    * Buat *Target Group* (tipe *Instances*) port 80, lalu daftarkan Web Server 1 & 2 ke dalamnya.
    * **PENTING (Trik Demo Dosen):** Pastikan fitur **Attributes -> Stickiness** pada Target Group dalam keadaan **DISABLED (Mati)**. Jika menyala, browser dosen hanya akan menetap di satu server saja dan tidak akan berganti warna saat di-*refresh*.
    * Buat *Application Load Balancer (ALB)* tipe *Internet-facing*, lalu arahkan *Default Action Listener* port 80 (HTTP) ke Target Group tersebut.