import { Component } from '@angular/core';
import { GameService } from '../../services/game.service';

@Component({
    selector: 'app-intro',
    templateUrl: './intro.component.html'
})
export class IntroComponent {
    constructor(
        public game: GameService
    ) { }
}
