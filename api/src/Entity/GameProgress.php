<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'game_progress')]
#[ORM\UniqueConstraint(name: 'uniq_user_game', columns: ['user_id', 'game_id'])]
class GameProgress
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private User $user;

    #[ORM\ManyToOne(targetEntity: Game::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private Game $game;

    #[ORM\Column]
    private int $maxUnlockedLevel = 1;

    /** @var Collection<int, LevelCompletion> */
    #[ORM\OneToMany(mappedBy: 'progress', targetEntity: LevelCompletion::class, cascade: ['persist', 'remove'], orphanRemoval: true)]
    private Collection $completions;

    public function __construct(User $user, Game $game)
    {
        $this->user = $user;
        $this->game = $game;
        $this->maxUnlockedLevel = 1;
        $this->completions = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUser(): User
    {
        return $this->user;
    }

    public function getGame(): Game
    {
        return $this->game;
    }

    public function getMaxUnlockedLevel(): int
    {
        return $this->maxUnlockedLevel;
    }

    public function unlockUpTo(int $level): self
    {
        $capped = min($this->game->getTotalLevels(), max($this->maxUnlockedLevel, $level));
        $this->maxUnlockedLevel = max(1, $capped);

        return $this;
    }

    /** @return Collection<int, LevelCompletion> */
    public function getCompletions(): Collection
    {
        return $this->completions;
    }

    public function findCompletion(int $levelNumber): ?LevelCompletion
    {
        foreach ($this->completions as $completion) {
            if ($completion->getLevelNumber() === $levelNumber) {
                return $completion;
            }
        }

        return null;
    }

    public function addCompletion(LevelCompletion $completion): self
    {
        if (!$this->completions->contains($completion)) {
            $this->completions->add($completion);
        }

        return $this;
    }
}
