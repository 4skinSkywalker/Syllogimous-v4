import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { filter, tap } from 'rxjs';

export interface SearchRoute {
    title: string;
    path: string;
}

@Component({
    selector: 'app-search-router',
    templateUrl: './search-router.component.html',
    styleUrls: ['./search-router.component.css']
})
export class SearchRouterComponent {

    @Input("searchRoutes") searchRoutes!: SearchRoute[];

    cmpControl = new FormControl();
    cmpFormatter = (cmp: any) => cmp.title;

    highlight(result: string, term: string): { text: string; match: boolean }[] {
        if (!term) return [{ text: result, match: false }];
        const parts = result.split(new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
        return parts.map((text, index) => ({ text, match: index % 2 === 1 }));
    }

    constructor(
        private router: Router
    ) {

        this.cmpControl.valueChanges
            .pipe(
                filter(value => !!value),
                tap(value => this.router.navigateByUrl(value.path))
            )
            .subscribe();
    }
}
