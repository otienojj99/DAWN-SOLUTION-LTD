<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SetTeamUrlDefaults;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            SetTeamUrlDefaults::class,
        ]);

         $middleware->alias([
        'admin' => \App\Http\Middleware\EnsureIsAdmin::class,
    ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $exceptions->render(function (\Throwable $e, \Illuminate\Http\Request $request) {
        // Only customize in production — dev still shows Ignition
        if (config('app.debug')) {
            return null;
        }

        // Only handle server errors (500-599)
        if (!($e instanceof \Symfony\Component\HttpKernel\Exception\HttpExceptionInterface)
            && !($e instanceof \Error)) {
            // Not a "real" server error we want to give a reference
        }

        $status = $e instanceof \Symfony\Component\HttpKernel\Exception\HttpExceptionInterface
            ? $e->getStatusCode()
            : 500;

        if ($status < 500) {
            return null;   // Let other handlers deal with 4xx
        }

        // Generate a reference ID
        $reference = (string) \Illuminate\Support\Str::uuid();

        // Log with the reference so support can find it
        \Illuminate\Support\Facades\Log::error('Application error', [
            'reference' => $reference,
            'message'   => $e->getMessage(),
            'status'    => $status,
            'file'      => $e->getFile(),
            'line'      => $e->getLine(),
            'url'       => $request->fullUrl(),
            'ip'        => $request->ip(),
        ]);

        // Render the 500 page with the reference
        return response()->view('errors.500', ['reference' => $reference], $status);
    });
    })->create();
