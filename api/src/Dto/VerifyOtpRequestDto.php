<?php

declare(strict_types=1);

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class VerifyOtpRequestDto
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Email]
        public string $email,
        #[Assert\NotBlank]
        #[Assert\Regex(pattern: '/^\d{6}$/', message: 'Le code OTP doit contenir exactement 6 chiffres.')]
        public string $code,
    ) {
    }
}
