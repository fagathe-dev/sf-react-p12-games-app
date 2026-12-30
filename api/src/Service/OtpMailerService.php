<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\OtpCode;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;

final class OtpMailerService
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly MailerInterface $mailer,
        #[Autowire('%env(default::DEFAULT_EMAIL_SENDER)%')]
        private readonly string $sender = 'noreply@ludohub.local',
    ) {
    }

    public function generateAndSend(string $email, string $username): string
    {
        $plainCode = str_pad((string) random_int(0, 999999), 6, '0', \STR_PAD_LEFT);
        $otp = new OtpCode($email, $plainCode, 15);
        $this->em->persist($otp);
        $this->em->flush();

        $message = (new Email())
            ->from($this->sender ?: 'noreply@ludohub.local')
            ->to($email)
            ->subject('Votre code de vérification LudoHub')
            ->text(sprintf(
                "Bonjour %s,\n\nVotre code de vérification LudoHub est : %s\nCe code est valable 15 minutes.\n\nBon jeu sur LudoHub !",
                $username,
                $plainCode
            ));

        $this->mailer->send($message);

        return $plainCode;
    }
}
