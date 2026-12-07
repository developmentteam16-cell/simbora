<?php
declare(strict_types=1);
require_once __DIR__.'/../src/api.php';
if(PHP_SAPI!=='cli'){fwrite(STDERR,"CLI only\n");exit(1);}
$email=strtolower(trim($argv[1]??''));$name=trim($argv[2]??'');$password=getenv('LANDCART_INITIAL_ADMIN_PASSWORD')?:'';
if(!filter_var($email,FILTER_VALIDATE_EMAIL)||$name===''||strlen($password)<14){fwrite(STDERR,"Usage: set LANDCART_INITIAL_ADMIN_PASSWORD to a 14+ character password, then run php create-admin.php admin@example.com 'Admin name'\n");exit(2);}
$s=db()->prepare('INSERT INTO admins(name,email,password_hash) VALUES(?,?,?)');$s->execute([$name,$email,password_hash($password,PASSWORD_DEFAULT)]);fwrite(STDOUT,"Admin created: $email\n");
