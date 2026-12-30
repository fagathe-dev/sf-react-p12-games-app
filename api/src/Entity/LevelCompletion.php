<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'level_completion')]
#[ORM\UniqueConstraint(name: 'uniq_progress_level', columns: ['progress_id', 'level_number'])]
class LevelCompletion
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: GameProgress::class, inversedBy: 'completions')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private GameProgress $progress;

    #[ORM\Column]
    private int $levelNumber;

    #[ORM\Column]
    private int $stars;

    #[ORM\Column(nullable: true)]
    private ?int $bestTimeMs = null;

    #[ORM\Column(nullable: true)]
    private ?int $bestMoves = null;

    #[ORM\Column]
    private \DateTimeImmutable $completedAt;

    public function __construct(GameProgress $progress, int $levelNumber, int $stars, ?int $timeMs = null, ?int $moves = null)
    {
        $this->progress = $progress;
        $this->levelNumber = $levelNumber;
        $this->stars = max(1, min(3, $stars));
        $this->bestTimeMs = $timeMs;
        $this->bestMoves = $moves;
        $this->completedAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getProgress(): GameProgress
    {
        return $this->progress;
    }

    public function getLevelNumber(): int
    {
        return $this->levelNumber;
    }

    public function getStars(): int
    {
        return $this->stars;
    }

    public function updateBest(int $stars, ?int $timeMs = null, ?int $moves = null): self
    {
        $this->stars = max($this->stars, max(1, min(3, $stars)));
        if ($timeMs !== null && $timeMs > 0) {
            $this->bestTimeMs = $this->bestTimeMs === null ? $timeMs : min($this->bestTimeMs, $timeMs);
        }
        if ($moves !== null && $moves > 0) {
            $this->bestMoves = $this->bestMoves === null ? $moves : min($this->bestMoves, $moves);
        }
        $this->completedAt = new \DateTimeImmutable();

        return $this;
    }

    public function getBestTimeMs(): ?int
    {
        return $this->bestTimeMs;
    }

    public function getBestMoves(): ?int
    {
        return $this->bestMoves;
    }

    public function getCompletedAt(): \DateTimeImmutable
    {
        return $this->completedAt;
    }
}
