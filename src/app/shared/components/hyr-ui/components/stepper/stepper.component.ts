import { AfterViewInit, Component, ContentChild, ElementRef, TemplateRef, ViewChild } from '@angular/core';
import { MainNavMenuService } from '../main-nav-menu/main-nav-menu.service';

@Component({
	selector: 'hyr-stepper',
	templateUrl: './stepper.component.html',
	styleUrls: ['./stepper.component.scss'],
})
export class StepperComponent implements AfterViewInit {
	leftDisabled = false;
	rightDisabled = false;
	@ViewChild('stagesListContainer') stagesListContainer!: ElementRef;
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	constructor(private mainNavMenu: MainNavMenuService) {}

	ngAfterViewInit(): void {
		this.mainNavMenu.displayMainNav$.subscribe(() => {
			this.updateContainerWidth();
		});
		this.updateContainerWidth();
		setTimeout(() => {
			this.checkScroll();
		}, 1000);
	}

	onResize(): void {
		this.updateContainerWidth();
		setTimeout(() => {
			this.checkScroll();
		}, 1000);
	}
	updateContainerWidth(): void {
		if (this.stagesListContainer) {
			setTimeout(() => {
				this.stagesListContainer.nativeElement.style.maxWidth = `calc( ${window.outerWidth}px - ( ${
					document.getElementsByClassName('navbar-container')[0].getBoundingClientRect().width
				}px + 50px))`;
			}, 1000);
		}
	}

	scrollLeft(): void {
		this.stagesListContainer.nativeElement.scrollLeft -= 150;
		this.checkScroll();
	}

	scrollRight(): void {
		this.stagesListContainer.nativeElement.scrollLeft += 150;
		this.checkScroll();
	}

	onScroll(): void {
		this.checkScroll();
	}

	checkScroll(): void {
		this.stagesListContainer.nativeElement.scrollLeft === 0
			? (this.leftDisabled = true)
			: (this.leftDisabled = false);

		const newScrollLeft =
			document.dir === 'rtl'
				? -this.stagesListContainer.nativeElement.scrollLeft
				: this.stagesListContainer.nativeElement.scrollLeft;
		const width = this.stagesListContainer.nativeElement.clientWidth;
		const scrollWidth = this.stagesListContainer.nativeElement.scrollWidth;
		scrollWidth - Math.round(newScrollLeft + width) === 0
			? (this.rightDisabled = true)
			: (this.rightDisabled = false);
		if (document.dir === 'rtl') {
			const leftDisabledClone = JSON.parse(JSON.stringify(this.leftDisabled));
			this.leftDisabled = this.rightDisabled;
			this.rightDisabled = leftDisabledClone;
		}
	}
}
