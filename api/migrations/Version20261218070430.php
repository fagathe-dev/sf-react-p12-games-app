<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20261218070430 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE app_user (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, email VARCHAR(180) NOT NULL, username VARCHAR(60) NOT NULL, roles CLOB NOT NULL, password VARCHAR(255) NOT NULL, is_verified BOOLEAN NOT NULL, created_at DATETIME NOT NULL)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_88BDF3E9E7927C74 ON app_user (email)');
        $this->addSql('CREATE TABLE country (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, iso_code VARCHAR(4) NOT NULL, name_fr VARCHAR(100) NOT NULL, capital_fr VARCHAR(100) NOT NULL, continent VARCHAR(60) NOT NULL, difficulty_tier INTEGER NOT NULL, flag_svg_spec CLOB NOT NULL)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_5373C96662B6A45E ON country (iso_code)');
        $this->addSql('CREATE TABLE crossword_grid (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, game_slug VARCHAR(64) NOT NULL, level_number INTEGER NOT NULL, name VARCHAR(100) NOT NULL, rows CLOB NOT NULL, words_h CLOB NOT NULL, words_v CLOB NOT NULL)');
        $this->addSql('CREATE TABLE daily_challenge (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, challenge_date VARCHAR(10) NOT NULL, game_slug VARCHAR(64) NOT NULL, level_number INTEGER NOT NULL, seed INTEGER NOT NULL, bonus_xp INTEGER NOT NULL, created_at DATETIME NOT NULL)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_560D904BA33130FC ON daily_challenge (challenge_date)');
        $this->addSql('CREATE TABLE four_pics_puzzle (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, word VARCHAR(64) NOT NULL, tiles CLOB NOT NULL)');
        $this->addSql('CREATE TABLE game (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, slug VARCHAR(64) NOT NULL, name VARCHAR(100) NOT NULL, category VARCHAR(32) NOT NULL, total_levels INTEGER NOT NULL, is_active BOOLEAN NOT NULL)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_232B318C989D9B62 ON game (slug)');
        $this->addSql('CREATE TABLE game_progress (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, max_unlocked_level INTEGER NOT NULL, user_id INTEGER NOT NULL, game_id INTEGER NOT NULL, CONSTRAINT FK_89450D60A76ED395 FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE, CONSTRAINT FK_89450D60E48FD905 FOREIGN KEY (game_id) REFERENCES game (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('CREATE UNIQUE INDEX uniq_user_game ON game_progress (user_id, game_id)');
        $this->addSql('CREATE INDEX IDX_89450D60A76ED395 ON game_progress (user_id)');
        $this->addSql('CREATE INDEX IDX_89450D60E48FD905 ON game_progress (game_id)');
        $this->addSql('CREATE TABLE intruder_puzzle (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, theme VARCHAR(80) NOT NULL, intruder VARCHAR(120) NOT NULL, others CLOB NOT NULL, explanation CLOB NOT NULL)');
        $this->addSql('CREATE TABLE level_completion (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, level_number INTEGER NOT NULL, stars INTEGER NOT NULL, best_time_ms INTEGER DEFAULT NULL, best_moves INTEGER DEFAULT NULL, completed_at DATETIME NOT NULL, progress_id INTEGER NOT NULL, CONSTRAINT FK_1F5228AF43DB87C9 FOREIGN KEY (progress_id) REFERENCES game_progress (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('CREATE UNIQUE INDEX uniq_progress_level ON level_completion (progress_id, level_number)');
        $this->addSql('CREATE INDEX IDX_1F5228AF43DB87C9 ON level_completion (progress_id)');
        $this->addSql('CREATE TABLE otp_code (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, email VARCHAR(180) NOT NULL, code_hash VARCHAR(255) NOT NULL, expires_at DATETIME NOT NULL, used_at DATETIME DEFAULT NULL)');
        $this->addSql('CREATE TABLE player_profile (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, theme VARCHAR(10) NOT NULL, sound_enabled BOOLEAN NOT NULL, xp INTEGER NOT NULL, current_streak INTEGER NOT NULL, favorite_game_slugs CLOB NOT NULL, user_id INTEGER NOT NULL, CONSTRAINT FK_E0A3554AA76ED395 FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_E0A3554AA76ED395 ON player_profile (user_id)');
        $this->addSql('CREATE TABLE quiz_question (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, section VARCHAR(40) NOT NULL, category VARCHAR(80) NOT NULL, question CLOB NOT NULL, options CLOB NOT NULL, correct_index INTEGER NOT NULL, explanation CLOB NOT NULL)');
        $this->addSql('CREATE TABLE refresh_token (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, token_hash VARCHAR(128) NOT NULL, expires_at DATETIME NOT NULL, user_id INTEGER NOT NULL, CONSTRAINT FK_C74F2195A76ED395 FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)');
        $this->addSql('CREATE UNIQUE INDEX UNIQ_C74F2195B3BC57DA ON refresh_token (token_hash)');
        $this->addSql('CREATE INDEX IDX_C74F2195A76ED395 ON refresh_token (user_id)');
        $this->addSql('CREATE TABLE timeline_event (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, year INTEGER NOT NULL, emoji VARCHAR(16) NOT NULL, title VARCHAR(180) NOT NULL, info CLOB NOT NULL)');
        $this->addSql('CREATE TABLE word_entry (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, game_slug VARCHAR(64) NOT NULL, level_number INTEGER NOT NULL, word VARCHAR(64) NOT NULL, hint VARCHAR(255) DEFAULT NULL, category VARCHAR(80) DEFAULT NULL)');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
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
        $this->addSql('DROP TABLE timeline_event');
        $this->addSql('DROP TABLE word_entry');
    }
}
