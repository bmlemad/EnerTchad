<?php
// Salle de données investisseurs d'EnerTchad (17 décembre 2026, accord du DG : espace protégé sur l'hébergement OVH,
// accès donné par le DG seul, investisseur par investisseur, après accord de confidentialité).
//
// Publiée à /salle-de-donnees (règle de réécriture dans .htaccess, scripts/ovh/package.py). Tout ce qui est privé vit
// HORS du dossier servi (www-git), dans ../dataroom-private :
//   admin.hash      empreinte du mot de passe administrateur (déposée par la mise en ligne depuis le secret GitHub
//                   DATAROOM_ADMIN_PASSWORD, saisi par le DG lui-même) ;
//   acces.json      codes d'accès des investisseurs (empreintes seulement, jamais le code en clair) ;
//   docs/           documents déposés par le DG depuis la page d'administration ;
//   journal.csv     qui a ouvert la salle et quel document, quand, depuis quelle adresse ;
//   tentatives.json échecs de connexion par adresse (blocage 15 minutes après 5 échecs).
// Le dépôt Git ne contient ni document, ni code, ni empreinte.
declare(strict_types=1);

// Fermeture explicite : seule une révision validée séparément peut ouvrir la salle.
const DATAROOM_ENABLED = false;
const PRIV = __DIR__ . '/../dataroom-private';
const SESSION_TTL = 7200;            // 2 heures d'inactivité au plus
const MAX_FAILS = 5;
const FAIL_WINDOW = 900;             // 15 minutes
const MAX_UPLOAD = 50 * 1024 * 1024; // 50 Mo par document
const ALLOWED_EXT = ['pdf' => 'application/pdf', 'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'zip' => 'application/zip',
    'csv' => 'text/csv'];

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");

// ---------- stockage privé ----------
function priv(string $name): string { return PRIV . '/' . $name; }

function read_json(string $name, $default) {
    $f = priv($name);
    if (!is_file($f)) return $default;
    $data = json_decode((string)file_get_contents($f), true);
    return is_array($data) ? $data : $default;
}

function write_json(string $name, array $data): void {
    $f = priv($name);
    $tmp = $f . '.' . bin2hex(random_bytes(6)) . '.tmp';
    file_put_contents($tmp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    @chmod($tmp, 0600);
    rename($tmp, $f);
}

function client_ip(): string { return (string)($_SERVER['REMOTE_ADDR'] ?? ''); }

function journal(string $who, string $action, string $detail = ''): void {
    // Pas de retour à la ligne ni de guillemet ; une cellule qui commencerait par = + - @ est neutralisée (tableur).
    $clean = static function (string $v): string {
        $v = str_replace(["\r", "\n", '"'], [' ', ' ', "'"], $v);
        return preg_match('/^[=+\-@\t]/', $v) ? "'" . $v : $v;
    };
    $line = sprintf("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"\n", gmdate('Y-m-d\TH:i:s\Z'), $clean($who), $clean($action),
        $clean($detail), $clean(client_ip()));
    $f = priv('journal.csv');
    $new = !is_file($f);
    file_put_contents($f, ($new ? "\"date_utc\",\"qui\",\"action\",\"detail\",\"adresse\"\n" : '') . $line, FILE_APPEND | LOCK_EX);
    if ($new) @chmod($f, 0600);
}

// ---------- limitation des tentatives ----------
function blocked(): bool {
    $t = read_json('tentatives.json', []);
    $ip = client_ip(); $now = time();
    $recent = array_values(array_filter($t[$ip] ?? [], static fn($ts) => $ts > $now - FAIL_WINDOW));
    return count($recent) >= MAX_FAILS;
}

function record_fail(): void {
    $t = read_json('tentatives.json', []);
    $ip = client_ip(); $now = time();
    foreach ($t as $k => $list) {
        $t[$k] = array_values(array_filter($list, static fn($ts) => $ts > $now - FAIL_WINDOW));
        if (!$t[$k]) unset($t[$k]);
    }
    $t[$ip][] = $now;
    write_json('tentatives.json', $t);
}

// ---------- session ----------
function start_session(): void {
    session_name('et_dr');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
    session_start();
    $now = time();
    if (isset($_SESSION['seen']) && $_SESSION['seen'] < $now - SESSION_TTL) { $_SESSION = []; session_regenerate_id(true); }
    $_SESSION['seen'] = $now;
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

function check_csrf(): void {
    if (!hash_equals((string)($_SESSION['csrf'] ?? ''), (string)($_POST['csrf'] ?? ''))) { http_response_code(400); exit('Requête refusée.'); }
}

function investor(): ?array {
    $id = $_SESSION['inv'] ?? null;
    if (!is_string($id)) return null;
    foreach (read_json('acces.json', []) as $a) {
        if (($a['id'] ?? '') === $id && empty($a['revoque']) && ($a['expire'] ?? '') >= gmdate('Y-m-d')) return $a;
    }
    unset($_SESSION['inv']);
    return null;
}

function is_admin(): bool { return !empty($_SESSION['admin']); }

// ---------- documents ----------
function docs(): array {
    $dir = priv('docs');
    if (!is_dir($dir)) return [];
    $out = [];
    foreach (scandir($dir) ?: [] as $n) {
        if (valid_name($n) && is_file("$dir/$n")) $out[] = ['nom' => $n, 'taille' => filesize("$dir/$n"), 'date' => filemtime("$dir/$n")];
    }
    usort($out, static fn($a, $b) => strcmp($a['nom'], $b['nom']));
    return $out;
}

function valid_name(string $n): bool {
    if (!preg_match('/^[A-Za-z0-9][A-Za-z0-9 ._()-]{0,119}$/', $n) || str_contains($n, '..')) return false;
    return isset(ALLOWED_EXT[strtolower(pathinfo($n, PATHINFO_EXTENSION))]);
}

function clean_upload_name(string $n): string {
    $n = basename(str_replace('\\', '/', $n));
    if (function_exists('iconv')) { $t = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $n); if ($t !== false) $n = $t; }
    $n = preg_replace('/[^A-Za-z0-9 ._()-]+/', '_', $n) ?? '';
    $n = preg_replace('/\.{2,}/', '.', $n) ?? '';
    return ltrim(substr($n, 0, 120), ' ._-');
}

// ---------- codes d'accès ----------
function new_code(): string {
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    $c = '';
    for ($i = 0; $i < 20; $i++) $c .= $alphabet[random_int(0, strlen($alphabet) - 1)];
    return implode('-', str_split($c, 5));
}

function norm_code(string $c): string { return strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $c) ?? ''); }

// ---------- rendu ----------
function h(string $v): string { return htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

function size(int $b): string { return $b >= 1048576 ? number_format($b / 1048576, 1, ',', ' ') . ' Mo' : max(1, (int)round($b / 1024)) . ' Ko'; }

function page(string $title, string $body): void {
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<meta name="robots" content="noindex,nofollow"><title>' . h($title) . ' | EnerTchad</title><style>'
        . 'body{margin:0;font:16px/1.55 system-ui,-apple-system,Segoe UI,sans-serif;color:#0A1A2F;background:#fff}'
        . 'main{max-width:880px;margin:0 auto;padding:40px 20px}h1{font-size:28px;margin:0 0 6px}h2{font-size:20px;margin:32px 0 10px}'
        . '.k{color:#7A5A12;font-size:12px;letter-spacing:.12em;text-transform:uppercase;margin:0 0 8px}'
        . 'form{margin:12px 0}label{display:block;font-size:14px;margin:10px 0 4px}'
        . 'input[type=text],input[type=password],input[type=email],input[type=number],input[type=date]{width:100%;max-width:420px;padding:10px;border:1px solid #9aa5b4;border-radius:8px;font:inherit}'
        . 'button{margin-top:12px;padding:10px 18px;border:0;border-radius:8px;background:#0A1A2F;color:#fff;font:inherit;cursor:pointer}'
        . 'button.l{background:none;color:#0B57A4;padding:0;margin:0;text-decoration:underline}'
        . 'table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:8px;border-bottom:1px solid #e3e7ed;vertical-align:top}'
        . '.msg{padding:12px 14px;border-radius:8px;background:#f2f5f9;margin:12px 0}.err{background:#fdecec}.code{font:600 20px/1.4 ui-monospace,monospace;letter-spacing:.06em}'
        . 'small{color:#4a5668}a{color:#0B57A4}</style></head><body><main>' . $body . '</main></body></html>';
    exit;
}

function csrf_field(): string { return '<input type="hidden" name="csrf" value="' . h((string)$_SESSION['csrf']) . '">'; }

// ---------- traitement ----------
if (!DATAROOM_ENABLED || !is_dir(PRIV)) { http_response_code(503); page('Salle de données', '<p class="k">EnerTchad</p><h1>Salle de données</h1><p class="msg">La salle de données n’est pas encore ouverte.</p>'); }
start_session();
if (!is_dir(priv('docs'))) @mkdir(priv('docs'), 0700, true);

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = (string)($_POST['action'] ?? $_GET['action'] ?? '');
$notice = '';

if ($method === 'POST') {
    if ($action === 'login') {
        if (blocked()) { http_response_code(429); $notice = '<p class="msg err">Trop de tentatives. Réessayez dans 15 minutes.</p>'; }
        else {
            $code = norm_code((string)($_POST['code'] ?? ''));
            $found = null;
            if (strlen($code) === 20) {
                foreach (read_json('acces.json', []) as $a) {
                    if (empty($a['revoque']) && ($a['expire'] ?? '') >= gmdate('Y-m-d') && password_verify($code, (string)($a['hash'] ?? ''))) { $found = $a; break; }
                }
            }
            if ($found) {
                session_regenerate_id(true);
                $_SESSION['inv'] = $found['id']; unset($_SESSION['admin']);
                $_SESSION['csrf'] = bin2hex(random_bytes(32));
                journal($found['id'] . ' ' . $found['nom'], 'connexion');
                header('Location: /salle-de-donnees', true, 303); exit;
            }
            record_fail(); journal('?', 'échec de connexion');
            $notice = '<p class="msg err">Code non reconnu, expiré ou révoqué.</p>';
        }
    } elseif ($action === 'admin-login') {
        $hashFile = priv('admin.hash');
        if (blocked()) { http_response_code(429); $notice = '<p class="msg err">Trop de tentatives. Réessayez dans 15 minutes.</p>'; }
        elseif (is_file($hashFile) && password_verify((string)($_POST['motdepasse'] ?? ''), trim((string)file_get_contents($hashFile)))) {
            session_regenerate_id(true);
            $_SESSION['admin'] = true; unset($_SESSION['inv']);
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
            journal('administrateur', 'connexion');
            header('Location: /salle-de-donnees?action=admin', true, 303); exit;
        } else { record_fail(); journal('?', 'échec de connexion administrateur'); $notice = '<p class="msg err">Mot de passe non reconnu.</p>'; }
    } else {
        check_csrf();
        if ($action === 'logout') { $_SESSION = []; session_regenerate_id(true); header('Location: /salle-de-donnees', true, 303); exit; }
        if (!is_admin()) { http_response_code(403); exit('Accès refusé.'); }
        if ($action === 'create') {
            $nom = trim((string)($_POST['nom'] ?? ''));
            $email = trim((string)($_POST['email'] ?? ''));
            $jours = max(1, min(365, (int)($_POST['jours'] ?? 30)));
            if ($nom === '' || mb_strlen($nom) > 120 || mb_strlen($email) > 160) { $notice = '<p class="msg err">Nom requis (120 caractères au plus).</p>'; }
            else {
                $code = new_code();
                $list = read_json('acces.json', []);
                $id = 'inv-' . bin2hex(random_bytes(4));
                $list[] = ['id' => $id, 'nom' => $nom, 'email' => $email, 'hash' => password_hash(norm_code($code), PASSWORD_DEFAULT),
                    'cree' => gmdate('Y-m-d'), 'expire' => gmdate('Y-m-d', time() + 86400 * $jours), 'revoque' => false];
                write_json('acces.json', $list);
                journal('administrateur', 'accès créé', "$id $nom");
                $notice = '<div class="msg"><p>Code d’accès pour <b>' . h($nom) . '</b>, valable ' . $jours . ' jours. Il ne sera plus affiché : copiez-le maintenant et transmettez-le par un canal sûr.</p><p class="code">' . h($code) . '</p></div>';
            }
        } elseif ($action === 'revoke') {
            $id = (string)($_POST['id'] ?? '');
            $list = read_json('acces.json', []);
            foreach ($list as &$a) if (($a['id'] ?? '') === $id) { $a['revoque'] = true; journal('administrateur', 'accès révoqué', $id . ' ' . ($a['nom'] ?? '')); }
            unset($a);
            write_json('acces.json', $list);
            $notice = '<p class="msg">Accès révoqué.</p>';
        } elseif ($action === 'upload') {
            $f = $_FILES['doc'] ?? null;
            $name = is_array($f) ? clean_upload_name((string)$f['name']) : '';
            if (!is_array($f) || ($f['error'] ?? 1) !== UPLOAD_ERR_OK || !is_uploaded_file((string)$f['tmp_name'])) $notice = '<p class="msg err">Envoi échoué.</p>';
            elseif ((int)$f['size'] > MAX_UPLOAD) $notice = '<p class="msg err">Document trop lourd (50 Mo au plus).</p>';
            elseif (!valid_name($name)) $notice = '<p class="msg err">Format refusé : PDF, XLSX, DOCX, PPTX, ZIP ou CSV seulement.</p>';
            elseif (!move_uploaded_file((string)$f['tmp_name'], priv('docs') . '/' . $name)) $notice = '<p class="msg err">Enregistrement impossible.</p>';
            else { @chmod(priv('docs') . '/' . $name, 0600); journal('administrateur', 'document déposé', $name); $notice = '<p class="msg">Document déposé : ' . h($name) . '</p>'; }
        } elseif ($action === 'delete') {
            $name = (string)($_POST['nom'] ?? '');
            if (valid_name($name) && is_file(priv('docs') . '/' . $name) && unlink(priv('docs') . '/' . $name)) { journal('administrateur', 'document retiré', $name); $notice = '<p class="msg">Document retiré.</p>'; }
            else $notice = '<p class="msg err">Document introuvable.</p>';
        }
        if ($notice === '') { header('Location: /salle-de-donnees?action=admin', true, 303); exit; }
        $action = 'admin';
    }
}

// Téléchargement (investisseur ou administrateur)
if ($method === 'GET' && isset($_GET['doc'])) {
    $inv = investor();
    if (!$inv && !is_admin()) { http_response_code(403); page('Salle de données', '<p class="msg err">Session expirée. <a href="/salle-de-donnees">Se reconnecter</a>.</p>'); }
    $name = (string)$_GET['doc'];
    $path = priv('docs') . '/' . $name;
    if (!valid_name($name) || !is_file($path)) { http_response_code(404); page('Salle de données', '<p class="msg err">Document introuvable.</p>'); }
    journal($inv ? $inv['id'] . ' ' . $inv['nom'] : 'administrateur', 'document ouvert', $name);
    $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
    header('Content-Type: ' . ALLOWED_EXT[$ext]);
    header('Content-Length: ' . (string)filesize($path));
    header('Content-Disposition: ' . ($ext === 'pdf' ? 'inline' : 'attachment') . '; filename="' . $name . '"');
    readfile($path);
    exit;
}

$logout = '<form method="post" action="/salle-de-donnees"><input type="hidden" name="action" value="logout">' . csrf_field() . '<button class="l" type="submit">Se déconnecter</button></form>';

if (is_admin()) {
    $rows = '';
    foreach (docs() as $d) {
        $rows .= '<tr><td><a href="/salle-de-donnees?doc=' . rawurlencode($d['nom']) . '">' . h($d['nom']) . '</a></td><td>' . size((int)$d['taille']) . '</td><td>'
            . '<form method="post" action="/salle-de-donnees"><input type="hidden" name="action" value="delete"><input type="hidden" name="nom" value="' . h($d['nom']) . '">' . csrf_field() . '<button class="l" type="submit">Retirer</button></form></td></tr>';
    }
    $acc = '';
    foreach (array_reverse(read_json('acces.json', [])) as $a) {
        $state = !empty($a['revoque']) ? 'révoqué' : (($a['expire'] ?? '') < gmdate('Y-m-d') ? 'expiré' : 'actif jusqu’au ' . h((string)$a['expire']));
        $acc .= '<tr><td>' . h((string)$a['nom']) . '<br><small>' . h((string)($a['email'] ?? '')) . '</small></td><td>' . $state . '</td><td>'
            . (empty($a['revoque']) ? '<form method="post" action="/salle-de-donnees"><input type="hidden" name="action" value="revoke"><input type="hidden" name="id" value="' . h((string)$a['id']) . '">' . csrf_field() . '<button class="l" type="submit">Révoquer</button></form>' : '') . '</td></tr>';
    }
    $log = '';
    $jf = priv('journal.csv');
    if (is_file($jf)) {
        $lines = array_slice(file($jf, FILE_IGNORE_NEW_LINES) ?: [], 1);
        foreach (array_reverse(array_slice($lines, -40)) as $l) {
            $c = str_getcsv($l);
            $log .= '<tr><td><small>' . h((string)($c[0] ?? '')) . '</small></td><td>' . h((string)($c[1] ?? '')) . '</td><td>' . h((string)($c[2] ?? '')) . '</td><td>' . h((string)($c[3] ?? '')) . '</td></tr>';
        }
    }
    page('Administration de la salle de données', '<p class="k">EnerTchad · administration</p><h1>Salle de données</h1>' . $notice . $logout
        . '<h2>Documents</h2>' . ($rows ? '<table><tr><th>Document</th><th>Poids</th><th></th></tr>' . $rows . '</table>' : '<p>Aucun document.</p>')
        . '<form method="post" action="/salle-de-donnees" enctype="multipart/form-data"><input type="hidden" name="action" value="upload">' . csrf_field()
        . '<label for="doc">Déposer un document (PDF, XLSX, DOCX, PPTX, ZIP, CSV ; 50 Mo au plus)</label><input id="doc" type="file" name="doc" required><br><button type="submit">Déposer</button></form>'
        . '<h2>Accès investisseurs</h2>' . ($acc ? '<table><tr><th>Investisseur</th><th>État</th><th></th></tr>' . $acc . '</table>' : '<p>Aucun accès.</p>')
        . '<form method="post" action="/salle-de-donnees"><input type="hidden" name="action" value="create">' . csrf_field()
        . '<label for="nom">Investisseur (nom et société)</label><input id="nom" type="text" name="nom" maxlength="120" required>'
        . '<label for="email">E-mail (pour mémoire)</label><input id="email" type="email" name="email" maxlength="160">'
        . '<label for="jours">Durée de validité (jours)</label><input id="jours" type="number" name="jours" min="1" max="365" value="30">'
        . '<br><button type="submit">Créer un code d’accès</button></form>'
        . '<h2>Journal (40 dernières lignes)</h2>' . ($log ? '<table><tr><th>Date (UTC)</th><th>Qui</th><th>Action</th><th>Détail</th></tr>' . $log . '</table>' : '<p>Vide.</p>'));
}

$inv = investor();
if ($inv) {
    $rows = '';
    foreach (docs() as $d) $rows .= '<tr><td><a href="/salle-de-donnees?doc=' . rawurlencode($d['nom']) . '">' . h($d['nom']) . '</a></td><td>' . size((int)$d['taille']) . '</td><td>' . gmdate('d/m/Y', (int)$d['date']) . '</td></tr>';
    page('Salle de données', '<p class="k">EnerTchad · salle de données</p><h1>Bienvenue, ' . h((string)$inv['nom']) . '</h1>'
        . '<p>Documents confidentiels, remis dans le cadre de votre accord de confidentialité avec EnerTchad. Chaque consultation est enregistrée. Accès valable jusqu’au ' . h((string)$inv['expire']) . '.</p>'
        . $logout . '<h2>Documents</h2>' . ($rows ? '<table><tr><th>Document</th><th>Poids</th><th>Déposé le</th></tr>' . $rows . '</table>' : '<p>Aucun document pour le moment.</p>'));
}

if ($action === 'admin') {
    page('Administration de la salle de données', '<p class="k">EnerTchad · administration</p><h1>Salle de données</h1>' . $notice
        . (is_file(priv('admin.hash')) ? '<form method="post" action="/salle-de-donnees"><input type="hidden" name="action" value="admin-login"><label for="mdp">Mot de passe administrateur</label><input id="mdp" type="password" name="motdepasse" autocomplete="current-password" required><br><button type="submit">Entrer</button></form>'
            : '<p class="msg">Administration non configurée : le secret GitHub DATAROOM_ADMIN_PASSWORD n’est pas encore saisi.</p>'));
}

page('Salle de données', '<p class="k">EnerTchad · investisseurs</p><h1>Salle de données</h1>'
    . '<p>Espace réservé aux investisseurs qualifiés ayant signé un accord de confidentialité avec EnerTchad. L’accès est donné sur invitation.</p>' . $notice
    . '<form method="post" action="/salle-de-donnees"><input type="hidden" name="action" value="login"><label for="code">Code d’accès</label>'
    . '<input id="code" type="text" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" required placeholder="XXXXX-XXXXX-XXXXX-XXXXX"><br><button type="submit">Ouvrir la salle</button></form>'
    . '<p><small>Pas de code ? Écrivez à <a href="mailto:invest@enertchad.com">invest@enertchad.com</a>.</small></p>');
