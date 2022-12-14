import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { SharedApplicationsList } from '@shared/models/shared-application.model';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { EvaluationFormLayoutService } from '../../../evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { getPaginationInitials } from '@shared/constants/general';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/pagination/pagination.service';

@Component({
	selector: 'hyr-shared-applications-list',
	templateUrl: './shared-applications-list.component.html',
	styleUrls: ['./shared-applications-list.component.scss'],
})
export class SharedApplicationsListComponent implements OnInit {
	@Output() filterChanged: EventEmitter<any> = new EventEmitter();
	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';
	sharedApplicationsList: SharedApplicationsList | null = null;
	pagination: Pagination = getPaginationInitials();
	evaluationFormLayoutContent = '';

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadSharedApplications(this.paginationService.pagination.page);
		});
		this.getActiveLayout();
	}

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}

	filterFormSubmitted(formGroupValue: any): void {
		this.filterChanged.emit(formGroupValue);
	}

	loadSharedApplications(page: number = 1): void {
		this.talentAcquisitionService.getSharedApplications({ page }).subscribe(response => {
			this.sharedApplicationsList = response;
			this.paginationService.setPagination(response.page, response.totalDocs, response.limit);
		});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
		scrollTo();
		this.paginationService.updateURL();
	}
}
