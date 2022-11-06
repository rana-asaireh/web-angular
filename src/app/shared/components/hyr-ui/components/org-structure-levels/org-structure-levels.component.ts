import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-org-structure-levels',
	templateUrl: './org-structure-levels.component.html',
	styleUrls: ['./org-structure-levels.component.scss'],
})
export class OrgStructureLevelsComponent implements OnInit {
	@Input() levels: { name: string; id: string; selectedUnits: any[]; unitsStr: string }[] = [];
	SCROLL_STEP = 38;
	showMainScrollArrows = true;
	showMainRightScrollArrows = false;
	showMainLeftScrollArrows = false;

	constructor() {}

	ngOnInit(): void {
		this.handleLevelsScroll();
	}

	handleLevelsScroll(): void {
		const mainNav = document.getElementById('main-nav') as any;

		// if offsetWidth not equal scrollWidth then we should show scroll arrows
		if (mainNav.offsetWidth !== mainNav.scrollWidth) {
			this.showMainScrollArrows = true;
		}

		addEventListener('resize', () => {
			// if offsetWidth not equal scrollWidth then we should show scroll arrows
			this.showMainScrollArrows = mainNav.offsetWidth !== mainNav.scrollWidth;
		});

		mainNav.addEventListener('scroll', () => {
			this.showMainScrollArrows = true;
			// scrolled to end, then we should hide right arrow
			if (mainNav.offsetWidth + mainNav.scrollLeft >= mainNav.scrollWidth) {
				this.showMainRightScrollArrows = false;
				this.showMainLeftScrollArrows = true;
			}
			//scroll to start should hide the left arrow
			else if (mainNav.scrollLeft < 30) {
				this.showMainRightScrollArrows = true;
				this.showMainLeftScrollArrows = false;
			} else {
				this.showMainRightScrollArrows = true;
				this.showMainLeftScrollArrows = true;
			}
		});
	}

	scrollToRight(): void {
		const element = document.getElementById('main-nav') as any;
		element.scrollLeft += this.SCROLL_STEP;
	}

	scrollToLeft(): void {
		const element = document.getElementById('main-nav') as any;
		element.scrollLeft -= this.SCROLL_STEP;
	}

	findOverflows(): boolean {
		const element = document.getElementById('main-nav') as any;
		return element.scrollWidth > element.offsetWidth;
	}
	canScroll(el: any, scrollAxis: any) {
		if (0 === el[scrollAxis]) {
			el[scrollAxis] = 1;
			if (1 === el[scrollAxis]) {
				el[scrollAxis] = 0;
				return true;
			}
		} else {
			return true;
		}
		return false;
	}

	isScrollableX(el: any) {
		return (
			el.scrollWidth > el.clientWidth &&
			this.canScroll(el, 'scrollLeft') &&
			'hidden' !== getComputedStyle(el).overflowX
		);
	}
}
