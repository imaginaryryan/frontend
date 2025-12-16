<?php

namespace App\Http\Controllers;

use App\Models\Fault;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the dashboard with fault statistics.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isAdminOrTechnician = $user->hasAnyRole(['admin', 'technician']);
        
        // Get fault statistics - limited to user's own faults if they're a regular user
        if ($isAdminOrTechnician) {
            $faultStats = [
                'total' => Fault::count(),
                'pending' => Fault::where('status', 'pending')->count(),
                'in_progress' => Fault::where('status', 'in_progress')->count(),
                'resolved' => Fault::where('status', 'resolved')->count(),
                'closed' => Fault::where('status', 'closed')->count(),
            ];
        } else {
            $faultStats = [
                'total' => Fault::where('user_id', $user->id)->count(),
                'pending' => Fault::where('user_id', $user->id)->where('status', 'pending')->count(),
                'in_progress' => Fault::where('user_id', $user->id)->where('status', 'in_progress')->count(),
                'resolved' => Fault::where('user_id', $user->id)->where('status', 'resolved')->count(),
                'closed' => Fault::where('user_id', $user->id)->where('status', 'closed')->count(),
            ];
        }
        
        // Get recent faults for the map - only user's own faults if they're a regular user
        $recentFaultsQuery = Fault::with('user')
            ->whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->latest();
            
        if (!$isAdminOrTechnician) {
            $recentFaultsQuery->where('user_id', $user->id);
        }
        
        $recentFaultsQuery->limit(50);
        $recentFaults = $recentFaultsQuery->get();
        
        // Get high priority faults
        $urgentFaultsQuery = Fault::select(
                'faults.*',
                DB::raw('(severity * impact) + (TIMESTAMPDIFF(HOUR, created_at, NOW()) / 24) as priority_score')
            )
            ->whereIn('status', ['pending', 'in_progress'])
            ->orderByDesc('priority_score');
            
        if (!$isAdminOrTechnician) {
            $urgentFaultsQuery->where('user_id', $user->id);
        }
        
        $urgentFaults = $urgentFaultsQuery->limit(5)->get();
        
        // Check permissions for UI display
        $canViewAnalytics = $user->can('view analytics');
        $canUpdateStatus = $user->can('update fault status');
        
        return Inertia::render('Dashboard', [
            'recentFaults' => $recentFaults,
            'faultStats' => $faultStats,
            'urgentFaults' => $urgentFaults,
            'canViewAnalytics' => $canViewAnalytics,
            'canUpdateStatus' => $canUpdateStatus,
            'isAdminOrTechnician' => $isAdminOrTechnician,
        ]);
    }
}