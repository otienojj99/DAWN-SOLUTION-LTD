<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>@yield('title') — Dawn Solutions</title>
    <style>
        *, *::before, *::after { box-sizing: border-box; }
        html, body {
            margin: 0; padding: 0;
            font-family: 'Instrument Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #F4F5F7;
            color: #2B2B2B;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
            line-height: 1.5;
        }
        a { color: inherit; text-decoration: none; }
        .wrap {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            background: #F4F5F7;
        }
        .header {
            background: #1E3A66;
            padding: 18px 24px;
            color: #fff;
        }
        .header-inner {
            max-width: 1200px;
            margin: 0 auto;
            display: flex;
            align-items: center;
            gap: 12px;
            font-weight: 700;
            font-size: 16px;
            letter-spacing: -0.01em;
        }
        .logo-mark {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            background: #FAB40A;
            color: #1E3A66;
            border-radius: 8px;
            font-weight: 800;
            font-size: 16px;
        }
        .main {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 48px 24px;
        }
        .card {
            width: 100%;
            max-width: 560px;
            background: #fff;
            border-radius: 16px;
            padding: 48px 40px;
            box-shadow: 0 10px 40px rgba(21, 43, 77, 0.08);
            text-align: center;
        }
        .code {
            font-size: 96px;
            font-weight: 800;
            line-height: 1;
            letter-spacing: -0.04em;
            background: linear-gradient(135deg, #1E3A66 0%, #325A96 100%);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            margin: 0 0 8px;
        }
        .title {
            font-size: 24px;
            font-weight: 700;
            color: #152B4D;
            margin: 0 0 12px;
            letter-spacing: -0.01em;
        }
        .description {
            font-size: 15px;
            color: #5B6470;
            margin: 0 0 32px;
            line-height: 1.6;
        }
        .actions {
            display: flex;
            gap: 12px;
            justify-content: center;
            flex-wrap: wrap;
            margin-bottom: 24px;
        }
        .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 12px 24px;
            border-radius: 10px;
            font-size: 14px;
            font-weight: 700;
            transition: all 0.2s ease;
            border: none;
            cursor: pointer;
        }
        .btn-primary {
            background: #325A96;
            color: #fff;
        }
        .btn-primary:hover {
            background: #1E3A66;
        }
        .btn-secondary {
            background: #F4F5F7;
            color: #152B4D;
            border: 1.5px solid #E4E7EC;
        }
        .btn-secondary:hover {
            border-color: #325A96;
            color: #325A96;
        }
        .btn-gold {
            background: #FAB40A;
            color: #152B4D;
        }
        .btn-gold:hover {
            background: #DE9E00;
        }
        .meta {
            padding-top: 24px;
            border-top: 1px solid #E4E7EC;
            font-size: 13px;
            color: #5B6470;
        }
        .meta strong {
            color: #152B4D;
            font-weight: 600;
        }
        .meta code {
            display: inline-block;
            padding: 2px 8px;
            background: #F4F5F7;
            border-radius: 4px;
            font-family: 'SF Mono', Monaco, Consolas, monospace;
            font-size: 12px;
            color: #1E3A66;
            border: 1px solid #E4E7EC;
        }
        .meta a {
            color: #325A96;
            font-weight: 600;
            border-bottom: 1px solid transparent;
            transition: border-color 0.15s;
        }
        .meta a:hover {
            border-bottom-color: #325A96;
        }
        .icon-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 64px;
            height: 64px;
            border-radius: 50%;
            background: #EAF0F9;
            color: #325A96;
            margin: 0 auto 20px;
        }
        @media (max-width: 640px) {
            .card { padding: 32px 24px; }
            .code { font-size: 72px; }
            .title { font-size: 20px; }
        }
        @media (prefers-color-scheme: dark) {
            .card { background: #fff; }
        }
    </style>
</head>
<body>
    <div class="wrap">
        <header class="header">
            <a href="/" class="header-inner">
                <span class="logo-mark">D</span>
                <span>Dawn Solutions</span>
            </a>
        </header>

        <main class="main">
            <div class="card">
                <div class="icon-badge">
                    @yield('icon')
                </div>
                <p class="code">@yield('code')</p>
                <h1 class="title">@yield('title')</h1>
                <p class="description">@yield('description')</p>

                <div class="actions">
                    @yield('actions')
                </div>

                @hasSection('meta')
                    <div class="meta">
                        @yield('meta')
                    </div>
                @endif
            </div>
        </main>
    </div>
</body>
</html>