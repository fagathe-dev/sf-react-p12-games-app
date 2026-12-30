<?php

declare(strict_types=1);

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class RegisterRequestDto
{
    public function __construct(
        #[Assert\NotBlank(message: 'L’adresse e-mail est obligatoire.')]
        #[Assert\Email(message: 'L’adresse e-mail n’est pas valide.')]
        public string $email,
        #[Assert\NotBlank(message: 'Le pseudo est obligatoire.')]
        #[Assert\Length(min: 2, max: 60)]
        public string $username,
        #[Assert\NotBlank(message: 'Le mot de passe est obligatoire.')]
        #[Assert\Length(min: 8, max: 128, minMessage: 'Le mot de passe doit contenir au moins 8 caractères.')]
        public string $password,
    ) {
    }
}
