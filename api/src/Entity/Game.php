<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'game')]
class Game
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 64, unique: true)]
    private string $slug;

    #[ORM\Column(length: 100)]
    private string $name;

    #[ORM\Column(length: 32)]
    private string $category;

    #[ORM\Column]
    private int $totalLevels;

    #[ORM\Column]
    private bool $isActive = true;

    public function __construct(string $slug, string $name, string $category, int $totalLevels)
    {
        $this->slug = $slug;
        $this->name = $name;
        $this->category = $category;
        $this->totalLevels = $totalLevels;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getSlug(): string
    {
        return $this->slug;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getCategory(): string
    {
        return $this->category;
    }

    public function getTotalLevels(): int
    {
        return $this->totalLevels;
    }

    public function setTotalLevels(int $totalLevels): self
    {
        $this->totalLevels = max(1, $totalLevels);

        return $this;
    }

    public function isActive(): bool
    {
        return $this->isActive;
    }

    public function setIsActive(bool $isActive): self
    {
        $this->isActive = $isActive;

        return $this;
    }
}
