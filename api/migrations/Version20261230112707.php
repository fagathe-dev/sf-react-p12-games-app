<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261230112707 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE app_user (id INT AUTO_INCREMENT NOT NULL, email VARCHAR(180) NOT NULL, username VARCHAR(60) NOT NULL, roles JSON NOT NULL, password VARCHAR(255) NOT NULL, is_verified TINYINT NOT NULL, created_at DATETIME NOT NULL, UNIQUE INDEX UNIQ_88BDF3E9E7927C74 (email), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE country (id INT AUTO_INCREMENT NOT NULL, iso_code VARCHAR(4) NOT NULL, name_fr VARCHAR(100) NOT NULL, capital_fr VARCHAR(100) NOT NULL, continent VARCHAR(60) NOT NULL, difficulty_tier INT NOT NULL, flag_svg_spec JSON NOT NULL, UNIQUE INDEX UNIQ_5373C96662B6A45E (iso_code), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE crossword_grid (id INT AUTO_INCREMENT NOT NULL, game_slug VARCHAR(64) NOT NULL, level_number INT NOT NULL, name VARCHAR(100) NOT NULL, `rows` JSON NOT NULL, words_h JSON NOT NULL, words_v JSON NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE daily_challenge (id INT AUTO_INCREMENT NOT NULL, challenge_date VARCHAR(10) NOT NULL, game_slug VARCHAR(64) NOT NULL, level_number INT NOT NULL, seed INT NOT NULL, bonus_xp INT NOT NULL, created_at DATETIME NOT NULL, UNIQUE INDEX UNIQ_560D904BA33130FC (challenge_date), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE four_pics_puzzle (id INT AUTO_INCREMENT NOT NULL, word VARCHAR(64) NOT NULL, tiles JSON NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE game (id INT AUTO_INCREMENT NOT NULL, slug VARCHAR(64) NOT NULL, name VARCHAR(100) NOT NULL, category VARCHAR(32) NOT NULL, total_levels INT NOT NULL, is_active TINYINT NOT NULL, UNIQUE INDEX UNIQ_232B318C989D9B62 (slug), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE game_progress (id INT AUTO_INCREMENT NOT NULL, max_unlocked_level INT NOT NULL, user_id INT NOT NULL, game_id INT NOT NULL, UNIQUE INDEX uniq_user_game (user_id, game_id), INDEX IDX_89450D60A76ED395 (user_id), INDEX IDX_89450D60E48FD905 (game_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE intruder_puzzle (id INT AUTO_INCREMENT NOT NULL, theme VARCHAR(80) NOT NULL, intruder VARCHAR(120) NOT NULL, others JSON NOT NULL, explanation LONGTEXT NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE level_completion (id INT AUTO_INCREMENT NOT NULL, level_number INT NOT NULL, stars INT NOT NULL, best_time_ms INT DEFAULT NULL, best_moves INT DEFAULT NULL, completed_at DATETIME NOT NULL, progress_id INT NOT NULL, UNIQUE INDEX uniq_progress_level (progress_id, level_number), INDEX IDX_1F5228AF43DB87C9 (progress_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE otp_code (id INT AUTO_INCREMENT NOT NULL, email VARCHAR(180) NOT NULL, code_hash VARCHAR(255) NOT NULL, expires_at DATETIME NOT NULL, used_at DATETIME DEFAULT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE player_profile (id INT AUTO_INCREMENT NOT NULL, theme VARCHAR(10) NOT NULL, sound_enabled TINYINT NOT NULL, xp INT NOT NULL, current_streak INT NOT NULL, favorite_game_slugs JSON NOT NULL, user_id INT NOT NULL, UNIQUE INDEX UNIQ_E0A3554AA76ED395 (user_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE quiz_question (id INT AUTO_INCREMENT NOT NULL, section VARCHAR(40) NOT NULL, category VARCHAR(80) NOT NULL, question LONGTEXT NOT NULL, options JSON NOT NULL, correct_index INT NOT NULL, explanation LONGTEXT NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE refresh_token (id INT AUTO_INCREMENT NOT NULL, token_hash VARCHAR(128) NOT NULL, expires_at DATETIME NOT NULL, user_id INT NOT NULL, UNIQUE INDEX UNIQ_C74F2195B3BC57DA (token_hash), INDEX IDX_C74F2195A76ED395 (user_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE sudoku_grid (id INT AUTO_INCREMENT NOT NULL, level_number INT NOT NULL, difficulty VARCHAR(24) NOT NULL, label VARCHAR(32) NOT NULL, clues_count INT NOT NULL, puzzle VARCHAR(81) NOT NULL, solution VARCHAR(81) NOT NULL, UNIQUE INDEX UNIQ_731A7321EF267EF5 (level_number), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE timeline_event (id INT AUTO_INCREMENT NOT NULL, year INT NOT NULL, emoji VARCHAR(16) NOT NULL, title VARCHAR(180) NOT NULL, info LONGTEXT NOT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE word_entry (id INT AUTO_INCREMENT NOT NULL, game_slug VARCHAR(64) NOT NULL, level_number INT NOT NULL, word VARCHAR(64) NOT NULL, hint VARCHAR(255) DEFAULT NULL, category VARCHAR(80) DEFAULT NULL, PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE game_progress ADD CONSTRAINT FK_89450D60A76ED395 FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE game_progress ADD CONSTRAINT FK_89450D60E48FD905 FOREIGN KEY (game_id) REFERENCES game (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE level_completion ADD CONSTRAINT FK_1F5228AF43DB87C9 FOREIGN KEY (progress_id) REFERENCES game_progress (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE player_profile ADD CONSTRAINT FK_E0A3554AA76ED395 FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE refresh_token ADD CONSTRAINT FK_C74F2195A76ED395 FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE game_progress DROP FOREIGN KEY FK_89450D60A76ED395');
        $this->addSql('ALTER TABLE game_progress DROP FOREIGN KEY FK_89450D60E48FD905');
        $this->addSql('ALTER TABLE level_completion DROP FOREIGN KEY FK_1F5228AF43DB87C9');
        $this->addSql('ALTER TABLE player_profile DROP FOREIGN KEY FK_E0A3554AA76ED395');
        $this->addSql('ALTER TABLE refresh_token DROP FOREIGN KEY FK_C74F2195A76ED395');
        $this->addSql('DROP TABLE app_user');
        $this->addSql('DROP TABLE country');
        $this->addSql('DROP TABLE crossword_grid');
        $this->addSql('DROP TABLE daily_challenge');
        $this->addSql('DROP TABLE four_pics_puzzle');
        $this->addSql('DROP TABLE game');
        $this->addSql('DROP TABLE game_progress');
        $this->addSql('DROP TABLE intruder_puzzle');
        $this->addSql('DROP TABLE level_completion');
        $this->addSql('DROP TABLE otp_code');
        $this->addSql('DROP TABLE player_profile');
        $this->addSql('DROP TABLE quiz_question');
        $this->addSql('DROP TABLE refresh_token');
        $this->addSql('DROP TABLE sudoku_grid');
        $this->addSql('DROP TABLE timeline_event');
        $this->addSql('DROP TABLE word_entry');
    }
}
