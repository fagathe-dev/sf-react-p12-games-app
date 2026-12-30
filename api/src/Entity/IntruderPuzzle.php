<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'intruder_puzzle')]
class IntruderPuzzle
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 80)]
    private string $theme;

    #[ORM\Column(length: 120)]
    private string $intruder;

    /** @var list<string> */
    #[ORM\Column(type: 'json')]
    private array $others;

    #[ORM\Column(type: 'text')]
    private string $explanation;

    /** @param list<string> $others */
    public function __construct(string $theme, string $intruder, array $others, string $explanation)
    {
        $this->theme = $theme;
        $this->intruder = $intruder;
        $this->others = $others;
        $this->explanation = $explanation;
    }

    public function getTheme(): string
    {
        return $this->theme;
    }

    public function getIntruder(): string
    {
        return $this->intruder;
    }

    /** @return list<string> */
    public function getOthers(): array
    {
        return $this->others;
    }

    public function getExplanation(): string
    {
        return $this->explanation;
    }
}
