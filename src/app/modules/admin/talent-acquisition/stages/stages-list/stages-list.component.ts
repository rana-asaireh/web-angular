import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Stage } from '@shared/models/stages.model';
import { APPLICATION_STAGES } from '@shared/constants/stages';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';
import { BREAK_POINTS } from '@shared/constants/general';

@Component({
	selector: 'hyr-stages-list',
	templateUrl: './stages-list.component.html',
	styleUrls: ['./stages-list.component.scss'],
})
export class StagesListComponent implements OnInit, AfterViewInit {
	constructor(private currentUserService: CurrentUserService, private mainNavMenu: MainNavMenuService) {}

	ngOnInit(): void {
		this.mainNavMenu.displayMainNav$.subscribe(navBarStatus => {
			this.updateContainerWidth(window.innerWidth, navBarStatus);
		});
	}
	ngAfterViewInit(): void {
		this.updateContainerWidth(window.innerWidth);
		setTimeout(() => {
			this.checkScroll();
		}, 1000);
	}

	@Input() stagesList: Stage[] = [];
	@Input() activeStage: Stage = {
		_id: '',
		name: APPLICATION_STAGES.APPLICATION,
		fixed_name: APPLICATION_STAGES.APPLICATION,
		total_job_applications: 0,
		actions: [],
		order: 1,
		fixed: false,
		skippable: false,
		deletable: false,
		applications_count: 0,
		deleted: false,
		final_stage: false,
		count: 0,
	};
	@Output() stageSelected = new EventEmitter();
	@ViewChild('stagesListContainer') stagesListContainer!: ElementRef;

	APPLICATION_STAGES = APPLICATION_STAGES;
	CURRENT_LANGUAGE = this.currentUserService?.getCurrentLanguage()?.toUpperCase();
	leftDisabled = false;
	rightDisabled = false;

	onResize($event: any): void {
		this.updateContainerWidth($event.target.innerWidth);
		this.checkScroll();
	}
	updateContainerWidth(value: number, navBarStatus?: boolean): void {
		const isSideBarClosed = navBarStatus || localStorage.getItem('navbarStatus') === 'true';
		if (this.stagesListContainer) {
			this.stagesListContainer.nativeElement.style.maxWidth = `calc( ${value}px - ( 5rem + ${
				isSideBarClosed ? 48 : 202
			}px + ${window.innerWidth > BREAK_POINTS.lg ? 316 : 0}px))`;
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
