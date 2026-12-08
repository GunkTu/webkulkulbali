<?php
require_once 'auth.php'; // Proteksi keamanan

// Mencegah cache browser
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Cache-Control: post-check=0, pre-check=0", false);
header("Pragma: no-cache");

$baseDir = 'datasets/';
if (!file_exists($baseDir)) {
    mkdir($baseDir, 0777, true);
}

// Fungsi hapus folder rekursif
function deleteDirectory($dir) {
    if (!file_exists($dir)) return true;
    if (!is_dir($dir)) return unlink($dir);
    foreach (scandir($dir) as $item) {
        if ($item == '.' || $item == '..') continue;
        if (!deleteDirectory($dir . DIRECTORY_SEPARATOR . $item)) return false;
    }
    return rmdir($dir);
}

// === METHOD GET ===
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    
    // 1. Fitur DOWNLOAD SEMUA (ZIP flattened + Anti 502 Bad Gateway)
    if (isset($_GET['action']) && $_GET['action'] === 'download_all') {
        // Matikan limit waktu dan memori agar server kuat
        set_time_limit(0); 
        ini_set('memory_limit', '1024M'); 
        
        $zipFileName = 'Dataset_Kulkul_Bali.zip';
        $zipFilePath = sys_get_temp_dir() . '/' . $zipFileName;

        $zip = new ZipArchive();
        if ($zip->open($zipFilePath, ZipArchive::CREATE | ZipArchive::OVERWRITE) === TRUE) {
            
            // Buat 3 folder utama
            $zip->addEmptyDir('Ngayah');
            $zip->addEmptyDir('Bulus');
            $zip->addEmptyDir('Seda');

            if (file_exists($baseDir)) {
                $dirIterator = new RecursiveDirectoryIterator($baseDir, FilesystemIterator::SKIP_DOTS);
                $iterator = new RecursiveIteratorIterator($dirIterator);

                foreach ($iterator as $file) {
                    if (strtolower($file->getExtension()) === 'wav') {
                        $klasifikasi = basename(dirname($file->getPathname())); 
                        $fileName = $file->getFilename(); 
                        if (in_array($klasifikasi, ['Ngayah', 'Bulus', 'Seda'])) {
                            $zip->addFile($file->getPathname(), $klasifikasi . '/' . $fileName);
                        }
                    }
                }
            }
            $zip->close();

            // PENTING: Bersihkan buffer agar tidak corrupt
            while (ob_get_level()) {
                ob_end_clean();
            }

            // Set Header Download
            header('Content-Type: application/zip');
            header('Content-Disposition: attachment; filename="' . $zipFileName . '"');
            header('Content-Length: ' . filesize($zipFilePath));
            header('Cache-Control: max-age=0');
            header('Pragma: public');

            // PENTING: Kirim per chunk (1MB) agar tidak 502 Bad Gateway
            $handle = fopen($zipFilePath, 'rb');
            while (!feof($handle)) {
                echo fread($handle, 1024 * 1024); // 1 MB chunk
                ob_flush();
                flush();
            }
            
            // BAGIAN INI YANG SEBELUMNYA TERHAPUS
            fclose($handle);
            unlink($zipFilePath);
            exit;
        } else {
            http_response_code(500);
            die("Gagal membuat file ZIP.");
        }
    } // <--- INI ADALAH KURUNG KURAWAL YANG TADI HILANG
    // Akhir dari fitur download_all

    // 2. Menghitung total file .wav dan rincian foldernya
    if (isset($_GET['action']) && $_GET['action'] === 'get_total') {
        $data = ['total' => 0, 'Bulus' => 0, 'Ngayah' => 0, 'Seda' => 0];
        try {
            if (file_exists($baseDir)) {
                $dirIterator = new RecursiveDirectoryIterator($baseDir, FilesystemIterator::SKIP_DOTS);
                $iterator = new RecursiveIteratorIterator($dirIterator);
                foreach ($iterator as $file) {
                    if (strtolower($file->getExtension()) === 'wav') { 
                        $data['total']++; 
                        
                        // Cek file ini masuk kategori mana
                        $klasifikasi = basename(dirname($file->getPathname()));
                        if (isset($data[$klasifikasi])) {
                            $data[$klasifikasi]++;
                        }
                    }
                }
            }
        } catch (Exception $e) {}
        
        header('Content-Type: application/json'); 
        echo json_encode($data); 
        exit;
    }

    // 3. Ambil daftar file dalam folder
    if (isset($_GET['action']) && $_GET['action'] === 'get_files') {
        $path = $_GET['path'];
        $targetDir = $baseDir . $path;
        $files = [];
        if (strpos($path, '..') === false && file_exists($targetDir)) {
            foreach (glob($targetDir . "/*.wav") as $file) {
                $files[] = [
                    'name' => basename($file),
                    'path' => $file,
                    'size' => round(filesize($file) / 1024, 2) . ' KB',
                    'time' => filemtime($file)
                ];
            }
            usort($files, function($a, $b) { return $b['time'] - $a['time']; });
        }
        header('Content-Type: application/json'); echo json_encode($files); exit;
    }

    // 4. Struktur Folder
    $structure = [];
    $kotas = array_diff(scandir($baseDir), ['.', '..']);
    foreach ($kotas as $kota) {
        if (is_dir($baseDir . $kota)) {
            $structure[$kota] = [];
            $desas = array_diff(scandir($baseDir . $kota), ['.', '..']);
            foreach ($desas as $desa) {
                if (is_dir($baseDir . $kota . '/' . $desa)) {
                    $structure[$kota][$desa] = [];
                    $klasifikasis = array_diff(scandir($baseDir . $kota . '/' . $desa), ['.', '..']);
                    foreach ($klasifikasis as $klas) {
                        if (is_dir($baseDir . $kota . '/' . $desa . '/' . $klas)) {
                            $structure[$kota][$desa][] = $klas;
                        }
                    }
                }
            }
        }
    }
    header('Content-Type: application/json'); echo json_encode($structure); exit;
}

// === METHOD POST: Tambah & Hapus ===
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? 'add';
    
    if ($action === 'add') {
        $type = $_POST['type']; 
        $name = preg_replace('/[^a-zA-Z0-9_-]/', '', str_replace(' ', '_', $_POST['name']));
        if ($type === 'kota') { mkdir($baseDir . $name, 0777, true); } 
        else if ($type === 'desa') {
            $parentKota = $_POST['parentKota'];
            $desaPath = $baseDir . $parentKota . '/' . $name;
            mkdir($desaPath, 0777, true);
            mkdir($desaPath . '/Ngayah', 0777, true);
            mkdir($desaPath . '/Bulus', 0777, true);
            mkdir($desaPath . '/Seda', 0777, true);
        }
        echo "OK"; exit;
    }
    
    if ($action === 'delete') {
        $path = $_POST['path'];
        if (strpos($path, '..') === false) {
            $targetPath = $baseDir . $path;
            if (file_exists($targetPath)) { deleteDirectory($targetPath); echo "Deleted"; } 
            else { http_response_code(404); echo "Not found."; }
        } else { http_response_code(403); echo "Forbidden."; }
        exit;
    }
    
    if ($action === 'delete_file') {
        $filePath = $_POST['filepath'];
        if (strpos($filePath, '..') === false && file_exists($filePath)) {
            unlink($filePath); echo "Deleted";
        } else { http_response_code(403); }
        exit;
    }
}
?>