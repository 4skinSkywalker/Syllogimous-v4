import { Component, Input } from '@angular/core';
import { DialogRef } from '@angular/cdk/dialog';

@Component({
    selector: 'app-modal-level-change',
    templateUrl: './modal-level-change.component.html',
    styleUrls: ['./modal-level-change.component.css']
})
export class ModalLevelChangeComponent {
    @Input("title") title?: string;
    @Input("content") content?: string;
    @Input() previousTier?: string;
    @Input() nextTier?: string;
    @Input() premisesChange?: {
        category: string;
        previous: number;
        next: number;
        answerCount: number;
        right: number;
        wrong: number;
        timeout: number;
    };
    contents: string[] = [];

    constructor(
        public activeModal: DialogRef
    ) { }

    ngOnInit() {
        if (this.content) {
            this.contents = this.content.split("\n");
        }
    }
}
