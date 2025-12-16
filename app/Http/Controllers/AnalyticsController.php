<?php

namespace App\Http\Controllers;

use App\Models\Fault;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsController extends Controller implements HasMiddleware
{
    /**
     * Get the middleware that should be assigned to the controller.
     */
    public static function middleware(): array
    {
        return [
            'permission:view analytics',
        ];
    }

    /**
     * Display analytics data for faults.
     */
    public function index(Request $request): Response
    {
        // Get time range from request or default to last 30 days
        $startDate = $request->input('start_date', now()->subDays(30)->format('Y-m-d'));
        $endDate = $request->input('end_date', now()->format('Y-m-d'));
        
        // Convert to DateTime objects
        $startDateTime = \DateTime::createFromFormat('Y-m-d', $startDate)->setTime(0, 0, 0);
        $endDateTime = \DateTime::createFromFormat('Y-m-d', $endDate)->setTime(23, 59, 59);
        
        // Count faults by status
        $faultsByStatus = Fault::selectRaw('status, count(*) as count')
            ->whereBetween('created_at', [$startDateTime, $endDateTime])
            ->groupBy('status')
            ->get();
        
        // Count faults by severity
        $faultsBySeverity = Fault::selectRaw('severity, count(*) as count')
            ->whereBetween('created_at', [$startDateTime, $endDateTime])
            ->groupBy('severity')
            ->get();
        
        // Get fault count by date
        $faultsByDate = Fault::selectRaw('DATE(created_at) as date, count(*) as count')
            ->whereBetween('created_at', [$startDateTime, $endDateTime])
            ->groupBy('date')
            ->orderBy('date')
            ->get();
        
        // Get average resolution time for resolved faults
        $avgResolutionTime = DB::table('faults as f')
            ->join('fault_updates as fu', function ($join) {
                $join->on('f.id', '=', 'fu.fault_id')
                    ->where('fu.status', '=', 'resolved');
            })
            ->selectRaw('AVG(TIMESTAMPDIFF(HOUR, f.created_at, fu.created_at)) as avg_hours')
            ->whereBetween('f.created_at', [$startDateTime, $endDateTime])
            ->first();
        
        return Inertia::render('Analytics/Index', [
            'dateRange' => [
                'start' => $startDate,
                'end' => $endDate,
            ],
            'faultsByStatus' => $faultsByStatus,
            'faultsBySeverity' => $faultsBySeverity,
            'faultsByDate' => $faultsByDate,
            'avgResolutionTime' => $avgResolutionTime ? round($avgResolutionTime->avg_hours, 1) : 0,
        ]);
    }

    /**
     * Display a map view of all fault locations.
     */
    public function mapView(): Response
    {
        $faults = Fault::whereNotNull('latitude')
            ->whereNotNull('longitude')
            ->select('id', 'title', 'status', 'severity', 'latitude', 'longitude')
            ->get();
        
        return Inertia::render('Analytics/MapView', [
            'faults' => $faults,
        ]);
    }
}