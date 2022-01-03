import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { getPaginationInitials } from '@shared/constants';
import { Applicants } from '@shared/models/applicant';
import { FilterAccordionSection, FilterValueSchema } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { FiltersSchemaService } from '../all-jobs/filters-schema.service';
import { JobsService } from '../services/jobs.service';

@Component({
	selector: 'hyr-my-jobs',
	templateUrl: './my-jobs.component.html',
	styleUrls: ['./my-jobs.component.scss'],
})
export class MyJobsComponent implements OnInit {
	myJobsList: Applicants = {
		docs: [],
		page: 1,
		limit: 10,
		totalDocs: 0,
		totalPages: 0,
	};
	searchTerm = '';
	pagination: Pagination = getPaginationInitials();
	filterSections: FilterAccordionSection[] = [];
	filters = {};
	formGroup: FormGroup = new FormGroup({});
	params = {};
	defaultFiltersData: FilterAccordionSection[] = [];
	webSiteSettings: WebsiteSettings | null = null;
	filterSchema!: FilterValueSchema[];

	constructor(
		private jobsService: JobsService,
		private userService: CurrentUserService,
		private translate: TranslateService,
		private changeRef: ChangeDetectorRef,
		private filterService: FiltersSchemaService,
		private processFilterService: ProcessFiltersService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((webSiteSettings: WebsiteSettings) => {
			this.webSiteSettings = webSiteSettings;
		});
		this.translate.getTranslation(this.userService.getCurrentLanguage()).subscribe(() => {
			this.filterSections = this.loadFiltersSchema();
			this.filterChanged(null, true);
		});
	}

	loadMyJobs(isOnLoad = false): void {
		this.params = {
			...this.params,
			page: this.pagination.page,
			lang: this.userService.getCurrentLanguage(),
		};
		this.jobsService.getMyJobs(this.userService.getUserData().user._id, this.params).subscribe(data => {
			const response = this.processFilterService.parseResponse({ data, page: this.pagination.page });
			this.myJobsList = response.responseData;
			this.filters = response.filters;
			this.setPagination(this.myJobsList.page, this.myJobsList.totalDocs, this.myJobsList.limit);
			this.fillFilterSections(isOnLoad);
		});
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(page: any): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadMyJobs();
	}

	loadFiltersSchema(): FilterAccordionSection[] {
		this.changeRef.detectChanges();
		const filterSections: FilterAccordionSection[] = [
			{
				type: 'accordion',
				key: 'country',
				title: this.translate.instant('job_seeker.country'),
				dropDownChildren: true,
				children: [],
			},
			{
				type: 'accordion',
				key: 'city',
				title: this.translate.instant('job_seeker.city'),
				dropDownChildren: true,
				children: [],
			},
			{
				type: 'accordion',
				key: 'sector',
				title: this.translate.instant('job_seeker.sector'),
				dropDownChildren: true,
				children: [],
			},
			{
				type: 'accordion',
				key: 'functional_area',
				title: this.translate.instant('job_seeker.functional_area'),
				dropDownChildren: true,
				children: [],
			},
			{
				type: 'accordion',
				key: 'experience_level',
				title: this.translate.instant('job_seeker.experience_level'),
				dropDownChildren: true,
				children: [],
			},
			{
				type: 'accordion',
				key: 'highest_education',
				title: this.translate.instant('job_seeker.highest_education'),
				dropDownChildren: true,
				children: [],
			},
			{
				type: 'input-range',
				key: 'years_of_experience',
				title: this.translate.instant('job_seeker.years_of_experience'),
				min: 0,
				max: 50,
				step: 1,
				children: [],
			},
			{
				type: 'input-range',
				key: 'expected_monthly_salary',
				title: `${this.translate.instant('job_seeker.expected_monthly_salary')} (${
					this.webSiteSettings?.default_currency
				})`,
				min: 0,
				max: 50000,
				step: 1,
				children: [],
			},
		];
		return filterSections;
	}

	fillFilterSections(isOnLoad = false): void {
		if (this.filters) {
			// make a copy of the previous selected filters
			const preFilters = { ...this.formGroup.value };
			this.filterSections = this.filterService.getFilterFacets(this.filters, this.filterSections);
			// attach selected values to the form
			this.processFilterService.patchPreviousFilters(this.formGroup, preFilters, this.filterSections, isOnLoad);
		}
	}

	filterChanged(event: any, isOnLoad = false): void {
		const formGroupValue = event?.formGroupValue || event;
		this.filterSchema = [
			{
				name: 'country',
				control: formGroupValue?.country,
				type: 'dropdown',
			},
			{
				name: 'city',
				control: formGroupValue?.city,
				type: 'dropdown',
			},
			{
				name: 'functional_area',
				control: formGroupValue?.functional_area,
				type: 'dropdown',
			},
			{
				name: 'sector',
				control: formGroupValue?.sector,
				type: 'dropdown',
			},
			{
				name: 'highest_education',
				control: formGroupValue?.highest_education,
				type: 'dropdown',
			},
			{
				name: 'experience_level',
				control: formGroupValue?.experience_level,
				type: 'dropdown',
			},
			{
				name: 'term',
				control: formGroupValue?.query,
				single: true,
			},
			{
				name: 'years_of_experience_from',
				control: formGroupValue?.years_of_experience?.from,
				single: true,
			},
			{
				name: 'years_of_experience_to',
				control: formGroupValue?.years_of_experience?.to,
				single: true,
				limit: formGroupValue?.years_of_experience?.toEqualsMax,
			},
			{
				name: 'expected_monthly_salary_from',
				control: formGroupValue?.expected_monthly_salary?.from,
				single: true,
			},
			{
				name: 'expected_monthly_salary_to',
				control: formGroupValue?.expected_monthly_salary?.to,
				single: true,
				limit: formGroupValue?.expected_monthly_salary?.toEqualsMax,
			},
		];
		this.params = this.processFilterService.processFilters(this.filterSchema, isOnLoad);
		this.params = {
			...this.params,
			lang: this.userService.getCurrentLanguage(),
		};
		this.loadMyJobs(isOnLoad);
	}

	reset(): void {
		this.processFilterService.resetUrlFilters(this.filterSchema);
		this.params = {};
		this.formGroup.reset();
		this.loadMyJobs();
	}
}
