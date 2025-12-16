<?php

namespace Database\Seeders;

use App\Models\Fault;
use App\Models\FaultUpdate;
use App\Models\User;
use Illuminate\Database\Seeder;

class FaultSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get users by role
        $admin = User::role('admin')->first();
        $technician = User::role('technician')->first();
        $regularUser = User::role('user')->first();
        
        // Sample locations across Zimbabwe (latitude, longitude)
        $locations = [
            // Harare
            ['title' => 'Street Light Outage', 'lat' => -17.8292, 'lng' => 31.0522, 'address' => 'Samora Machel Avenue, Eastlea, Harare'],
            ['title' => 'Pothole on Main Road', 'lat' => -17.8216, 'lng' => 31.0492, 'address' => 'Second Street, Avenues, Harare'],
            ['title' => 'Broken Traffic Signal', 'lat' => -17.8311, 'lng' => 31.0256, 'address' => 'Julius Nyerere Way & Samora Machel Ave, Harare'],
            ['title' => 'Water Supply Interruption', 'lat' => -17.8045, 'lng' => 31.0447, 'address' => 'Borrowdale Road, Borrowdale, Harare'],
            
            // Bulawayo
            ['title' => 'Downed Power Line', 'lat' => -20.1660, 'lng' => 28.5724, 'address' => '8th Avenue, City Centre, Bulawayo'],
            ['title' => 'Sewage Overflow', 'lat' => -20.1487, 'lng' => 28.5807, 'address' => 'Nketa Drive, Nketa, Bulawayo'],
            ['title' => 'Damaged Road Surface', 'lat' => -20.1547, 'lng' => 28.5890, 'address' => 'Leopold Takawira Avenue, Bulawayo'],
            
            // Mutare
            ['title' => 'Flooded Underpass', 'lat' => -18.9765, 'lng' => 32.6506, 'address' => 'Herbert Chitepo Street, Mutare'],
            ['title' => 'Damaged Bus Shelter', 'lat' => -18.9697, 'lng' => 32.6674, 'address' => 'Aerodrome Road, Mutare'],
            
            // Gweru
            ['title' => 'Fallen Tree on Road', 'lat' => -19.5157, 'lng' => 29.8197, 'address' => 'Main Street, Gweru'],
            ['title' => 'Illegal Dumping', 'lat' => -19.5273, 'lng' => 29.8310, 'address' => 'Mkoba 6 Shopping Centre, Gweru'],
            
            // Kwekwe
            ['title' => 'Broken Water Main', 'lat' => -18.9276, 'lng' => 29.8149, 'address' => 'Robert Mugabe Way, Kwekwe'],
            ['title' => 'Malfunctioning Street Light', 'lat' => -18.9390, 'lng' => 29.8052, 'address' => 'ED Mnangagwa Road, Kwekwe'],
            
            // Kadoma
            ['title' => 'Abandoned Vehicle', 'lat' => -18.3442, 'lng' => 29.9151, 'address' => 'Cameroon Street, Kadoma'],
            ['title' => 'Sinkhole in Road', 'lat' => -18.3328, 'lng' => 29.9159, 'address' => 'Jason Moyo Avenue, Kadoma'],
            
            // Masvingo
            ['title' => 'Damaged Guardrail', 'lat' => -20.0741, 'lng' => 30.8267, 'address' => 'Robert Mugabe Way, Masvingo'],
            ['title' => 'Overgrown Vegetation', 'lat' => -20.0623, 'lng' => 30.8350, 'address' => 'Simon Mazorodze Street, Masvingo'],
            
            // Victoria Falls
            ['title' => 'Broken Park Bench', 'lat' => -17.9315, 'lng' => 25.8307, 'address' => 'Livingstone Way, Victoria Falls'],
            ['title' => 'Tourist Facility Damage', 'lat' => -17.9258, 'lng' => 25.8387, 'address' => 'Park Way, Victoria Falls'],
            
            // Chitungwiza
            ['title' => 'Blocked Storm Drain', 'lat' => -18.0127, 'lng' => 31.0756, 'address' => 'Zengeza 2 Shopping Centre, Chitungwiza'],
            ['title' => 'Missing Street Sign', 'lat' => -18.0172, 'lng' => 31.0739, 'address' => 'Seke Road, Chitungwiza'],
            
            // Chinhoyi
            ['title' => 'Damaged Sidewalk', 'lat' => -17.3667, 'lng' => 30.2, 'address' => 'Magamba Way, Chinhoyi'],
            ['title' => 'Electricity Transformer Issues', 'lat' => -17.3603, 'lng' => 30.1926, 'address' => 'Chikonohono Township, Chinhoyi'],
            
            // Beitbridge
            ['title' => 'Border Post Facility Damage', 'lat' => -22.2167, 'lng' => 30.0, 'address' => 'Border Road, Beitbridge'],
            ['title' => 'Water Supply Issues at Border', 'lat' => -22.2061, 'lng' => 29.9958, 'address' => 'Dulibadzimu Stadium Area, Beitbridge'],
        ];
        
        // Create faults with different statuses and users
        $statuses = ['pending', 'in_progress', 'resolved', 'closed'];
        $userIds = [$admin->id, $technician->id, $regularUser->id];
        
        foreach ($locations as $index => $location) {
            // Determine a status based on index (randomly distributed)
            $status = $statuses[$index % count($statuses)];
            
            // Determine a user based on index (randomly distributed)
            $userId = $userIds[$index % count($userIds)];
            
            // Create the fault
            $fault = Fault::create([
                'user_id' => $userId,
                'title' => $location['title'],
                'description' => "This is a report for {$location['title']} at {$location['address']}. This issue requires attention and has been reported by a concerned community member. Please investigate and take necessary action.",
                'latitude' => $location['lat'],
                'longitude' => $location['lng'],
                'address' => $location['address'],
                'status' => $status,
                'severity' => rand(1, 5),
                'impact' => rand(1, 5),
                // Set created_at to a random time in the last 30 days
                'created_at' => now()->subDays(rand(0, 30))->subHours(rand(0, 23))->subMinutes(rand(0, 59)),
            ]);
            
            // Create initial update
            FaultUpdate::create([
                'fault_id' => $fault->id,
                'user_id' => $userId,
                'comment' => 'Fault reported',
                'status' => 'pending',
                'created_at' => $fault->created_at,
            ]);
            
            // Add status updates if the fault is not pending
            if ($status !== 'pending') {
                // In progress update
                FaultUpdate::create([
                    'fault_id' => $fault->id,
                    'user_id' => $technician->id,
                    'comment' => 'Fault assessment in progress. Technician has been assigned to this location.',
                    'status' => 'in_progress',
                    'created_at' => $fault->created_at->addDays(rand(1, 3)),
                ]);
                
                // Add resolved update if the fault is resolved or closed
                if (in_array($status, ['resolved', 'closed'])) {
                    FaultUpdate::create([
                        'fault_id' => $fault->id,
                        'user_id' => $technician->id,
                        'comment' => 'Issue has been resolved. Repairs have been completed successfully.',
                        'status' => 'resolved',
                        'created_at' => $fault->created_at->addDays(rand(4, 7)),
                    ]);
                    
                    // Add closed update if the fault is closed
                    if ($status === 'closed') {
                        FaultUpdate::create([
                            'fault_id' => $fault->id,
                            'user_id' => $admin->id,
                            'comment' => 'Case reviewed and closed. Thank you for bringing this to our attention.',
                            'status' => 'closed',
                            'created_at' => $fault->created_at->addDays(rand(8, 14)),
                        ]);
                    }
                }
            }
        }
    }
}