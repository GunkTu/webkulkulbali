<?php
require_once 'auth.php'; // Proteksi keamanan

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['audio'])) {
    
    // 1. Bersihkan input dari karakter aneh (mengubah spasi jadi underscore)
    $kota = preg_replace('/[^a-zA-Z0-9_-]/', '', str_replace(' ', '_', $_POST['kota']));
    $desa = preg_replace('/[^a-zA-Z0-9_-]/', '', str_replace(' ', '_', $_POST['desa']));
    $klas = preg_replace('/[^a-zA-Z0-9_-]/', '', str_replace(' ', '_', $_POST['klasifikasi']));
    
    // Menangkap jenis perangkat dari JavaScript (Smartphone / Laptop)
    $device = preg_replace('/[^a-zA-Z0-9_-]/', '', $_POST['device'] ?? 'UnknownDevice');

    // 2. Tentukan folder target
    $targetDir = "datasets/$kota/$desa/$klas/";
    if (!file_exists($targetDir)) {
        mkdir($targetDir, 0777, true);
    }

    // 3. Cari angka/index file berikutnya agar berurutan berdasarkan format baru
    $index = 1;
    while(file_exists($targetDir . "{$kota}_{$desa}_{$klas}_{$device}_{$index}.wav")) {
        $index++;
    }

    // 4. Bangun format nama file (Sekarang sudah menyelipkan nama device)
    $fileName = "{$kota}_{$desa}_{$klas}_{$device}_{$index}";
    $webmFile = $targetDir . $fileName . ".webm"; // File mentah dari browser
    $wavFile = $targetDir . $fileName . ".wav";   // File hasil konversi

    // 5. Simpan file webm, lalu konversi ke wav menggunakan FFmpeg
    if (move_uploaded_file($_FILES['audio']['tmp_name'], $webmFile)) {
        
        // Memanggil FFmpeg (Pastikan exec sudah diaktifkan di php.ini)
        $cmd = "ffmpeg -i " . escapeshellarg($webmFile) . " -ar 44100 -ac 1 " . escapeshellarg($wavFile) . " 2>&1";
        exec($cmd, $output, $return_var);

        if ($return_var === 0) {
            // Jika konversi sukses, hapus file mentah (.webm)
            unlink($webmFile); 
            // Kembalikan nama file sukses ke frontend
            echo $fileName . ".wav"; 
        } else {
            http_response_code(500);
            echo "Gagal konversi FFmpeg. Cek konfigurasi server.";
        }
    } else {
        http_response_code(500);
        echo "Gagal mengunggah file.";
    }
} else {
    http_response_code(400);
    echo "Request tidak valid.";
}
?>