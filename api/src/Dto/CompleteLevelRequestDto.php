<?php

declare(strict_types=1);

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class CompleteLevelRequestDto
{
    public function __construct(
        #[Assert\Range(min: 1, max: 3, notInRangeMessage: 'Le nombre d’étoiles doit être compris entre 1 et 3.')]
        public int $stars,
        #[Assert\PositiveOrZero]
        public ?int $timeMs = null,
        #[Assert\PositiveOrZero]
        public ?int $moves = null,
    ) {
    }
}
