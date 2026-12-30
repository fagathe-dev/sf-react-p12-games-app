<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'player_profile')]
class PlayerProfile
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\OneToOne(inversedBy: 'profile', targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private User $user;

    #[ORM\Column(length: 10)]
    private string $theme = 'light';

    #[ORM\Column]
    private bool $soundEnabled = true;

    #[ORM\Column]
    private int $xp = 0;

    #[ORM\Column]
    private int $currentStreak = 0;

    /** @var list<string> */
    #[ORM\Column(type: 'json')]
    private array $favoriteGameSlugs = [];

    public function __construct(User $user)
    {
        $this->user = $user;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUser(): User
    {
        return $this->user;
    }

    public function getTheme(): string
    {
        return $this->theme;
    }

    public function setTheme(string $theme): self
    {
        $this->theme = \in_array($theme, ['light', 'dark'], true) ? $theme : 'light';

        return $this;
    }

    public function isSoundEnabled(): bool
    {
        return $this->soundEnabled;
    }

    public function setSoundEnabled(bool $soundEnabled): self
    {
        $this->soundEnabled = $soundEnabled;

        return $this;
    }

    public function getXp(): int
    {
        return $this->xp;
    }

    public function addXp(int $amount): self
    {
        $this->xp = max(0, $this->xp + $amount);

        return $this;
    }

    public function getCurrentStreak(): int
    {
        return $this->currentStreak;
    }

    public function setCurrentStreak(int $currentStreak): self
    {
        $this->currentStreak = max(0, $currentStreak);

        return $this;
    }

    /** @return list<string> */
    public function getFavoriteGameSlugs(): array
    {
        return $this->favoriteGameSlugs;
    }

    /** @param list<string> $slugs */
    public function setFavoriteGameSlugs(array $slugs): self
    {
        $this->favoriteGameSlugs = array_values(array_unique($slugs));

        return $this;
    }
}
