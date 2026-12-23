import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ModalService } from 'src/app/syllogimous/services/modal.service';
import { firstValueFrom } from 'rxjs';
import { LS_HISTORY, LS_PROPS } from 'src/app/syllogimous/constants/local-storage.constants';
import { EnumScreens } from 'src/app/syllogimous/constants/game.constants';
import { GameService } from 'src/app/syllogimous/services/game.service';
import { downloadFile } from 'src/app/utils/file';

@Component({
    selector: 'app-card-dropdown',
    templateUrl: './card-dropdown.component.html',
    styleUrls: ['./card-dropdown.component.scss']
})
export class CardDropdownComponent {
    EnumScreens = EnumScreens;
    isOpen = false;
    menuTop = 0;
    menuLeft = 0;

    @ViewChild('dropdownToggle') dropdownToggle!: ElementRef<HTMLButtonElement>;
    @ViewChild('dropdownMenu') dropdownMenu!: ElementRef<HTMLElement>;

    constructor(
        public game: GameService,
        public router: Router,
        private modalService: ModalService,
        private element: ElementRef<HTMLElement>,
    ) { }

    toggleMenu() {
        if (this.isOpen) {
            this.closeMenu();
            return;
        }
        this.isOpen = true;
        // The menu must be visible before its dimensions can be measured.
        setTimeout(() => {
            if (this.isOpen) { this.positionMenu(); }
        });
    }

    closeMenu(restoreFocus = false) {
        this.isOpen = false;
        if (restoreFocus) { this.dropdownToggle.nativeElement.focus(); }
    }

    onMenuClick(event: MouseEvent) {
        const target = event.target as HTMLElement;
        if (!target.closest('.dropdown-item')) { return; }
        const restoreFocus = !target.closest('[data-opens-dialog]')
            && this.dropdownMenu.nativeElement.contains(document.activeElement);
        this.closeMenu(restoreFocus);
    }

    onFocusOut(event: FocusEvent) {
        if (this.isOpen && event.relatedTarget && !this.element.nativeElement.contains(event.relatedTarget as Node)) {
            this.closeMenu();
        }
    }

    onToggleKeydown(event: KeyboardEvent) {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') { return; }
        event.preventDefault();
        if (!this.isOpen) { this.toggleMenu(); }
        setTimeout(() => {
            if (this.isOpen) { this.onMenuKeydown(event); }
        });
    }

    positionMenu() {
        const toggle = this.dropdownToggle.nativeElement.getBoundingClientRect();
        const menu = this.dropdownMenu.nativeElement.getBoundingClientRect();
        const margin = 8;
        this.menuLeft = Math.max(margin, Math.min(toggle.left, window.innerWidth - menu.width - margin));
        this.menuTop = toggle.bottom + menu.height <= window.innerHeight - margin
            ? toggle.bottom
            : Math.max(margin, toggle.top - menu.height);
    }

    onMenuKeydown(event: KeyboardEvent) {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) { return; }
        event.preventDefault();
        const items = Array.from(this.dropdownMenu.nativeElement.querySelectorAll<HTMLElement>('.dropdown-item'));
        if (!items.length) { return; }
        const current = items.indexOf(document.activeElement as HTMLElement);
        const index = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
            : event.key === 'ArrowDown' ? (current + 1) % items.length
            : (current <= 0 ? items.length - 1 : current - 1);
        items[index].focus();
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent) {
        if (this.isOpen && !this.element.nativeElement.contains(event.target as Node)) { this.closeMenu(); }
    }

    @HostListener('document:keydown.escape', ['$event'])
    onEscape(event: KeyboardEvent) {
        if (this.isOpen) {
            event.preventDefault();
            event.stopPropagation();
            this.closeMenu(true);
        }
    }

    @HostListener('window:resize')
    @HostListener('window:scroll')
    onViewportChange() {
        if (this.isOpen) { this.positionMenu(); }
    }

    ngAfterViewInit() {
        this.toggleDarkmode(true);
    }

    async resetGame(content: any) {
        if (await firstValueFrom(this.modalService.open(content, "Confirm reset").closed) !== true) { return; }

        for (const lsProp of LS_PROPS) {
            localStorage.removeItem(lsProp);
        }

        location.reload();
    }

    toggleDarkmode(initial = false) {
        if (!initial) {
            localStorage.setItem("darkmode", JSON.stringify(!this.getDarkmode()));
        }
        if (this.getDarkmode()) {
            document.querySelector("html")?.setAttribute("darkmode", "");
        } else {
            document.querySelector("html")?.removeAttribute("darkmode");
        }
    }

    getDarkmode() {
        return JSON.parse(localStorage.getItem("darkmode") || "false");
    }

    isSafari() {
        return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    }

    createFileInput() {
        const fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = ".json";
        fileInput.style.display = "none";
        return fileInput;
    }

    async import() {
        let importJson: string | null = null;

        if (this.isSafari()) {
            importJson = prompt("Paste your JSON here");
            if (!importJson || typeof importJson !== "string") {
                return alert("Invalid/missing JSON file");
            }
        } else {
            importJson = await new Promise(resolve => {
                const fileInput = this.createFileInput();
                fileInput.onchange = async (evt: any) => {
                    const file = evt.target.files[0];
                    if (!file) {
                        return alert("No JSON file selected");
                    }
        
                    resolve(await new Promise(resolve => {
                        const reader = new FileReader();
        
                        reader.onload = (e) => {
                            const importJson = e.target?.result;
                            if (!importJson || typeof importJson !== "string") {
                                return alert("Invalid JSON file");
                            }
        
                            resolve(importJson);
                        };
        
                        reader.readAsText(file);
                    }));
                };
                fileInput.click();
            });
        }

        if (!importJson || typeof importJson !== "string") {
            return alert("Invalid JSON file");
        }

        const confirmation = confirm("Importing will overwrite all existing settings. Are you sure?");
        if (!confirmation) {
            return;
        }

        const data = JSON.parse(importJson);
        for (const [key, value] of Object.entries(data)) {
            if (key === LS_HISTORY) {
                const parsed = JSON.parse(value as string).slice(0, 1000);
                localStorage.setItem(key, JSON.stringify(parsed));
            } else {
                localStorage.setItem(key, value as string);
            }
        }

        setTimeout(() => {
            alert("Import completed successfully!");
            window.location.reload();
        }, 400);
    }

    export() {
        const exportJson: Record<string, string> = {};
        for (const lsProp of LS_PROPS) {
            const propVal = localStorage.getItem(lsProp)
            if (propVal) {
                exportJson[lsProp] = propVal;
            }
        }

        downloadFile(
            new Blob([JSON.stringify(exportJson)], { type: "text/plain" }),
            `syllogimous-export_${new Date().toLocaleDateString("sv")}.json`
        );

        setTimeout(() => alert("Export completed successfully!"), 400);
    }
}
