import { Component } from '@angular/core';
import { EnumQuestionType } from 'src/app/syllogimous/constants/question.constants';
import { TypeBasedStats } from 'src/app/syllogimous/models/stats.models';
import { StatsService } from 'src/app/syllogimous/services/stats.service';
import { GameService } from 'src/app/syllogimous/services/game.service';

@Component({
    selector: 'app-type-based-stats',
    templateUrl: './type-based-stats.component.html',
    styleUrls: ['./type-based-stats.component.css']
})
export class TypeBasedStatsComponent {
    premises = ['2', '3', '4', '5', '6+'];
    activeTabs: Record<string, string> = {};

    onTabKeydown(event: KeyboardEvent): void {
        const tabs = Array.from((event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('[role="tab"]'));
        const current = tabs.indexOf(event.target as HTMLButtonElement);
        if (current < 0) return;
        let next: number;
        switch (event.key) {
            case 'ArrowRight': next = (current + 1) % tabs.length; break;
            case 'ArrowLeft': next = (current - 1 + tabs.length) % tabs.length; break;
            case 'Home': next = 0; break;
            case 'End': next = tabs.length - 1; break;
            default: return;
        }
        event.preventDefault();
        tabs[next].click();
        tabs[next].focus();
    }

    EnumQuestionType = EnumQuestionType;
    types: EnumQuestionType[];
    typeBasedStats: TypeBasedStats;

    constructor(
        public game: GameService,
        private statsService: StatsService,
    ) {
        const { types, typeBasedStats } = this.statsService.calcStats();
        this.types = types;
        this.typeBasedStats = typeBasedStats;
    }
}
