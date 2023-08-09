import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Stage } from '@shared/models/stages.model';
import { APPLICATION_STAGES } from '@shared/constants/stages';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { MainNavMenuService } from '@shared/components/hyr-ui/components/main-nav-menu/main-nav-menu.service';

@Component({
	selector: 'hyr-stages-list',
	templateUrl: './stages-list.component.html',
	styleUrls: ['./stages-list.component.scss'],
})
export class StagesListComponent implements OnInit, AfterViewInit {
	constructor(private currentUserService: CurrentUserService, private mainNavMenu: MainNavMenuService) {}

	ngOnInit(): void {
		this.mainNavMenu.displayMainNav$.subscribe(navBarStatus => {
			this.updateContainerWidth(window.outerWidth, navBarStatus);
		});
	}
	ngAfterViewInit(): void {
		this.updateContainerWidth(window.outerWidth);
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

	onResize($event: any): void {
		this.updateContainerWidth($event.target.outerWidth);
	}
	updateContainerWidth(value: number, navBarStatus?: boolean): void {
		const isSideBarClosed = navBarStatus || localStorage.getItem('navbarStatus') === 'true';
		if (this.stagesListContainer) {
			this.stagesListContainer.nativeElement.style.maxWidth = `calc( ${value}px - ( 5rem + ${
				isSideBarClosed ? 48 : 202
			}px))`;
		}
	}
}
