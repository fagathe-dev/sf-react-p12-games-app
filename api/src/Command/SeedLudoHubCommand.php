<?php

declare(strict_types=1);

namespace App\Command;

use App\Entity\Country;
use App\Entity\CrosswordGrid;
use App\Entity\FourPicsPuzzle;
use App\Entity\Game;
use App\Entity\IntruderPuzzle;
use App\Entity\QuizQuestion;
use App\Entity\SudokuGrid;
use App\Entity\TimelineEvent;
use App\Entity\WordEntry;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

#[AsCommand(
    name: 'app:seed-ludohub',
    description: 'Initialise les 23 mini-jeux, 235 grilles Sudoku, 100 pays, >= 500 questions Quiz et banques ludiques LudoHub.',
)]
final class SeedLudoHubCommand extends Command
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        #[Autowire('%kernel.project_dir%')]
        private readonly string $projectDir,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $jsonPath = $this->projectDir . '/data/ludohub_seed.json';
        if (!is_file($jsonPath)) {
            $output->writeln('<error>Fichier api/data/ludohub_seed.json introuvable. Générez-le avec workers/export_seed_json.py.</error>');

            return Command::FAILURE;
        }

        /** @var array<string, mixed> $data */
        $data = json_decode((string) file_get_contents($jsonPath), true, 512, \JSON_THROW_ON_ERROR);

        // 1. 23 Mini-jeux (création ou mise à jour du nombre de niveaux)
        $gameRepo = $this->em->getRepository(Game::class);
        $gamesAdded = 0;
        foreach ($data['games'] ?? [] as $g) {
            $existingGame = $gameRepo->findOneBy(['slug' => $g['slug']]);
            if ($existingGame === null) {
                $this->em->persist(new Game($g['slug'], $g['name'], $g['category'], (int) $g['totalLevels']));
                ++$gamesAdded;
            } elseif ($existingGame->getTotalLevels() !== (int) $g['totalLevels']) {
                $existingGame->setTotalLevels((int) $g['totalLevels']);
            }
        }

        // 2. 100 Pays
        $countryRepo = $this->em->getRepository(Country::class);
        $countriesAdded = 0;
        foreach ($data['countries'] ?? [] as $c) {
            if ($countryRepo->findOneBy(['isoCode' => strtoupper($c['iso'])]) === null) {
                $this->em->persist(new Country($c['iso'], $c['name'], $c['capital'], $c['continent'], (int) $c['tier'], $c['flag']));
                ++$countriesAdded;
            }
        }

        // 3. >= 500 Questions Quiz
        $quizCountExisting = $this->em->getRepository(QuizQuestion::class)->count([]);
        $quizAdded = 0;
        if ($quizCountExisting === 0) {
            foreach ($data['quiz'] ?? [] as $q) {
                $this->em->persist(new QuizQuestion($q['sec'], $q['cat'], $q['q'], $q['opts'], (int) $q['a'], $q['expl']));
                ++$quizAdded;
            }
        }

        // 4. Événements historiques
        if ($this->em->getRepository(TimelineEvent::class)->count([]) === 0) {
            foreach ($data['timeline'] ?? [] as $t) {
                $this->em->persist(new TimelineEvent((int) $t['y'], $t['e'], $t['t'], $t['d']));
            }
        }

        // 5. Énigmes Intrus
        if ($this->em->getRepository(IntruderPuzzle::class)->count([]) === 0) {
            foreach ($data['intruders'] ?? [] as $i) {
                $this->em->persist(new IntruderPuzzle($i['theme'], $i['intruder'], $i['others'], $i['exp']));
            }
        }

        // 6. 4 images 1 mot (280 énigmes graduées)
        $fpRepo = $this->em->getRepository(FourPicsPuzzle::class);
        foreach ($data['fourPics'] ?? [] as $fp) {
            if ($fpRepo->findOneBy(['word' => $fp['word']]) === null) {
                $this->em->persist(new FourPicsPuzzle($fp['word'], $fp['tiles']));
            }
        }

        // 7. Banques de mots graduées (150 Anagramme, 90 Motus, 190 Pendu)
        $wordRepo = $this->em->getRepository(WordEntry::class);
        foreach ($data['words'] ?? [] as $w) {
            $existingWord = $wordRepo->findOneBy([
                'gameSlug' => $w['gameSlug'],
                'levelNumber' => (int) $w['level'],
            ]);
            if ($existingWord === null) {
                $this->em->persist(new WordEntry($w['gameSlug'], (int) $w['level'], $w['word'], $w['hint'] ?? null, $w['category'] ?? null));
            }
        }

        // 8. Grilles croisées de référence
        if ($this->em->getRepository(CrosswordGrid::class)->count([]) === 0) {
            foreach ($data['crosswords'] ?? [] as $idx => $cw) {
                $this->em->persist(new CrosswordGrid('mots-codes', $idx + 1, $cw['name'], $cw['rows'], $cw['wordsH'], $cw['wordsV']));
            }
        }

        // 9. 235 Grilles de Sudoku à solution unique (15 Débutant, 60 Facile, 70 Moyen, 50 Difficile, 40 Très difficile)
        $sudokuRepo = $this->em->getRepository(SudokuGrid::class);
        $sudokuAdded = 0;
        foreach ($data['sudoku'] ?? [] as $sg) {
            if ($sudokuRepo->findOneBy(['levelNumber' => (int) $sg['level']]) === null) {
                $this->em->persist(new SudokuGrid(
                    (int) $sg['level'],
                    (string) $sg['tier'],
                    (string) $sg['label'],
                    (int) $sg['clues'],
                    (string) $sg['puzzle'],
                    (string) $sg['solution'],
                ));
                ++$sudokuAdded;
            }
        }

        $this->em->flush();

        $output->writeln(sprintf(
            '<info>Seed LudoHub terminé : +%d jeux, +%d grilles Sudoku, +%d pays, +%d questions Quiz.</info>',
            $gamesAdded,
            $sudokuAdded,
            $countriesAdded,
            $quizAdded
        ));

        return Command::SUCCESS;
    }
}
