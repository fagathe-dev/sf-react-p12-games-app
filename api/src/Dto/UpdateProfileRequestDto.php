<?php

declare(strict_types=1);

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class UpdateProfileRequestDto
{
    /** @param list<string>|null $favoriteGameSlugs */
    public function __construct(
        #[Assert\Choice(choices: ['light', 'dark'])]
        public ?string $theme = null,
        public ?bool $soundEnabled = null,
        public ?array $favoriteGameSlugs = null,
    ) {
    }
}
