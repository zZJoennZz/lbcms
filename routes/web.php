<?php

use Illuminate\\Support\\Facades\\Route;

Route::view('/', 'index');

Route::view('/{path}', 'index')
    ->where('path', '^(?!api(?:/|$)).*');
