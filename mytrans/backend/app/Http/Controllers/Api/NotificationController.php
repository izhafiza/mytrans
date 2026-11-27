<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    // ─── index ────────────────────────────────────────────────────────────────

    /**
     * Ambil semua notifikasi pengguna semasa, terbaru dahulu, paginate 20.
     */
    public function index(Request $request)
    {
        $notifications = Notification::where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($notifications);
    }

    // ─── unread ───────────────────────────────────────────────────────────────

    /**
     * Ambil count notifikasi belum dibaca + 5 terbaru (untuk dropdown navbar).
     */
    public function unread(Request $request)
    {
        $userId = $request->user()->id;

        $unreadCount = Notification::where('user_id', $userId)
            ->where('dibaca', false)
            ->count();

        $latest = Notification::where('user_id', $userId)
            ->orderByDesc('created_at')
            ->limit(5)
            ->get();

        return response()->json([
            'unread_count' => $unreadCount,
            'notifications' => $latest,
        ]);
    }

    // ─── markAsRead ───────────────────────────────────────────────────────────

    /**
     * Tandakan satu notifikasi sebagai dibaca.
     */
    public function markAsRead($id, Request $request)
    {
        $notification = Notification::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $notification->update(['dibaca' => true]);

        return response()->json($notification);
    }

    // ─── markAllAsRead ────────────────────────────────────────────────────────

    /**
     * Tandakan semua notifikasi pengguna semasa sebagai dibaca.
     */
    public function markAllAsRead(Request $request)
    {
        Notification::where('user_id', $request->user()->id)
            ->where('dibaca', false)
            ->update(['dibaca' => true]);

        return response()->json(['message' => 'Semua notifikasi telah ditandakan sebagai dibaca.']);
    }
}
