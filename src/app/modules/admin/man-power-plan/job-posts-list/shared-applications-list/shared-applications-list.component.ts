import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { SharedApplicationsList } from '@shared/models/shared-application.model';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { EvaluationFormLayoutService } from '../../../evaluation-form/evaluation-form-layout-list/evaluation-form-layout.service';
import { getPaginationInitials, SHARED_ITEM_STATUS } from '@shared/constants/general';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { isNotNullable } from '@shared/utilities/object';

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
	params = { page: 1, status: SHARED_ITEM_STATUS.PENDING };

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			this.params = { page: 1, status: SHARED_ITEM_STATUS.PENDING };
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.params.page = this.paginationService.pagination.page;
			const status = params.get('status') || SHARED_ITEM_STATUS.PENDING + '';
			if (status) {
				this.params.status = parseInt(status, 10);
			}
			this.params = {
				...this.params,
				...{
					...(isNotNullable(params.get('job_title')) && { job_title: params.get('job_title') }),
					...(isNotNullable(params.get('date_from')) && { date_from: params.get('date_from') }),
					...(isNotNullable(params.get('date_to')) && { date_to: params.get('date_to') }),
				},
			};
			this.loadSharedApplications(this.params);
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

	loadSharedApplications(params: object): void {
		this.talentAcquisitionService.getSharedApplications(params).subscribe(response => {
			this.sharedApplicationsList = response;
			this.paginationService.setPagination(response.page, response.totalDocs, response.limit);
			scrollTo();
		});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
		scrollTo();
		this.paginationService.updateURL();
	}
}
