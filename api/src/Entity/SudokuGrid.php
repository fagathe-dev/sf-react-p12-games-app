<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'sudoku_grid')]
class SudokuGrid
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(unique: true)]
    private int $levelNumber;

    #[ORM\Column(length: 24)]
    private string $difficulty;

    #[ORM\Column(length: 32)]
    private string $label;

    #[ORM\Column]
    private int $cluesCount;

    #[ORM\Column(length: 81)]
    private string $puzzle;

    #[ORM\Column(length: 81)]
    private string $solution;

    public function __construct(
        int $levelNumber,
        string $difficulty,
        string $label,
        int $cluesCount,
        string $puzzle,
        string $solution,
    ) {
        $this->levelNumber = $levelNumber;
        $this->difficulty = $difficulty;
        $this->label = $label;
        $this->cluesCount = $cluesCount;
        $this->puzzle = $puzzle;
        $this->solution = $solution;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getLevelNumber(): int
    {
        return $this->levelNumber;
    }

    public function getDifficulty(): string
    {
        return $this->difficulty;
    }

    public function getLabel(): string
    {
        return $this->label;
    }

    public function getCluesCount(): int
    {
        return $this->cluesCount;
    }

    public function getPuzzle(): string
    {
        return $this->puzzle;
    }

    public function getSolution(): string
    {
        return $this->solution;
    }
}
