import { ProcessFiltersService } from 'src/app/modules/admin/talent-acquisition/candidate-search/candidates-list/process-filters.service';
import { Component, OnInit } from '@angular/core';
import { getPaginationInitials } from '@shared/constants';
import { AgencySharedJobsGetModel } from '@shared/models/agency-shared-jobs.model';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { downloadFile } from '@shared/utilities/download-file';
import { AgencyService } from '../services/agency.service';
import { FormGroup } from '@angular/forms';
import { FiltersSchemaService } from '../../job-seeker/jobs/all-jobs/filters-schema.service';

@Component({
	selector: 'hyr-shared-jobs-list',
	templateUrl: './shared-jobs-list.component.html',
	styleUrls: ['./shared-jobs-list.component.scss'],
})
export class SharedJobsListComponent implements OnInit {
	filterSections: FilterAccordionSection[] = [];
	sharedJobsList!: AgencySharedJobsGetModel;
	pagination: Pagination = getPaginationInitials();
	noResultsFound = false;
	params: { name: string; value: string }[] = [];
	filters: any;
	formGroup: FormGroup = new FormGroup({});
	constructor(
		private agencyService: AgencyService,
		private filterService: FiltersSchemaService,
		private processFilterService: ProcessFiltersService,
	) {}

	ngOnInit(): void {
		this.loadSharedJobs();
	}

	downloadBulkCvTemplate(): void {
		this.agencyService.getBulkCvTemplate().subscribe(fileData => {
			const blob = new Blob([fileData], {
				type: 'application/octet-stream',
			});
			downloadFile('template.xls', blob);
		});
	}

	fillFilterSections(filters: any): void {
		if (filters) {
			// make a copy of the previous selected filters
			const preFilters = { ...this.formGroup.value };
			this.filterSections = this.filterService.getFilterFacets(this.filters, this.filterSections);
			// give some time for left-side-filter to re-render
			setTimeout(() => {
				this.formGroup.patchValue(preFilters);
			}, 0);
		}
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		const formGroupValue = data.formGroupValue || data;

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
		this.params = this.processFilterService.process(filterSchema);
		this.loadSharedJobs();
	}

	loadSharedJobs(page: number = 1, reset = false): void {
		if (reset) {
			this.params = [];
		}
		this.agencyService.getSharedJobs({ page, ...this.params }).subscribe((data: any) => {
			const response = this.processFilterService.parseResponse({ data, page });
			const filters = response.filters;
			this.sharedJobsList = response.responseData;
			this.setPagination({
				page: this.pagination?.page,
				collectionSize: data?.hits?.total?.value,
				pageSize: data?.hits?.hits?.length,
			});
			this.fillFilterSections(filters);
			this.noResultsFound = !data?.hits?.hits?.length;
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
