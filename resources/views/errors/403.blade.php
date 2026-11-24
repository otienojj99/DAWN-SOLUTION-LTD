@extends('errors.layout')

@section('code', '403')
@section('title', 'Access denied')
@section('description', "You don't have permission to access this page. If you believe this is an error, please contact us.")

@section('icon')
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
@endsection

@section('actions')
    <a href="/" class="btn btn-primary">Go home</a>
    <a href="/shop" class="btn btn-secondary">Browse shop</a>
@endsection

@section('meta')
    Need access? <a href="mailto:support@dawnsolutions.co.ke">Request it from support</a>
@endsection