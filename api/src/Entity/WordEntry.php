<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'word_entry')]
class WordEntry
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 64)]
    private string $gameSlug;

    #[ORM\Column]
    private int $levelNumber;

    #[ORM\Column(length: 64)]
    private string $word;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $hint;

    #[ORM\Column(length: 80, nullable: true)]
    private ?string $category;

    public function __construct(string $gameSlug, int $levelNumber, string $word, ?string $hint = null, ?string $category = null)
    {
        $this->gameSlug = $gameSlug;
        $this->levelNumber = $levelNumber;
        $this->word = $word;
        $this->hint = $hint;
        $this->category = $category;
    }

    public function getGameSlug(): string
    {
        return $this->gameSlug;
    }

    public function getLevelNumber(): int
    {
        return $this->levelNumber;
    }

    public function getWord(): string
    {
        return $this->word;
    }

    public function getHint(): ?string
    {
        return $this->hint;
    }

    public function getCategory(): ?string
    {
        return $this->category;
    }
}
