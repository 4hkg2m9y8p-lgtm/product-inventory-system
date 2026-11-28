<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

abstract class Controller
{
    protected function isAdmin(Request $request): bool
    {
        $user = $request->user();

        return $user instanceof User && $user->isAdmin();
    }
}