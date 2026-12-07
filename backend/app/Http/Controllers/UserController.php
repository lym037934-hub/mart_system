<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateProfileAvatarRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class UserController extends Controller
{
    public function index()
    {
        return response()->json(User::latest()->paginate(10));
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $avatar = $validated['avatar'] ?? null;
        $role = $validated['role'] ?? User::ROLE_CASHIER;

        $user = new User(Arr::except($validated, ['role', 'avatar']));
        if ($avatar) {
            $user->avatar_path = $this->storeUserAvatar($avatar);
        }
        $user->role = $role;
        $user->save();

        return response()->json([
            'message' => 'User created successfully',
            'user'    => $user,
        ], 201);
    }

    public function show(User $user)
    {
        return response()->json($user); 
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $validated = $request->validated();
        $avatar = $validated['avatar'] ?? null;
        $removeAvatar = $request->boolean('remove_avatar');

        if (isset($validated['role'])
            && $user->is($request->user())
            && $validated['role'] !== User::ROLE_ADMIN) {
            return response()->json([
                'message' => 'You cannot remove your own admin role.',
            ], 422);
        }

        if ($avatar) {
            $this->deleteUserAvatar($user->avatar_path);
            $user->avatar_path = $this->storeUserAvatar($avatar);
        } elseif ($removeAvatar) {
            $this->deleteUserAvatar($user->avatar_path);
            $user->avatar_path = null;
        }

        $user->fill(Arr::except($validated, ['role', 'avatar', 'remove_avatar']));

        if (isset($validated['role'])) {
            $user->role = $validated['role'];
        }

        $user->save();

        return response()->json([
            'message' => 'User updated successfully',
            'user'    => $user,
        ]);
    }

    public function updateAvatar(UpdateProfileAvatarRequest $request): JsonResponse
    {
        $user = $request->user();
        $avatar = $request->file('avatar');

        if ($avatar) {
            $this->deleteUserAvatar($user->avatar_path);
            $user->avatar_path = $this->storeUserAvatar($avatar);
        } elseif ($request->boolean('remove_avatar')) {
            $this->deleteUserAvatar($user->avatar_path);
            $user->avatar_path = null;
        }

        $user->save();

        return response()->json([
            'message' => 'Avatar updated successfully.',
            'user' => $user->fresh(),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->is($request->user())) {
            return response()->json([
                'message' => 'You cannot delete your own account.',
            ], 403);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted successfully']);
    }

    private function storeUserAvatar(UploadedFile $avatar): string
    {
        $path = $avatar->store('avatars', 'public');

        if ($path === false) {
            throw new RuntimeException('Unable to store the user avatar on public storage.');
        }

        return $path;
    }

    private function deleteUserAvatar(?string $path): void
    {
        if ($path && ! Storage::disk('public')->delete($path)) {
            throw new RuntimeException('Unable to delete the previous user avatar from public storage.');
        }
    }
}