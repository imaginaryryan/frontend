<?php

namespace App\Http\Controllers;

use App\Models\Fault;
use App\Models\FaultAttachment;
use App\Models\FaultUpdate;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class FaultController extends Controller implements HasMiddleware
{
    /**
     * Get the middleware that should be assigned to the controller.
     */
    public static function middleware(): array
    {
        return [
            new Middleware('permission:view faults', only: ['index', 'show']),
            new Middleware('permission:create fault', only: ['create', 'store']),
            new Middleware('permission:edit fault', only: ['edit', 'update']),
            new Middleware('permission:delete fault', only: ['destroy']),
            new Middleware('permission:update fault status', only: ['updateStatus']),
        ];
    }

    /**
     * Display a listing of the faults.
     */
    public function index(Request $request): Response
    {
        $query = Fault::with('user');
        
        // Apply filters
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        
        if ($request->has('severity')) {
            $query->where('severity', $request->severity);
        }
        
        // If the user is not an admin or technician, only show their own faults
        if (!$request->user()->hasAnyRole(['admin', 'technician'])) {
            $query->where('user_id', $request->user()->id);
        }
        
        $faults = $query->latest()->paginate(10);
        
        return Inertia::render('Faults/Index', [
            'faults' => $faults,
            'filters' => $request->only(['status', 'severity']),
        ]);
    }

    /**
     * Show the form for creating a new fault.
     */
    public function create(): Response
    {
        return Inertia::render('Faults/Create');
    }

    /**
     * Store a newly created fault.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'address' => 'nullable|string|max:255',
            'severity' => 'required|integer|between:1,5',
            'impact' => 'required|integer|between:1,5',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|mimes:jpeg,png,jpg,pdf,doc,docx|max:10240',
        ]);
        
        // Create the fault
        $fault = new Fault($validated);
        $fault->user_id = $request->user()->id;
        $fault->status = 'pending';
        $fault->save();
        
        // Save the attachments if any
        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $path = $file->store('fault_attachments', 'public');
                
                FaultAttachment::create([
                    'fault_id' => $fault->id,
                    'file_path' => $path,
                    'file_name' => $file->getClientOriginalName(),
                    'file_type' => $file->getClientMimeType(),
                ]);
            }
        }
        
        // Create an initial update
        FaultUpdate::create([
            'fault_id' => $fault->id,
            'user_id' => $request->user()->id,
            'comment' => 'Fault reported',
            'status' => 'pending',
        ]);
        
        return redirect()->route('faults.show', $fault)
            ->with('success', 'Fault reported successfully.');
    }

    /**
     * Display the specified fault.
     */
    public function show(Fault $fault): Response
    {
        $fault->load(['user', 'updates.user', 'attachments']);
        
        return Inertia::render('Faults/Show', [
            'fault' => $fault,
            'canEdit' => request()->user()->can('edit fault'),
            'canUpdateStatus' => request()->user()->can('update fault status'),
        ]);
    }

    /**
     * Show the form for editing the specified fault.
     */
    public function edit(Fault $fault): Response
    {
        $fault->load('attachments');
        
        return Inertia::render('Faults/Edit', [
            'fault' => $fault,
        ]);
    }

    /**
     * Update the specified fault.
     */
    public function update(Request $request, Fault $fault)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'address' => 'nullable|string|max:255',
            'severity' => 'required|integer|between:1,5',
            'impact' => 'required|integer|between:1,5',
            'attachments' => 'nullable|array',
            'attachments.*' => 'file|mimes:jpeg,png,jpg,pdf,doc,docx|max:10240',
        ]);
        
        $fault->update($validated);
        
        // Save new attachments if any
        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $path = $file->store('fault_attachments', 'public');
                
                FaultAttachment::create([
                    'fault_id' => $fault->id,
                    'file_path' => $path,
                    'file_name' => $file->getClientOriginalName(),
                    'file_type' => $file->getClientMimeType(),
                ]);
            }
        }
        
        // Create an update log
        FaultUpdate::create([
            'fault_id' => $fault->id,
            'user_id' => $request->user()->id,
            'comment' => 'Fault details updated',
        ]);
        
        return redirect()->route('faults.show', $fault)
            ->with('success', 'Fault updated successfully.');
    }

    /**
     * Update the status of the specified fault.
     */
    public function updateStatus(Request $request, Fault $fault)
    {
        if (!$request->user()->can('update fault status')) {
            abort(403, 'Unauthorized action.');
        }
        
        $validated = $request->validate([
            'status' => 'required|string|in:pending,in_progress,resolved,closed',
            'comment' => 'required|string',
        ]);
        
        $fault->status = $validated['status'];
        $fault->save();
        
        // Create a status update
        FaultUpdate::create([
            'fault_id' => $fault->id,
            'user_id' => $request->user()->id,
            'comment' => $validated['comment'],
            'status' => $validated['status'],
        ]);
        
        return redirect()->route('faults.show', $fault)
            ->with('success', 'Fault status updated successfully.');
    }

    /**
     * Remove the specified fault.
     */
    public function destroy(Fault $fault)
    {
        // Delete attachments from storage
        foreach ($fault->attachments as $attachment) {
            Storage::disk('public')->delete($attachment->file_path);
        }
        
        $fault->delete();
        
        return redirect()->route('faults.index')
            ->with('success', 'Fault deleted successfully.');
    }
}