<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'country')]
class Country
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 4, unique: true)]
    private string $isoCode;

    #[ORM\Column(length: 100)]
    private string $nameFr;

    #[ORM\Column(length: 100)]
    private string $capitalFr;

    #[ORM\Column(length: 60)]
    private string $continent;

    #[ORM\Column]
    private int $difficultyTier;

    /** @var array<string, mixed> */
    #[ORM\Column(type: 'json')]
    private array $flagSvgSpec;

    /** @param array<string, mixed> $flagSvgSpec */
    public function __construct(
        string $isoCode,
        string $nameFr,
        string $capitalFr,
        string $continent,
        int $difficultyTier,
        array $flagSvgSpec,
    ) {
        $this->isoCode = strtoupper($isoCode);
        $this->nameFr = $nameFr;
        $this->capitalFr = $capitalFr;
        $this->continent = $continent;
        $this->difficultyTier = $difficultyTier;
        $this->flagSvgSpec = $flagSvgSpec;
    }

    public function getIsoCode(): string
    {
        return $this->isoCode;
    }

    public function getNameFr(): string
    {
        return $this->nameFr;
    }

    public function getCapitalFr(): string
    {
        return $this->capitalFr;
    }

    public function getContinent(): string
    {
        return $this->continent;
    }

    public function getDifficultyTier(): int
    {
        return $this->difficultyTier;
    }

    /** @return array<string, mixed> */
    public function getFlagSvgSpec(): array
    {
        return $this->flagSvgSpec;
    }
}
