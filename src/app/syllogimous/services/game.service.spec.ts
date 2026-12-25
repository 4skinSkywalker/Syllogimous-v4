import { Subject } from 'rxjs';
import { Router } from '@angular/router';
import { EnumScreens } from '../constants/game.constants';
import { EnumQuestionType } from '../constants/question.constants';
import { LS_HISTORY, LS_SCORE } from '../constants/local-storage.constants';
import { Question } from '../models/question.models';
import { Settings } from '../models/settings.models';
import { GameComponent } from '../pages/game/game.component';
import { GameService } from './game.service';
import { GameTimerService } from './game-timer.service';
import { ModalService } from './modal.service';
import { ProgressAndPerformanceService } from './progress-and-performance.service';
import { StatsService } from './stats.service';

describe('answering a challenge', () => {
    let game: GameService;
    let progress: jasmine.SpyObj<ProgressAndPerformanceService>;
    let router: jasmine.SpyObj<Router>;
    let modal: jasmine.SpyObj<ModalService>;
    let timer: jasmine.SpyObj<GameTimerService>;
    let question: Question;
    let savedHistory: string | null;
    let savedScore: string | null;

    beforeEach(() => {
        savedHistory = localStorage.getItem(LS_HISTORY);
        savedScore = localStorage.getItem(LS_SCORE);
        localStorage.removeItem(LS_HISTORY);
        localStorage.removeItem(LS_SCORE);
        question = new Question(EnumQuestionType.Syllogism);
        question.isValid = true;
        spyOn(GameService.prototype, 'createSyllogism').and.returnValue(new Question(EnumQuestionType.Syllogism));
        router = jasmine.createSpyObj('Router', ['navigate']);
        modal = jasmine.createSpyObj('ModalService', ['open']);
        timer = jasmine.createSpyObj('GameTimerService', ['start', 'stop']);
        progress = jasmine.createSpyObj('ProgressAndPerformanceService', [
            'updateTrainingUnit', 'calcTrainingUnitPercentages', 'getTrainingUnitSettings',
            'restartTrainingUnit', 'getTrainingUnit', 'getToday', 'setDailyProgress'
        ]);
        progress.calcTrainingUnitPercentages.and.returnValue({ right: 0, wrong: 0, timeout: 0 } as any);
        progress.getTrainingUnitSettings.and.returnValue({ trainingUnitLength: 10 } as any);
        progress.getTrainingUnit.and.returnValue({ premises: 2 } as any);
        game = new GameService(modal, router, progress, timer);
        game.question = question;
    });

    afterEach(() => {
        if (savedHistory === null) localStorage.removeItem(LS_HISTORY); else localStorage.setItem(LS_HISTORY, savedHistory);
        if (savedScore === null) localStorage.removeItem(LS_SCORE); else localStorage.setItem(LS_SCORE, savedScore);
    });

    it('records an answer only once, including score, history and progress', async () => {
        await game.checkQuestion(true);
        const score = game.score;
        const answeredAt = question.answeredAt;
        await game.checkQuestion(false);
        expect(score).toBeGreaterThan(0);
        expect(game.score).toBe(score);
        expect(question.userAnswer).toBeTrue();
        expect(question.answeredAt).toBe(answeredAt);
        expect(game.questions.length).toBe(1);
        expect(progress.updateTrainingUnit).toHaveBeenCalledTimes(1);
        expect(progress.setDailyProgress).toHaveBeenCalledTimes(1);
        expect(router.navigate).toHaveBeenCalledTimes(1);
    });

    it('claims the question before waiting for a level-change modal', async () => {
        const closed = new Subject<void>();
        modal.open.and.returnValue({ componentInstance: {}, closed } as any);
        progress.calcTrainingUnitPercentages.and.returnValue({ right: 10, wrong: 0, timeout: 0 } as any);
        progress.getTrainingUnitSettings.and.returnValue({ trainingUnitLength: 10, premisesUpThreshold: 0.8 } as any);
        const first = game.checkQuestion(true);
        await game.checkQuestion(false);
        expect(progress.updateTrainingUnit).toHaveBeenCalledTimes(1);
        closed.next();
        await first;
        expect(game.questions.length).toBe(1);
        expect(question.userAnswer).toBeTrue();
    });

    it('blocks repeats after a timeout and permits a new question', async () => {
        await game.checkQuestion();
        await game.checkQuestion(true);
        expect(game.questions.length).toBe(1);
        expect(question.userAnswer).toBeUndefined();
        game.question = new Question(EnumQuestionType.Syllogism);
        game.question.isValid = true;
        await game.checkQuestion(true);
        expect(game.questions.length).toBe(2);
        expect(game.score).toBeGreaterThan(0);
    });

    it('also prevents duplicate playground history and daily progress', async () => {
        game.playgroundSettings = new Settings();
        await game.checkQuestion(true);
        await game.checkQuestion(false);
        expect(game.questions.length).toBe(1);
        expect(progress.setDailyProgress).toHaveBeenCalledTimes(1);
        expect(progress.updateTrainingUnit).not.toHaveBeenCalled();
    });

    it('redirects a revisited answered game before starting a timer', async () => {
        await game.checkQuestion(true);
        router.navigate.calls.reset();
        const component = new GameComponent(game, timer, {} as StatsService, router);
        component.timerType = '1';
        component.ngOnInit();
        expect(router.navigate).toHaveBeenCalledOnceWith([EnumScreens.Feedback]);
        expect(timer.start).not.toHaveBeenCalled();
    });
});
