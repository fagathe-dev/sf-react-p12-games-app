<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dto\UpdateProfileRequestDto;
use App\Entity\GameProgress;
use App\Entity\PlayerProfile;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api/profile')]
#[IsGranted('IS_AUTHENTICATED_FULLY')]
final class ProfileController extends AbstractController
{
    public function __construct(
        private readonly EntityManagerInterface $em,
    ) {
    }

    #[Route('/stats', name: 'api_profile_stats', methods: ['GET'])]
    public function stats(): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();
        $profile = $user->getProfile() ?? new PlayerProfile($user);

        $progressList = $this->em->getRepository(GameProgress::class)->findBy(['user' => $user]);
        $progressBySlug = [];
        $starsByCategory = [];
        $totalStars = 0;
        $totalCompleted = 0;

        foreach ($progressList as $gp) {
            $slug = $gp->getGame()->getSlug();
            $cat = $gp->getGame()->getCategory();
            $starsMap = [];
            foreach ($gp->getCompletions() as $lc) {
                $starsMap[$lc->getLevelNumber()] = $lc->getStars();
                $totalStars += $lc->getStars();
                ++$totalCompleted;
                $starsByCategory[$cat] = ($starsByCategory[$cat] ?? 0) + $lc->getStars();
            }
            $progressBySlug[$slug] = [
                'maxUnlockedLevel' => $gp->getMaxUnlockedLevel(),
                'stars' => $starsMap,
            ];
        }

        return $this->json([
            'user' => [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'username' => $user->getUsername(),
            ],
            'theme' => $profile->getTheme(),
            'soundEnabled' => $profile->isSoundEnabled(),
            'xp' => $profile->getXp(),
            'currentStreak' => $profile->getCurrentStreak(),
            'favoriteGameSlugs' => $profile->getFavoriteGameSlugs(),
            'totalStars' => $totalStars,
            'totalCompleted' => $totalCompleted,
            'starsByCategory' => $starsByCategory,
            'progress' => $progressBySlug,
        ]);
    }

    #[Route('/preferences', name: 'api_profile_preferences', methods: ['PATCH'])]
    public function updatePreferences(#[MapRequestPayload] UpdateProfileRequestDto $dto): JsonResponse
    {
        /** @var User $user */
        $user = $this->getUser();
        $profile = $user->getProfile();
        if ($profile === null) {
            $profile = new PlayerProfile($user);
            $user->setProfile($profile);
            $this->em->persist($profile);
        }

        if ($dto->theme !== null) {
            $profile->setTheme($dto->theme);
        }
        if ($dto->soundEnabled !== null) {
            $profile->setSoundEnabled($dto->soundEnabled);
        }
        if ($dto->favoriteGameSlugs !== null) {
            $profile->setFavoriteGameSlugs($dto->favoriteGameSlugs);
        }

        $this->em->flush();

        return $this->json([
            'theme' => $profile->getTheme(),
            'soundEnabled' => $profile->isSoundEnabled(),
            'favoriteGameSlugs' => $profile->getFavoriteGameSlugs(),
        ]);
    }
}
