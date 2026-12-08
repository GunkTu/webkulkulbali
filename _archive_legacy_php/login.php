<?php
session_start();
require_once 'auth.php';

// Jika sudah login, langsung lempar ke index.html
if (isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true) {
    header("Location: index.html");
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if ($_POST['password'] === $PASSWORD) {
        $_SESSION['logged_in'] = true;
        header("Location: index.html"); // <- Diarahkan ke index.html
        exit;
    } else {
        $error = 'Kata sandi salah!';
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>Login - Dataset Kulkul</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; background-color: #f4f7fe; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
        .login-card { background: white; padding: 40px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); width: 100%; max-width: 350px; text-align: center; box-sizing: border-box; }
        h2 { color: #2B3674; margin-top: 0; }
        input { width: 100%; padding: 15px; margin: 15px 0; border: 2px solid #E0E5F2; border-radius: 10px; font-size: 16px; box-sizing: border-box; outline: none; transition: 0.2s; }
        input:focus { border-color: #4318FF; }
        button { width: 100%; padding: 15px; background: #4318FF; color: white; border: none; border-radius: 10px; font-size: 16px; font-weight: bold; cursor: pointer; transition: 0.2s; }
        button:hover { background: #3311cc; }
        .error { color: #EE5D50; font-size: 14px; font-weight: 600; margin-bottom: 10px; }
    </style>
</head>
<body>
    <div class="login-card">
        <h2>🔒 Kulkul Dataset</h2>
        <p style="color: #A3AED0; font-size: 14px; margin-bottom: 20px;">Masukkan sandi untuk mengakses alat perekam.</p>
        
        <?php if($error): ?>
            <div class="error"><?php echo $error; ?></div>
        <?php endif; ?>

        <form method="POST">
            <input type="password" name="password" placeholder="Kata Sandi" required autofocus>
            <button type="submit">Masuk</button>
        </form>
    </div>
</body>
</html>