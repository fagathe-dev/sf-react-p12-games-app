<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'daily_challenge')]
class DailyChallenge
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 10, unique: true)]
    private string $challengeDate;

    #[ORM\Column(length: 64)]
    private string $gameSlug;

    #[ORM\Column]
    private int $levelNumber;

    #[ORM\Column]
    private int $seed;

    #[ORM\Column]
    private int $bonusXp = 60;

    #[ORM\Column]
    private \DateTimeImmutable $createdAt;

    public function __construct(string $challengeDate, string $gameSlug, int $levelNumber, int $seed, int $bonusXp = 60)
    {
        $this->challengeDate = $challengeDate;
        $this->gameSlug = $gameSlug;
        $this->levelNumber = $levelNumber;
        $this->seed = $seed;
        $this->bonusXp = $bonusXp;
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getChallengeDate(): string
    {
        return $this->challengeDate;
    }

    public function getGameSlug(): string
    {
        return $this->gameSlug;
    }

    public function getLevelNumber(): int
    {
        return $this->levelNumber;
    }

    public function getSeed(): int
    {
        return $this->seed;
    }

    public function getBonusXp(): int
    {
        return $this->bonusXp;
    }
}
