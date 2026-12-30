<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Game;
use App\Entity\GameProgress;
use App\Entity\LevelCompletion;
use App\Entity\PlayerProfile;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\Autoconfigure;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;

#[Autoconfigure(public: true)]
final class ProgressionService
{
    public function __construct(
        private readonly EntityManagerInterface $em,
    ) {
    }

    public function getOrCreateProgress(User $user, Game $game): GameProgress
    {
        $progress = $this->em->getRepository(GameProgress::class)->findOneBy([
            'user' => $user,
            'game' => $game,
        ]);

        if ($progress === null) {
            $progress = new GameProgress($user, $game);
            $this->em->persist($progress);
        }

        return $progress;
    }

    /**
     * Invariant serveur non négociable :
     * - Impossible d'accéder ou d'enregistrer une victoire sur level_number > max_unlocked_level.
     * - La réussite du niveau N (>= 1★) débloque min(total_levels, max(max_unlocked_level, N + 1)).
     * - Le rejeu de 1..max_unlocked_level est toujours autorisé pour améliorer ses étoiles.
     *
     * @return array{maxUnlockedLevel: int, stars: int, xpEarned: int, totalXp: int}
     */
    public function recordLevelCompletion(
        User $user,
        Game $game,
        int $levelNumber,
        int $stars,
        ?int $timeMs = null,
        ?int $moves = null,
    ): array {
        if ($levelNumber < 1 || $levelNumber > $game->getTotalLevels()) {
            throw new BadRequestHttpException(sprintf('Niveau invalide (attendu entre 1 et %d).', $game->getTotalLevels()));
        }

        $progress = $this->em->getRepository(GameProgress::class)->findOneBy([
            'user' => $user,
            'game' => $game,
        ]);

        $maxUnlocked = $progress?->getMaxUnlockedLevel() ?? 1;
        if ($levelNumber > $maxUnlocked) {
            throw new AccessDeniedHttpException(sprintf(
                'Niveau %d verrouillé : terminez d’abord le niveau %d.',
                $levelNumber,
                $maxUnlocked
            ));
        }

        if ($progress === null) {
            $progress = new GameProgress($user, $game);
            $this->em->persist($progress);
        }

        $existing = $progress->findCompletion($levelNumber);
        $clampedStars = max(1, min(3, $stars));
        $xpEarned = 0;

        if ($existing === null) {
            $completion = new LevelCompletion($progress, $levelNumber, $clampedStars, $timeMs, $moves);
            $progress->addCompletion($completion);
            $this->em->persist($completion);
            $xpEarned = $clampedStars * 15;
        } else {
            $previousStars = $existing->getStars();
            $existing->updateBest($clampedStars, $timeMs, $moves);
            $xpEarned = $clampedStars > $previousStars ? ($clampedStars - $previousStars) * 15 : 5;
        }

        $progress->unlockUpTo($levelNumber + 1);

        $profile = $user->getProfile();
        if ($profile === null) {
            $profile = new PlayerProfile($user);
            $user->setProfile($profile);
            $this->em->persist($profile);
        }
        $profile->addXp($xpEarned);

        $this->em->flush();

        return [
            'maxUnlockedLevel' => $progress->getMaxUnlockedLevel(),
            'stars' => $existing ? $existing->getStars() : $clampedStars,
            'xpEarned' => $xpEarned,
            'totalXp' => $profile->getXp(),
        ];
    }
}
