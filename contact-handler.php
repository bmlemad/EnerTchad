<?php
// Récepteur du formulaire de contact pour l'hébergement OVH (remplace Netlify Forms).
// Généré dans l'export par scripts/ovh/package.py : le destinataire est repris de
// contact.html au moment de l'export. Aucun message n'est conservé sur le serveur :
// si l'envoi échoue, la page affiche son message de secours (e-mail, WhatsApp).
declare(strict_types=1);

// Réouverture uniquement par une nouvelle révision explicitement validée.
const CONTACT_DELIVERY_ENABLED = false;
const RECIPIENT = 'contact@enertchad.com';
const RECEIPTS = ['fr' => '/contact-received', 'en' => '/contact-received-en', 'ar' => '/contact-received-ar'];
const FORMS = ['enertchad-contact-fr' => 'fr', 'enertchad-contact-en' => 'en', 'enertchad-contact-ar' => 'ar'];

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
header('Vary: Accept');

function refuse(int $code): void {
    http_response_code($code);
    header('Content-Type: text/plain; charset=utf-8');
    exit;
}

// Le client JS reçoit un accusé de prise en charge explicite, pas une preuve de livraison.
// Le formulaire HTML sans JS conserve sa redirection vers la page d'information.
function acknowledge(string $lang): void {
    if (stripos((string)($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json') !== false) {
        http_response_code(202);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['status' => 'accepted', 'deliveryConfirmed' => false], JSON_THROW_ON_ERROR);
        exit;
    }
    header('Location: ' . RECEIPTS[$lang], true, 303);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    refuse(405);
}
// Fermeture avant lecture de $_POST, rate-limit, stockage temporaire ou transport.
if (!CONTACT_DELIVERY_ENABLED) {
    http_response_code(503);
    if (stripos((string)($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json') !== false) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['status' => 'unavailable', 'deliveryConfirmed' => false], JSON_THROW_ON_ERROR);
    } else {
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Messagerie temporairement indisponible / Messaging temporarily unavailable / المراسلة غير متاحة مؤقتًا';
    }
    exit;
}
// Le formulaire autorise 5 000 caractères de message et 1 600 de précisions. Une fois encodé pour l'envoi, un caractère
// arabe ou accentué pèse 6 octets (12 au plus) : à 20 000 octets, un long message arabe ou accentué était refusé (413).
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 100000) {
    refuse(413);
}

$field = static function (string $name, int $max): string {
    $value = $_POST[$name] ?? '';
    if (!is_string($value)) {
        return '';
    }
    $value = trim(str_replace("\0", '', $value));
    return mb_substr($value, 0, $max, 'UTF-8');
};

// Limite de débit : 5 envois par adresse IP et par 10 minutes (empreinte de l'adresse, jamais l'adresse en clair).
$rateFile = sys_get_temp_dir() . '/enertchad-contact-' . hash('sha256', 'enertchad|' . ($_SERVER['REMOTE_ADDR'] ?? '')) . '.json';
$now = time();
$handle = @fopen($rateFile, 'c+');
if ($handle === false) {
    refuse(503);
}
if (!flock($handle, LOCK_EX)) {
    fclose($handle);
    refuse(503);
}
$hits = json_decode((string)stream_get_contents($handle), true);
$hits = array_values(array_filter(is_array($hits) ? $hits : [], static fn($t): bool => is_int($t) && $t > $now - 600));
if (count($hits) >= 5) {
    fclose($handle);
    header('Retry-After: 600');
    refuse(429);
}
$hits[] = $now;
$encoded = json_encode($hits);
rewind($handle);
if (!ftruncate($handle, 0) || fwrite($handle, $encoded) !== strlen($encoded) || !fflush($handle)) {
    fclose($handle);
    refuse(503);
}
fclose($handle);

$form = $field('form-name', 40);
$lang = FORMS[$form] ?? null;
if ($lang === null) {
    refuse(400);
}
// Champ piège : rempli uniquement par les robots. On répond comme un envoi réussi.
if ($field('website', 200) !== '') {
    acknowledge($lang);
}

// Mêmes longueurs que les champs du formulaire (maxlength) : rien de ce qu'il accepte n'est tronqué ici.
$name = $field('name', 120);
$email = $field('email', 254);
$type = $field('request_type', 80);
$organization = $field('organization', 200);
$message = $field('message', 5000);
$requirements = $field('requirements', 1600);
if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    refuse(422);
}

$oneLine = static fn(string $s): string => trim(preg_replace('/[\r\n\t]+/', ' ', $s) ?? '');
$subject = 'Contact site EnerTchad [' . strtoupper($lang) . '] — ' . $oneLine($type !== '' ? $type : 'demande');
$body = implode("\n", [
    'Nouveau message reçu par le formulaire de contact de enertchad.com.',
    '',
    'Langue : ' . strtoupper($lang),
    'Type de demande : ' . $oneLine($type),
    'Nom : ' . $oneLine($name),
    'Organisation : ' . $oneLine($organization),
    'E-mail : ' . $oneLine($email),
    'Date : ' . gmdate('Y-m-d H:i') . ' UTC',
    '',
    'Message :',
    $message,
    '',
    'Précisions sur le besoin / Requirement details :',
    $requirements !== '' ? $requirements : 'Non renseignées / Not provided',
    '',
    '— Répondre directement à ce courriel écrit à l’expéditeur.',
]);
$headers = [
    'Reply-To: ' . $oneLine($email),
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'MIME-Version: 1.0',
    'X-EnerTchad-Form: ' . $form,
];
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';

if (!function_exists('mail') || !mail(RECIPIENT, $encodedSubject, $body, implode("\r\n", $headers))) {
    refuse(502);
}
acknowledge($lang);
