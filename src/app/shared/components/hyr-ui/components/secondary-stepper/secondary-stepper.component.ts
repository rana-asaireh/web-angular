import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-secondary-stepper',
	templateUrl: './secondary-stepper.component.html',
	styleUrls: ['./secondary-stepper.component.scss'],
})
export class secondaryStepperComponent implements OnInit {
	@Input() steps?: any[];
	@Input() title = '';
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
}
