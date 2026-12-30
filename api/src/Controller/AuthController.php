<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dto\LoginRequestDto;
use App\Dto\RegisterRequestDto;
use App\Dto\VerifyOtpRequestDto;
use App\Entity\OtpCode;
use App\Entity\PlayerProfile;
use App\Entity\RefreshToken;
use App\Entity\User;
use App\Service\OtpMailerService;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/auth')]
final class AuthController extends AbstractController
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly UserPasswordHasherInterface $hasher,
        private readonly JWTTokenManagerInterface $jwtManager,
        private readonly OtpMailerService $otpMailer,
        #[Autowire('%kernel.environment%')]
        private readonly string $env,
    ) {
    }

    #[Route('/register', name: 'api_auth_register', methods: ['POST'])]
    public function register(#[MapRequestPayload] RegisterRequestDto $dto): JsonResponse
    {
        $email = mb_strtolower(trim($dto->email));
        $existing = $this->em->getRepository(User::class)->findOneBy(['email' => $email]);
        if ($existing !== null && $existing->isVerified()) {
            return $this->json(['error' => 'Un compte existe déjà avec cette adresse e-mail.'], Response::HTTP_CONFLICT);
        }

        $user = $existing ?? new User($email, $dto->username);
        $user->setUsername($dto->username);
        $user->setPassword($this->hasher->hashPassword($user, $dto->password));

        if ($user->getProfile() === null) {
            $profile = new PlayerProfile($user);
            $user->setProfile($profile);
            $this->em->persist($profile);
        }

        $this->em->persist($user);
        $this->em->flush();

        $code = $this->otpMailer->generateAndSend($email, $user->getUsername());

        $payload = [
            'message' => 'Un code de vérification à 6 chiffres a été envoyé par e-mail.',
        ];
        if ($this->env !== 'prod') {
            $payload['devOtp'] = $code;
        }

        return $this->json($payload, Response::HTTP_CREATED);
    }

    #[Route('/verify-otp', name: 'api_auth_verify_otp', methods: ['POST'])]
    public function verifyOtp(#[MapRequestPayload] VerifyOtpRequestDto $dto): JsonResponse
    {
        $email = mb_strtolower(trim($dto->email));
        $user = $this->em->getRepository(User::class)->findOneBy(['email' => $email]);
        if ($user === null) {
            return $this->json(['error' => 'Compte introuvable.'], Response::HTTP_NOT_FOUND);
        }

        $codes = $this->em->getRepository(OtpCode::class)->findBy(
            ['email' => $email, 'usedAt' => null],
            ['id' => 'DESC'],
            5
        );

        $matched = null;
        foreach ($codes as $otp) {
            if ($otp->verify($dto->code)) {
                $matched = $otp;
                break;
            }
        }

        if ($matched === null) {
            return $this->json(['error' => 'Code OTP invalide ou expiré.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $matched->markUsed();
        $user->setIsVerified(true);
        $refreshPlain = bin2hex(random_bytes(32));
        $this->em->persist(new RefreshToken($user, $refreshPlain));
        $this->em->flush();

        return $this->json([
            'token' => $this->jwtManager->create($user),
            'refreshToken' => $refreshPlain,
            'user' => [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'username' => $user->getUsername(),
            ],
        ]);
    }

    #[Route('/login', name: 'api_auth_login', methods: ['POST'])]
    public function login(#[MapRequestPayload] LoginRequestDto $dto): JsonResponse
    {
        $email = mb_strtolower(trim($dto->email));
        $user = $this->em->getRepository(User::class)->findOneBy(['email' => $email]);
        if ($user === null || !$this->hasher->isPasswordValid($user, $dto->password)) {
            return $this->json(['error' => 'Identifiants invalides.'], Response::HTTP_UNAUTHORIZED);
        }

        if (!$user->isVerified()) {
            return $this->json(['error' => 'Veuillez vérifier votre adresse e-mail avec le code OTP.'], Response::HTTP_FORBIDDEN);
        }

        $refreshPlain = bin2hex(random_bytes(32));
        $this->em->persist(new RefreshToken($user, $refreshPlain));
        $this->em->flush();

        return $this->json([
            'token' => $this->jwtManager->create($user),
            'refreshToken' => $refreshPlain,
            'user' => [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'username' => $user->getUsername(),
            ],
        ]);
    }
}
