<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'quiz_question')]
class QuizQuestion
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 40)]
    private string $section;

    #[ORM\Column(length: 80)]
    private string $category;

    #[ORM\Column(type: 'text')]
    private string $question;

    /** @var list<string> */
    #[ORM\Column(type: 'json')]
    private array $options;

    #[ORM\Column]
    private int $correctIndex;

    #[ORM\Column(type: 'text')]
    private string $explanation;

    /** @param list<string> $options */
    public function __construct(
        string $section,
        string $category,
        string $question,
        array $options,
        int $correctIndex,
        string $explanation,
    ) {
        $this->section = $section;
        $this->category = $category;
        $this->question = $question;
        $this->options = $options;
        $this->correctIndex = $correctIndex;
        $this->explanation = $explanation;
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getSection(): string
    {
        return $this->section;
    }

    public function getCategory(): string
    {
        return $this->category;
    }

    public function getQuestion(): string
    {
        return $this->question;
    }

    /** @return list<string> */
    public function getOptions(): array
    {
        return $this->options;
    }

    public function getCorrectIndex(): int
    {
        return $this->correctIndex;
    }

    public function getExplanation(): string
    {
        return $this->explanation;
    }
}
