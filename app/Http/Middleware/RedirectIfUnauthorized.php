<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RedirectIfUnauthorized
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @param  string  $permission
     * @return mixed
     */
    public function handle(Request $request, Closure $next, string $permission = null): Response
    {
        $user = $request->user();

        // If no permission is required or user has the permission, proceed
        if ($permission === null || $user->can($permission)) {
            return $next($request);
        }

        // Flash a message for the user
        session()->flash('error', 'You do not have permission to access this resource.');

        // Redirect to dashboard if unauthorized
        return redirect()->route('dashboard');
    }
}