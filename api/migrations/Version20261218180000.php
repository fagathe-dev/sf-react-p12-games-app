<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261218180000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add sudoku_grid table for the 235 unique-solution Sudoku levels';
    }

    public function up(Schema $schema): void
    {
        $table = $schema->createTable('sudoku_grid');
        $table->addColumn('id', 'integer', ['autoincrement' => true]);
        $table->addColumn('level_number', 'integer');
        $table->addColumn('difficulty', 'string', ['length' => 24]);
        $table->addColumn('label', 'string', ['length' => 32]);
        $table->addColumn('clues_count', 'integer');
        $table->addColumn('puzzle', 'string', ['length' => 81]);
        $table->addColumn('solution', 'string', ['length' => 81]);
        $table->setPrimaryKey(['id']);
        $table->addUniqueIndex(['level_number'], 'uniq_sudoku_level_number');
    }

    public function down(Schema $schema): void
    {
        $schema->dropTable('sudoku_grid');
    }
}
