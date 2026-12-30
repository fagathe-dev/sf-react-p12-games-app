<?php

declare(strict_types=1);

use App\Entity\Country;
use App\Entity\Game;
use App\Entity\QuizQuestion;
use App\Entity\User;
use App\Kernel;
use App\Service\ProgressionService;
use Symfony\Component\Dotenv\Dotenv;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

require dirname(__DIR__) . '/vendor/autoload.php';

(new Dotenv())->bootEnv(dirname(__DIR__) . '/.env');

$kernel = new Kernel($_SERVER['APP_ENV'] ?? 'dev', (bool) ($_SERVER['APP_DEBUG'] ?? true));
$kernel->boot();
$container = $kernel->getContainer();

/** @var Doctrine\ORM\EntityManagerInterface $em */
$em = $container->get('doctrine.orm.entity_manager');
/** @var ProgressionService $progression */
$progression = $container->get(ProgressionService::class);

$gamesCount = $em->getRepository(Game::class)->count([]);
$countriesCount = $em->getRepository(Country::class)->count([]);
$quizCount = $em->getRepository(QuizQuestion::class)->count([]);

echo "DB Counts -> games={$gamesCount}, countries={$countriesCount}, quiz={$quizCount}\n";
if ($gamesCount !== 23 || $countriesCount < 100 || $quizCount < 500) {
    fwrite(STDERR, "FAIL: Seed counts invalid.\n");
    exit(1);
}

// Test invariant serveur de verrouillage vers l'avant (max_unlocked_level)
$testEmail = 'audit-invariant@ludohub.test';
$existing = $em->getRepository(User::class)->findOneBy(['email' => $testEmail]);
if ($existing !== null) {
    $em->remove($existing);
    $em->flush();
}

$user = new User($testEmail, 'AuditBot');
$user->setPassword('hashed');
$user->setIsVerified(true);
$em->persist($user);
$em->flush();

$motus = $em->getRepository(Game::class)->findOneBy(['slug' => 'motus']);
if ($motus === null) {
    fwrite(STDERR, "FAIL: Game motus not found.\n");
    exit(1);
}

// 1. Niveau 2 doit être REFUSÉ (403) tant que niveau 1 n'est pas gagné
$blocked = false;
try {
    $progression->recordLevelCompletion($user, $motus, 2, 3, 12000);
} catch (AccessDeniedHttpException $e) {
    $blocked = true;
    echo "OK: Forward-lock enforced -> {$e->getMessage()}\n";
}
if (!$blocked) {
    fwrite(STDERR, "FAIL: Level 2 was NOT blocked!\n");
    exit(1);
}

// 2. Niveau 1 gagné (2★) -> débloque niveau 2
$res1 = $progression->recordLevelCompletion($user, $motus, 1, 2, 18000);
if ($res1['maxUnlockedLevel'] !== 2 || $res1['stars'] !== 2) {
    fwrite(STDERR, "FAIL: Level 1 completion did not unlock level 2.\n");
    exit(1);
}
echo "OK: Level 1 completed (2★) -> maxUnlockedLevel={$res1['maxUnlockedLevel']}, totalXp={$res1['totalXp']}\n";

// 3. Rejeu du niveau 1 (3★) toujours autorisé + amélioration d'étoiles
$resReplay = $progression->recordLevelCompletion($user, $motus, 1, 3, 14000);
if ($resReplay['stars'] !== 3 || $resReplay['maxUnlockedLevel'] !== 2) {
    fwrite(STDERR, "FAIL: Replay of level 1 failed.\n");
    exit(1);
}
echo "OK: Level 1 replayed (3★) -> stars={$resReplay['stars']}, totalXp={$resReplay['totalXp']}\n";

// Nettoyage de l'utilisateur de test
$em->remove($user);
$em->flush();

// 4. Vérification HTTP : GET /api/games (22 jeux) et GET /api/games/quiz/levels/1 (5 questions uniques aléatoires)
$reqGames = Symfony\Component\HttpFoundation\Request::create('/api/games', 'GET');
$resGames = $kernel->handle($reqGames);
$gamesData = json_decode((string) $resGames->getContent(), true, 512, \JSON_THROW_ON_ERROR);
if ($resGames->getStatusCode() !== 200 || ($gamesData['count'] ?? 0) !== 23) {
    fwrite(STDERR, "FAIL: GET /api/games did not return 23 games.\n");
    exit(1);
}
echo "OK: GET /api/games -> 200 ({$gamesData['count']} games)\n";

$reqQuiz = Symfony\Component\HttpFoundation\Request::create('/api/games/quiz/levels/1', 'GET');
$resQuiz = $kernel->handle($reqQuiz);
$quizData = json_decode((string) $resQuiz->getContent(), true, 512, \JSON_THROW_ON_ERROR);
$qIds = array_column($quizData['questions'] ?? [], 'id');
if ($resQuiz->getStatusCode() !== 200 || \count($qIds) !== 5 || \count(array_unique($qIds)) !== 5) {
    fwrite(STDERR, "FAIL: GET /api/games/quiz/levels/1 did not return 5 unique questions.\n");
    exit(1);
}
echo "OK: GET /api/games/quiz/levels/1 -> 200 (5 unique random questions from bank of {$quizData['bankSize']})\n";

echo "ALL API INVARIANTS PASSED!\n";
