<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dto\CompleteLevelRequestDto;
use App\Entity\DailyChallenge;
use App\Entity\Game;
use App\Entity\QuizQuestion;
use App\Entity\SudokuGrid;
use App\Entity\User;
use App\Service\ProgressionService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[Route('/api')]
final class GameController extends AbstractController
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly ProgressionService $progression,
    ) {
    }

    #[Route('/games', name: 'api_games_list', methods: ['GET'])]
    public function listGames(): JsonResponse
    {
        $games = $this->em->getRepository(Game::class)->findBy(['isActive' => true], ['id' => 'ASC']);

        return $this->json([
            'count' => \count($games),
            'games' => array_map(static fn (Game $g) => [
                'slug' => $g->getSlug(),
                'name' => $g->getName(),
                'category' => $g->getCategory(),
                'totalLevels' => $g->getTotalLevels(),
            ], $games),
        ]);
    }

    /**
     * Tirage 100 % aléatoire stratifié sans doublon et SANS aucun paramètre de filtrage par thème.
     */
    #[Route('/games/quiz/levels/{level<\d+>}', name: 'api_quiz_level', methods: ['GET'])]
    public function quizLevel(int $level): JsonResponse
    {
        if ($level < 1 || $level > 100) {
            return $this->json(['error' => 'Niveau de quiz invalide (1..100).'], Response::HTTP_BAD_REQUEST);
        }

        $all = $this->em->getRepository(QuizQuestion::class)->findAll();
        if (\count($all) === 0) {
            return $this->json(['error' => 'Banque de quiz vide. Exécutez bin/console app:seed-ludohub.'], Response::HTTP_SERVICE_UNAVAILABLE);
        }

        // Stratification par section + tirage aléatoire pur sans doublon
        $bySection = [];
        foreach ($all as $q) {
            $bySection[$q->getSection()][] = $q;
        }

        $selected = [];
        $usedIds = [];
        $sections = array_keys($bySection);
        shuffle($sections);

        foreach ($sections as $sec) {
            if (\count($selected) >= 5) {
                break;
            }
            $pool = $bySection[$sec];
            $pick = $pool[random_int(0, \count($pool) - 1)];
            $selected[] = $pick;
            $usedIds[$pick->getId()] = true;
        }

        shuffle($all);
        foreach ($all as $q) {
            if (\count($selected) >= 5) {
                break;
            }
            if (!isset($usedIds[$q->getId()])) {
                $selected[] = $q;
                $usedIds[$q->getId()] = true;
            }
        }

        shuffle($selected);

        return $this->json([
            'level' => $level,
            'bankSize' => \count($all),
            'questions' => array_map(static fn (QuizQuestion $q) => [
                'id' => $q->getId(),
                'section' => $q->getSection(),
                'category' => $q->getCategory(),
                'question' => $q->getQuestion(),
                'options' => $q->getOptions(),
                'correctIndex' => $q->getCorrectIndex(),
                'explanation' => $q->getExplanation(),
            ], $selected),
        ]);
    }

    #[Route('/games/sudoku/levels/{level<\d+>}', name: 'api_sudoku_level', methods: ['GET'])]
    public function sudokuLevel(int $level): JsonResponse
    {
        $grid = $this->em->getRepository(SudokuGrid::class)->findOneBy(['levelNumber' => $level]);
        if ($grid === null) {
            return $this->json(['error' => 'Niveau de Sudoku introuvable (1..235).'], Response::HTTP_NOT_FOUND);
        }

        return $this->json([
            'level' => $grid->getLevelNumber(),
            'tier' => $grid->getDifficulty(),
            'label' => $grid->getLabel(),
            'clues' => $grid->getCluesCount(),
            'puzzle' => $grid->getPuzzle(),
            'solution' => $grid->getSolution(),
        ]);
    }

    #[Route('/games/{slug}/levels/{level<\d+>}/complete', name: 'api_game_level_complete', methods: ['POST'])]
    #[IsGranted('IS_AUTHENTICATED_FULLY')]
    public function completeLevel(
        string $slug,
        int $level,
        #[MapRequestPayload] CompleteLevelRequestDto $dto,
    ): JsonResponse {
        $game = $this->em->getRepository(Game::class)->findOneBy(['slug' => $slug, 'isActive' => true]);
        if ($game === null) {
            return $this->json(['error' => 'Mini-jeu introuvable.'], Response::HTTP_NOT_FOUND);
        }

        /** @var User $user */
        $user = $this->getUser();
        $result = $this->progression->recordLevelCompletion(
            $user,
            $game,
            $level,
            $dto->stars,
            $dto->timeMs,
            $dto->moves
        );

        return $this->json([
            'gameSlug' => $slug,
            'level' => $level,
            ...$result,
        ]);
    }

    #[Route('/daily-challenge', name: 'api_daily_challenge', methods: ['GET'])]
    public function dailyChallenge(): JsonResponse
    {
        $today = (new \DateTimeImmutable())->format('Y-m-d');
        $daily = $this->em->getRepository(DailyChallenge::class)->findOneBy(['challengeDate' => $today]);

        if ($daily === null) {
            $games = $this->em->getRepository(Game::class)->findBy(['isActive' => true], ['id' => 'ASC']);
            if (\count($games) === 0) {
                return $this->json(['error' => 'Aucun jeu configuré.'], Response::HTTP_SERVICE_UNAVAILABLE);
            }
            $seed = crc32('ludohub-daily-' . $today);
            $game = $games[$seed % \count($games)];
            $level = 1 + (($seed >> 4) % min(15, $game->getTotalLevels()));
            $daily = new DailyChallenge($today, $game->getSlug(), $level, $seed, 60);
            $this->em->persist($daily);
            $this->em->flush();
        }

        return $this->json([
            'date' => $daily->getChallengeDate(),
            'gameSlug' => $daily->getGameSlug(),
            'level' => $daily->getLevelNumber(),
            'seed' => $daily->getSeed(),
            'bonusXp' => $daily->getBonusXp(),
        ]);
    }
}
