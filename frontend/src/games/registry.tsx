import type { ComponentType } from 'react';
import type { GameComponentProps } from '@/games/types';
import { MotsCodesGame } from '@/games/MotsCodesGame';
import { MotsCachesGame } from '@/games/MotsCachesGame';
import { MotsCasesGame } from '@/games/MotsCasesGame';
import { MotsMelesGame } from '@/games/MotsMelesGame';
import { AnagrammeGame } from '@/games/AnagrammeGame';
import { MotusGame } from '@/games/MotusGame';
import { PenduGame } from '@/games/PenduGame';
import { QuizGame } from '@/games/QuizGame';
import { FlagsGame } from '@/games/FlagsGame';
import { CapitalsGame } from '@/games/CapitalsGame';
import { AvantApresGame } from '@/games/AvantApresGame';
import { FourPicsGame } from '@/games/FourPicsGame';
import { SudokuGame } from '@/games/SudokuGame';
import { MastermindGame } from '@/games/MastermindGame';
import { TrouveIntrusGame } from '@/games/TrouveIntrusGame';
import { PuzzleMathGame } from '@/games/PuzzleMathGame';
import { CalculsMentauxGame } from '@/games/CalculsMentauxGame';
import { NombresManquantsGame } from '@/games/NombresManquantsGame';
import { CompteEstBonGame } from '@/games/CompteEstBonGame';
import { MorpionGame } from '@/games/MorpionGame';
import { Puissance4Game } from '@/games/Puissance4Game';
import { MemoryClassiqueGame } from '@/games/MemoryClassiqueGame';
import { MemoryCouleursGame } from '@/games/MemoryCouleursGame';

export const GAME_REGISTRY: Record<string, ComponentType<GameComponentProps>> = {
  'mots-codes': MotsCodesGame,
  'mots-caches': MotsCachesGame,
  'mots-cases': MotsCasesGame,
  'mots-meles': MotsMelesGame,
  anagramme: AnagrammeGame,
  motus: MotusGame,
  pendu: PenduGame,
  quiz: QuizGame,
  flags: FlagsGame,
  capitals: CapitalsGame,
  'avant-apres': AvantApresGame,
  sudoku: SudokuGame,
  'four-pics': FourPicsGame,
  mastermind: MastermindGame,
  'trouve-intrus': TrouveIntrusGame,
  'puzzle-math': PuzzleMathGame,
  'calculs-mentaux': CalculsMentauxGame,
  'nombres-manquants': NombresManquantsGame,
  'compte-est-bon': CompteEstBonGame,
  morpion: MorpionGame,
  'puissance-4': Puissance4Game,
  'memory-classique': MemoryClassiqueGame,
  'memory-couleurs': MemoryCouleursGame,
};
