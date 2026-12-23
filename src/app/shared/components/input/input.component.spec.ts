import { fakeAsync, tick } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { Subject, switchMap } from 'rxjs';
import { InputComponent } from './input.component';

describe('InputComponent autocomplete debounce', () => {
    let component: InputComponent;
    let input: HTMLInputElement;

    beforeEach(() => {
        component = new InputComponent(null as any);
        component.type = 'autocomplete';
        component.name = 'search';
        component.ngControl = new FormControl(null);
        component.options = ['apple', 'banana'];
        component.ngOnInit();
        input = document.createElement('input');
    });

    afterEach(() => component.ngOnDestroy());

    it('hides old results until the new query is ready and still allows selection', fakeAsync(() => {
        component.onSearchFocus('');
        expect(component.results).toEqual(['apple', 'banana']);
        input.value = 'ban';
        component.onSearchInput(input.value);
        expect(component.popupOpen).toBeFalse();
        expect(component.results).toEqual([]);
        expect(component.activeIndex).toBe(-1);
        component.onSearchKeydown({ key: 'Enter', target: input } as any);
        expect(component.ngControl.value).toBeNull();
        tick(200);
        expect(component.results).toEqual(['banana']);
        expect(component.popupOpen).toBeTrue();
        component.onSearchKeydown({ key: 'Enter', target: input, preventDefault: () => {} } as any);
        expect(component.ngControl.value).toBe('banana');
    }));

    it('searches again when editing back to the last debounced term', fakeAsync(() => {
        component.onSearchFocus('');
        component.onSearchInput('apple');
        tick(200);
        component.onSearchInput('apples');
        component.onSearchInput('apple');
        tick(200);
        expect(component.results).toEqual(['apple']);
        expect(component.popupOpen).toBeTrue();
    }));

    it('ignores a custom search response while new text is debouncing', fakeAsync(() => {
        component.ngOnDestroy();
        component = new InputComponent(null as any);
        component.type = 'autocomplete';
        component.name = 'search';
        component.ngControl = new FormControl(null);
        const responses = new Subject<readonly string[]>();
        component.customSearch = terms => terms.pipe(switchMap(() => responses));
        component.ngOnInit();
        component.onSearchFocus('');
        responses.next(['old']);
        component.onSearchInput('new');
        responses.next(['old response']);
        expect(component.popupOpen).toBeFalse();
        expect(component.results).toEqual([]);
        tick(200);
        responses.next(['new result']);
        expect(component.results).toEqual(['new result']);
        expect(component.popupOpen).toBeTrue();
    }));
});
