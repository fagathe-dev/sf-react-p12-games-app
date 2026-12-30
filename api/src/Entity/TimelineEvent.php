<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'timeline_event')]
class TimelineEvent
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private int $year;

    #[ORM\Column(length: 16)]
    private string $emoji;

    #[ORM\Column(length: 180)]
    private string $title;

    #[ORM\Column(type: 'text')]
    private string $info;

    public function __construct(int $year, string $emoji, string $title, string $info)
    {
        $this->year = $year;
        $this->emoji = $emoji;
        $this->title = $title;
        $this->info = $info;
    }

    public function getYear(): int
    {
        return $this->year;
    }

    public function getEmoji(): string
    {
        return $this->emoji;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getInfo(): string
    {
        return $this->info;
    }
}
