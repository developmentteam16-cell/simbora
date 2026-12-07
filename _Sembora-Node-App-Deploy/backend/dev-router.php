<?php
declare(strict_types=1);

// Router for PHP's built-in server during local development.
$requested = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$staticFile = __DIR__.'/public'.$requested;
if ($requested !== '/api' && is_file($staticFile)) return false;
require __DIR__.'/public/index.php';
