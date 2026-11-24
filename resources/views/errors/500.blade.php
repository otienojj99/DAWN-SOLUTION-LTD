@extends('errors.layout')

@section('code', '500')
@section('title', 'Something went wrong')
@section('description', "We're sorry — something broke on our side. Our team has been notified and is looking into it.")

@section('icon')
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
        <line x1="12" x2="12" y1="9" y2="13"></line>
        <line x1="12" x2="12.01" y1="17" y2="17"></line>
    </svg>
@endsection

@section('actions')
    <a href="/" class="btn btn-primary">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        Go home
    </a>
    <button onclick="window.location.reload()" class="btn btn-secondary">
        Try again
    </button>
@endsection

@if(isset($reference))
    @section('meta')
        Reference: <code>{{ $reference }}</code>
        <br>
        <span style="font-size: 12px;">Quote this when contacting support for faster help.</span>
    @endsection
@else
    @section('meta')
        Need help? <a href="mailto:support@dawnsolutions.co.ke">Contact support</a>
    @endif
@endif