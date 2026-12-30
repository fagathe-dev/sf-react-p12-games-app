<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'otp_code')]
class OtpCode
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 180)]
    private string $email;

    #[ORM\Column(length: 255)]
    private string $codeHash;

    #[ORM\Column]
    private \DateTimeImmutable $expiresAt;

    #[ORM\Column(nullable: true)]
    private ?\DateTimeImmutable $usedAt = null;

    public function __construct(string $email, string $plainCode, int $ttlMinutes = 15)
    {
        $this->email = mb_strtolower(trim($email));
        $this->codeHash = password_hash($plainCode, \PASSWORD_BCRYPT);
        $this->expiresAt = new \DateTimeImmutable("+{$ttlMinutes} minutes");
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getEmail(): string
    {
        return $this->email;
    }

    public function verify(string $plainCode): bool
    {
        if ($this->usedAt !== null || $this->expiresAt < new \DateTimeImmutable()) {
            return false;
        }

        return password_verify($plainCode, $this->codeHash);
    }

    public function markUsed(): self
    {
        $this->usedAt = new \DateTimeImmutable();

        return $this;
    }
}
