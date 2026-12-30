<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'four_pics_puzzle')]
class FourPicsPuzzle
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 64)]
    private string $word;

    /** @var list<list<string>> */
    #[ORM\Column(type: 'json')]
    private array $tiles;

    /** @param list<list<string>> $tiles */
    public function __construct(string $word, array $tiles)
    {
        $this->word = $word;
        $this->tiles = $tiles;
    }

    public function getWord(): string
    {
        return $this->word;
    }

    /** @return list<list<string>> */
    public function getTiles(): array
    {
        return $this->tiles;
    }
}
