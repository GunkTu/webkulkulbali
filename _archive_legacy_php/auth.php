<?php
session_start();

// ==========================================
// UBAH PASSWORD KAMU DI SINI
$PASSWORD = 'kulkulbali2026'; 
// ==========================================

// Jika index.html mengecek status login via JavaScript
if (isset($_GET['check'])) {
    header('Content-Type: application/json');
    if (isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true) {
        echo json_encode(['status' => 'ok']);
    } else {
        echo json_encode(['status' => 'unauthorized']);
    }
    exit;
}

// Perlindungan mutlak untuk file backend (api.php & save.php)
$currentPage = basename($_SERVER['PHP_SELF']);
if ($currentPage !== 'login.php' && $currentPage !== 'logout.php') {
    if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
        http_response_code(401);
        die("Akses Ditolak. Silakan login terlebih dahulu.");
    }
}
?>