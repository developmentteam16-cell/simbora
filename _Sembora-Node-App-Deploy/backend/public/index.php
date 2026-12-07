<?php
declare(strict_types=1);
require_once __DIR__ . '/../src/api.php';
try { dispatch(); } catch (Throwable $e) { error_log((string)$e); json(['error'=>'Internal server error'],500); }
