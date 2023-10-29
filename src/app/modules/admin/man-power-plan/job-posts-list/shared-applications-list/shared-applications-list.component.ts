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
import { isNotNullable, objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { SharedFilter } from '@shared/models/shared-offers.model';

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
	params: SharedFilter = { page: 1, status: SHARED_ITEM_STATUS.PENDING };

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
					...(isNotNullable(params.get('job_title')) && { job_title: params.get('job_title') || undefined }),
					...(isNotNullable(params.get('date_from')) && { date_from: params.get('date_from') || undefined }),
					...(isNotNullable(params.get('date_to')) && { date_to: params.get('date_to') || undefined }),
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
	}

	exportExcel(): void {
		this.talentAcquisitionService
			.exportExcelSharedProfile(
				objectWithoutNullableDataV2({ ...this.params, status: String(this.params?.status), page: undefined }),
			)
			.subscribe((file: { file_key: string }) => {
				downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(file.file_key)));
			});
	}
}
