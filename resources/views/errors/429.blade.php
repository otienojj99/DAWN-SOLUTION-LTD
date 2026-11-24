@extends('errors.layout')

@section('code', '429')
@section('title', 'Too many requests')
@section('description', "You've made too many requests in a short time. Please wait a moment and try again.")

@section('icon')
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2v6"></path><path d="m4.93 10.93 4.24 4.24"></path><path d="M2 18h6"></path><path d="m4.93 25.07 4.24-4.24"></path>
    </svg>
@endsection

@section('actions')
    <a href="/" class="btn btn-primary">Go home</a>
@endsection

@section('meta')
    Need help? <a href="mailto:support@dawnsolutions.co.ke">Contact support</a>
@endsection