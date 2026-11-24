@extends('errors.layout')

@section('code', '419')
@section('title', 'Session expired')
@section('description', 'Your session has timed out for security. Please refresh the page and try again.')

@section('icon')
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
@endsection

@section('actions')
    <button onclick="window.history.back()" class="btn btn-primary">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
        Refresh page
    </button>
    <a href="/" class="btn btn-secondary">Go home</a>
@endsection

@section('meta')
    If this keeps happening, <a href="mailto:support@dawnsolutions.co.ke">contact support</a>
@endsection