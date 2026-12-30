<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'crossword_grid')]
class CrosswordGrid
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 64)]
    private string $gameSlug;

    #[ORM\Column]
    private int $levelNumber;

    #[ORM\Column(length: 100)]
    private string $name;

    /** @var list<string> */
    #[ORM\Column(name: 'grid_rows', type: 'json')]
    private array $rows;

    /** @var list<string> */
    #[ORM\Column(type: 'json')]
    private array $wordsH;

    /** @var list<string> */
    #[ORM\Column(type: 'json')]
    private array $wordsV;

    /**
     * @param list<string> $rows
     * @param list<string> $wordsH
     * @param list<string> $wordsV
     */
    public function __construct(string $gameSlug, int $levelNumber, string $name, array $rows, array $wordsH, array $wordsV)
    {
        $this->gameSlug = $gameSlug;
        $this->levelNumber = $levelNumber;
        $this->name = $name;
        $this->rows = $rows;
        $this->wordsH = $wordsH;
        $this->wordsV = $wordsV;
    }

    public function getGameSlug(): string
    {
        return $this->gameSlug;
    }

    public function getLevelNumber(): int
    {
        return $this->levelNumber;
    }

    public function getName(): string
    {
        return $this->name;
    }

    /** @return list<string> */
    public function getRows(): array
    {
        return $this->rows;
    }

    /** @return list<string> */
    public function getWordsH(): array
    {
        return $this->wordsH;
    }

    /** @return list<string> */
    public function getWordsV(): array
    {
        return $this->wordsV;
    }
}
