<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Admin Panel Path
    |--------------------------------------------------------------------------
    |
    | All admin routes are prefixed with this value. Changing it here (or in
    | .env via ADMIN_PATH) hides the entire admin surface from automated
    | scanners looking for /admin, /administrator, /login, etc.
    |
    | Requirements for a good value:
    |  - No dictionary words
    |  - Not guessable from your company name
    |  - At least 12 characters
    |  - Rotated if compromised (session unaffected — only URL changes)
    |
    */
    'path' => env('ADMIN_PATH', 'admin'),

    /*
    |--------------------------------------------------------------------------
    | Admin Login Branding
    |--------------------------------------------------------------------------
    */
    'login_title'       => 'Dawn Solutions — Staff Portal',
    'login_description' => 'Sign in with your administrator credentials.',

    /*
    |--------------------------------------------------------------------------
    | Optional: IP Allowlist
    |--------------------------------------------------------------------------
    |
    | Comma-separated list of IP addresses allowed to access admin routes.
    | Leave empty to allow all IPs. Set this in production if your team
    | works from a fixed office IP or VPN.
    |
    */
    'allowed_ips' => env('ADMIN_ALLOWED_IPS', ''),
];