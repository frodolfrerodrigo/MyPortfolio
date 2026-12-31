<?php
declare(strict_types=1);

/**
 * Direct PHP SMTP Contact Endpoint (OTP-style server-to-Gmail delivery)
 * ---------------------------------------------------------------------------
 * Validates all fields on the server and delivers directly via Gmail SMTP
 * (smtp.gmail.com) strictly to frodolfrerodrigolazo06@gmail.com — no redirect
 * to gmail.com and no external third-party form services required.
 */

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

function jsonResponse(int $status, bool $ok, string $message, array $extra = []): void {
    http_response_code($status);
    echo json_encode(array_merge([
        'success' => $ok,
        'message' => $message,
    ], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    jsonResponse(405, false, 'Method not allowed. Use POST.');
}

// Load server-side SMTP config
$configPath = __DIR__ . '/config/mail-config.php';
if (!file_exists($configPath)) {
    jsonResponse(500, false, 'Mail configuration file missing (config/mail-config.php).');
}
$config = require $configPath;

$smtpHost   = (string) ($config['smtp_host'] ?? 'smtp.gmail.com');
$smtpPort   = (int)    ($config['smtp_port'] ?? 465);
$smtpUser   = trim((string) ($config['smtp_user'] ?? 'frodolfrerodrigolazo06@gmail.com'));
$smtpPass   = preg_replace('/\s+/', '', (string) ($config['smtp_app_password'] ?? ''));
$toEmail    = 'frodolfrerodrigolazo06@gmail.com'; // Hardcoded recipient only
$senderName = (string) ($config['sender_name'] ?? 'Lazo Portfolio');

// Parse either JSON or form-encoded/multipart POST body
$raw = file_get_contents('php://input');
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
if (stripos($contentType, 'application/json') !== false && $raw) {
    $input = json_decode($raw, true);
    if (!is_array($input)) {
        jsonResponse(400, false, 'Invalid JSON request payload.');
    }
} else {
    $input = $_POST;
}

// Honeypot spam check (silently accept bots without emailing)
if (!empty($input['botcheck']) || !empty($input['_honey'])) {
    jsonResponse(200, true, 'Message received.');
}

// Clean & validate inputs strictly on the server
$cleanLine = static function ($v): string {
    return trim(preg_replace('/[\r\n]+/', ' ', (string) $v));
};

$name    = $cleanLine($input['name'] ?? '');
$email   = $cleanLine($input['email'] ?? '');
$subject = $cleanLine($input['subject'] ?? '');
$message = trim((string) ($input['message'] ?? ''));

$strLen = static function (string $s): int {
    return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s);
};

$errors = [];
if ($strLen($name) < 2 || $strLen($name) > 100) {
    $errors['name'] = 'Please enter your name (2–100 characters).';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $strLen($email) > 150) {
    $errors['email'] = 'Please enter a valid email address.';
}
if ($strLen($subject) < 3 || $strLen($subject) > 150) {
    $errors['subject'] = 'Please enter a subject (3–150 characters).';
}
if ($strLen($message) < 10 || $strLen($message) > 1000) {
    $errors['message'] = 'Please write a message between 10 and 1000 characters.';
}

if (!empty($errors)) {
    jsonResponse(422, false, 'Please fix the highlighted fields before sending.', ['errors' => $errors]);
}

// Ensure Gmail App Password is configured
if ($smtpPass === '' || stripos($smtpPass, 'PASTE_YOUR') !== false) {
    jsonResponse(
        503,
        false,
        'Gmail App Password is not set yet. Paste your 16-character Google App Password into config/mail-config.php.'
    );
}

if (!extension_loaded('openssl')) {
    jsonResponse(500, false, 'PHP OpenSSL extension is required in Laragon (enable extension=openssl in php.ini).');
}

// Lightweight per-IP cooldown (10 seconds) to prevent accidental double-sends/spam
$rateFile = sys_get_temp_dir() . '/lazo_contact_' . md5((string) ($_SERVER['REMOTE_ADDR'] ?? 'local')) . '.lock';
if (file_exists($rateFile) && (time() - filemtime($rateFile)) < 10) {
    jsonResponse(429, false, 'Please wait a few seconds before sending another message.');
}

// Build clean HTML email body (same style as automated OTP / transactional notifications)
$manilaTz  = new DateTimeZone('Asia/Manila');
$timestamp = (new DateTimeImmutable('now', $manilaTz))->format('M d, Y · h:i A \P\H\T');

$safeName    = htmlspecialchars($name, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeEmail   = htmlspecialchars($email, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeSubject = htmlspecialchars($subject, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$safeMessage = nl2br(htmlspecialchars($message, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'));

$htmlBody = <<<HTML
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#2563eb,#4f46e5);padding:22px 26px;color:#ffffff;">
      <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;opacity:0.85;">Lazo Portfolio Contact</div>
      <h2 style="margin:6px 0 0;font-size:20px;">{$safeSubject}</h2>
    </div>
    <div style="padding:24px 26px;">
      <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:14px;">
        <tr>
          <td style="padding:8px 0;color:#64748b;width:95px;"><strong>From:</strong></td>
          <td style="padding:8px 0;color:#0f172a;">{$safeName}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#64748b;"><strong>Email:</strong></td>
          <td style="padding:8px 0;"><a href="mailto:{$safeEmail}" style="color:#2563eb;">{$safeEmail}</a></td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#64748b;"><strong>Sent:</strong></td>
          <td style="padding:8px 0;color:#334155;">{$timestamp}</td>
        </tr>
      </table>
      <div style="padding:16px 18px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:14px;line-height:1.65;color:#1e293b;">
        {$safeMessage}
      </div>
      <p style="margin:18px 0 0;font-size:12px;color:#64748b;">
        Hit <strong>Reply</strong> in Gmail to respond directly to {$safeName} ({$safeEmail}).
      </p>
    </div>
  </div>
</body>
</html>
HTML;

/**
 * Pure PHP SMTP TLS Client (Zero Composer / external library dependencies)
 */
function smtpRead($socket): array {
    $response = '';
    while (($line = fgets($socket, 515)) !== false) {
        $response .= $line;
        if (strlen($line) >= 4 && $line[3] === ' ') {
            break;
        }
    }
    return [(int) substr($response, 0, 3), trim($response)];
}

function smtpCommand($socket, string $command, array $expectedCodes): array {
    fwrite($socket, $command . "\r\n");
    [$code, $resp] = smtpRead($socket);
    if (!in_array($code, $expectedCodes, true)) {
        throw new RuntimeException($resp !== '' ? $resp : ('Unexpected SMTP code ' . $code), $code);
    }
    return [$code, $resp];
}

function sendViaGmailSmtp(
    string $host,
    int $port,
    string $user,
    string $pass,
    string $toEmail,
    string $senderName,
    string $replyName,
    string $replyEmail,
    string $subject,
    string $htmlBody
): void {
    $caFile = ini_get('openssl.cafile') ?: ini_get('curl.cainfo');
    if (!$caFile && file_exists('C:/laragon/etc/ssl/cacert.pem')) {
        $caFile = 'C:/laragon/etc/ssl/cacert.pem';
    }

    $sslOpts = [
        'verify_peer'      => (bool) ($caFile && file_exists($caFile)),
        'verify_peer_name' => (bool) ($caFile && file_exists($caFile)),
        'allow_self_signed' => !($caFile && file_exists($caFile)),
    ];
    if ($caFile && file_exists($caFile)) {
        $sslOpts['cafile'] = $caFile;
    }

    $context = stream_context_create(['ssl' => $sslOpts]);
    $scheme  = ($port === 465) ? 'ssl://' : 'tcp://';

    $socket = @stream_socket_client(
        $scheme . $host . ':' . $port,
        $errno,
        $errstr,
        15,
        STREAM_CLIENT_CONNECT,
        $context
    );

    if (!$socket) {
        throw new RuntimeException("Unable to connect to {$host}:{$port} ({$errstr})", (int) $errno);
    }

    stream_set_timeout($socket, 15);

    try {
        [$code, $resp] = smtpRead($socket);
        if ($code !== 220) {
            throw new RuntimeException('SMTP greeting failed: ' . $resp, $code);
        }

        smtpCommand($socket, 'EHLO localhost', [250]);

        // Upgrade to TLS when using port 587
        if ($port !== 465) {
            smtpCommand($socket, 'STARTTLS', [220]);
            $crypto = STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
            if (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT')) {
                $crypto |= STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT;
            }
            if (!@stream_socket_enable_crypto($socket, true, $crypto)) {
                throw new RuntimeException('STARTTLS handshake failed.');
            }
            smtpCommand($socket, 'EHLO localhost', [250]);
        }

        // Authenticate with Gmail SMTP
        smtpCommand($socket, 'AUTH LOGIN', [334]);
        smtpCommand($socket, base64_encode($user), [334]);
        smtpCommand($socket, base64_encode($pass), [235]);

        // Envelope (strictly locked to frodolfrerodrigolazo06@gmail.com)
        smtpCommand($socket, 'MAIL FROM:<' . $user . '>', [250]);
        smtpCommand($socket, 'RCPT TO:<' . $toEmail . '>', [250, 251]);
        smtpCommand($socket, 'DATA', [354]);

        $encodedSubject   = '=?UTF-8?B?' . base64_encode('[Portfolio] ' . $subject) . '?=';
        $encodedSender    = '=?UTF-8?B?' . base64_encode($senderName) . '?=';
        $encodedReplyName = '=?UTF-8?B?' . base64_encode($replyName) . '?=';
        $dateHeader       = date('r');
        $messageId        = '<' . bin2hex(random_bytes(12)) . '@lazo.portfolio>';

        $headers = [
            'Date: ' . $dateHeader,
            'Message-ID: ' . $messageId,
            'From: ' . $encodedSender . ' <' . $user . '>',
            'To: Frodolfre Rodrigo Lazo V <' . $toEmail . '>',
            'Reply-To: ' . $encodedReplyName . ' <' . $replyEmail . '>',
            'Subject: ' . $encodedSubject,
            'MIME-Version: 1.0',
            'Content-Type: text/html; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
        ];

        $payload = implode("\r\n", $headers) . "\r\n\r\n" . chunk_split(base64_encode($htmlBody));
        fwrite($socket, $payload . "\r\n.\r\n");

        [$dataCode, $dataResp] = smtpRead($socket);
        if ($dataCode !== 250) {
            throw new RuntimeException('Email rejected by SMTP server: ' . $dataResp, $dataCode);
        }

        @smtpCommand($socket, 'QUIT', [221]);
    } finally {
        fclose($socket);
    }
}

try {
    sendViaGmailSmtp(
        $smtpHost,
        $smtpPort,
        $smtpUser,
        $smtpPass,
        $toEmail,
        $senderName,
        $name,
        $email,
        $subject,
        $htmlBody
    );

    @touch($rateFile);
    jsonResponse(200, true, 'Message sent directly to ' . $toEmail . '!');
} catch (Throwable $e) {
    $code = (int) $e->getCode();
    if ($code === 535 || stripos($e->getMessage(), 'Username and Password not accepted') !== false) {
        jsonResponse(
            401,
            false,
            'Gmail SMTP login rejected. Make sure config/mail-config.php uses a 16-character Google App Password (with 2-Step Verification enabled), not your normal Gmail password.'
        );
    }

    // Automatic fallback to port 587 STARTTLS if port 465 failed to connect
    if ($smtpPort === 465) {
        try {
            sendViaGmailSmtp(
                $smtpHost,
                587,
                $smtpUser,
                $smtpPass,
                $toEmail,
                $senderName,
                $name,
                $email,
                $subject,
                $htmlBody
            );
            @touch($rateFile);
            jsonResponse(200, true, 'Message sent directly to ' . $toEmail . '!');
        } catch (Throwable $e2) {
            jsonResponse(502, false, 'SMTP delivery failed: ' . $e2->getMessage());
        }
    }

    jsonResponse(502, false, 'SMTP delivery failed: ' . $e->getMessage());
}
