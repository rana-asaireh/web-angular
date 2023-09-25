import { AfterViewInit, Component, ContentChild, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MainNavMenuService } from '../main-nav-menu/main-nav-menu.service';

@Component({
	selector: 'hyr-stepper',
	templateUrl: './stepper.component.html',
	styleUrls: ['./stepper.component.scss'],
})
export class StepperComponent implements OnInit, AfterViewInit {
	leftDisabled = false;
	rightDisabled = false;
	@ViewChild('stagesListContainer') stagesListContainer!: ElementRef;
	@ContentChild('itemTemplate') itemTemplateRef!: TemplateRef<any>;
	constructor(private mainNavMenu: MainNavMenuService) {}

	ngOnInit(): void {
		this.mainNavMenu.displayMainNav$.subscribe(navBarStatus => {
			console.log(navBarStatus);
			this.updateContainerWidth(window.innerWidth, navBarStatus);
		});
	}
	ngAfterViewInit(): void {
		this.updateContainerWidth(window.innerWidth);
		setTimeout(() => {
			this.checkScroll();
		}, 1000);
	}

	onResize($event: any): void {
		this.updateContainerWidth($event.target.innerWidth);
		this.checkScroll();
	}
	updateContainerWidth(
		value: number,
		navBarStatus?: boolean,
		sideBarStatus: boolean = this.mainNavMenu.hideSlider,
	): void {
		const isSideBarClosed = navBarStatus || localStorage.getItem('navbarStatus') === 'true';
		console.log(isSideBarClosed, isSideBarClosed ? 48 : 202);
		if (this.stagesListContainer) {
			this.stagesListContainer.nativeElement.style.maxWidth = `calc( ${value}px - ( 5rem + ${
				isSideBarClosed ? 48 : 202
			}px + ${!sideBarStatus ? 316 : 0}px))`;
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
