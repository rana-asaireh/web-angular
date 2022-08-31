import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { AgencySharedJobsGetModel } from '@shared/models/agency-shared-jobs.model';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { AgencyService } from '../services/agency.service';
import { FormGroup } from '@angular/forms';
import { FiltersSchemaService } from '../../job-seeker/jobs/all-jobs/filters-schema.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { USER_TYPES } from '@shared/constants/users';
import { getPaginationInitials } from '@shared/constants/general';

@Component({
	selector: 'hyr-shared-jobs-list',
	templateUrl: './shared-jobs-list.component.html',
	styleUrls: ['./shared-jobs-list.component.scss'],
})
export class SharedJobsListComponent implements OnInit {
	@Input() agencyId = '';
	filterSections: FilterAccordionSection[] = [];
	sharedJobsList!: AgencySharedJobsGetModel;
	pagination: Pagination = getPaginationInitials();
	noResultsFound = false;
	params: any = {};
	filters: any;
	formGroup: FormGroup = new FormGroup({});
	USER_TYPES = USER_TYPES;

	constructor(
		private agencyService: AgencyService,
		private filterService: FiltersSchemaService,
		private processFilterService: ProcessFiltersService,
		private translateService: TranslateService,
		private ref: ChangeDetectorRef,
		private translate: TranslateService,
		public currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.translate.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.loadFilterSchema();
			this.filterChanged(undefined, true);
		});
	}

	downloadBulkCvTemplate(): void {
		this.agencyService.getBulkCvTemplate().subscribe((fileData: { file_key: string }) => {
			downloadFile(
				apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileData.file_key)),
				fileData.file_key,
			);
		});
	}

	loadFilterSchema(): void {
		this.ref.detectChanges();
		this.filterSections = [
			{
				type: 'custom',
				key: 'professionalInformation',
				title: this.translateService.instant('agency.professional_information'),
				children: [
					{
						type: 'subSection',
						key: 'sector',
						title: this.translateService.instant('talent_acquisition.sector'),
						children: [],
					},
					{
						type: 'subSection',
						key: 'functional_area',
						title: this.translateService.instant('agency.functional_area'),
						children: [],
					},
					{
						type: 'subSection',
						key: 'job_type',
						title: this.translateService.instant('agency.job_type'),
						children: [],
					},
				],
			},
		];
	}

	fillFilterSections(filters: any, isOnLoad = false): void {
		if (filters) {
			// make a copy of the previous selected filters
			const preFilters = { ...this.formGroup.value };
			this.filterSections = this.filterService.getFilterFacets(filters, this.filterSections);
			this.processFilterService.patchPreviousFilters(this.formGroup, preFilters, this.filterSections, isOnLoad);
		}
	}

	filterChanged(data?: { section: FilterAccordionSection; formGroupValue: any }, isOnLoad = false): void {
		const formGroupValue = data?.formGroupValue || data;

		const filterSchema = [
			{
				name: 'functional_area',
				control: formGroupValue?.professionalInformation?.functional_area,
			},
			{
				name: 'sector',
				control: formGroupValue?.professionalInformation?.sector,
			},
			{
				name: 'job_type',
				control: formGroupValue?.professionalInformation?.job_type,
			},
			{
				name: 'term',
				control: formGroupValue?.query,
				single: true,
			},
		];
		this.params = this.processFilterService.processFilters(filterSchema, isOnLoad);
		this.loadSharedJobs(1, false, isOnLoad);
	}

	loadSharedJobs(page: number = 1, reset = false, isOnLoad = false): void {
		if (reset) {
			this.params = [];
		}
		if (this.agencyId) {
			this.params = {
				...this.params,
				agency: this.agencyId,
			};
		}
		this.agencyService.getSharedJobs({ page, ...this.params }).subscribe((data: any) => {
			const response = this.processFilterService.parseResponse({ data, page });
			const filters = response.filters;
			this.sharedJobsList = response.responseData;
			this.setPagination({
				page: this.pagination?.page,
				collectionSize: data?.hits?.total?.value,
				pageSize: this.pagination.pageSize,
			});
			this.fillFilterSections(filters, isOnLoad);
			this.noResultsFound = !data?.hits?.hits?.length;
			scrollTo();
		});
	}

	setPagination(pagination: { page: number; collectionSize: number; pageSize: number }): void {
		this.pagination = pagination;
	}

	changePage(event: any): void {
		this.setPagination({
			page: event,
			collectionSize: this.pagination.collectionSize,
			pageSize: this.pagination.pageSize,
		});
		this.loadSharedJobs(this.pagination.page);
	}
}
