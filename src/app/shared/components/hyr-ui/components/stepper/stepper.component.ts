import { AfterViewInit, Component, ContentChild, ElementRef, TemplateRef, ViewChild } from '@angular/core';

@Component({
	selector: 'hyr-stepper',
	templateUrl: './stepper.component.html',
	styleUrls: ['./stepper.component.scss'],
})
export class StepperComponent implements AfterViewInit {
	@ViewChild('stagesListContainer') stagesListContainer!: ElementRef;
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<ElementRef>;
	leftDisabled = true;
	rightDisabled = true;
	constructor() {}

	ngAfterViewInit() {
		/* Note: If the passed data is fetched or need sometime to be available
		make sure to add ngIf with the condition of this data to properly checkScroll(show arrows)
		ex: <hyr-stepper *ngIf='data?.length'></hyr-stepper>
		*/
		this.checkScroll();
	}

	onResize(): void {
		this.checkScroll();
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
