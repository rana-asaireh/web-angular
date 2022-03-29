import { FiltersSchemaService } from './filters-schema.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';
import { TranslateService } from '@ngx-translate/core';
import { getPaginationInitials, LANGUAGE } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { JobPosts } from '@shared/models/job-post.model';
import { FilterAccordionSection, FilterValueSchema } from '@shared/models/filterAccordionSection.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { FormGroup } from '@angular/forms';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { translateDropDownField } from '@shared/utilities/translate-dropdown-fields';
import { scrollTo } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-all-jobs',
	templateUrl: './all-jobs.component.html',
	styleUrls: ['./all-jobs.component.scss'],
})
export class AllJobsComponent implements OnInit {
	@Input() isPublic = false;
	selectedCountryId = '';
	jobPosts: JobPosts = {
		docs: [],
		totalDocs: 0,
		totalPages: 0,
		limit: 0,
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
	reInitFilterCategoryList = false;
	disableReset = false;

	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		private translate: TranslateService,
		private changeRef: ChangeDetectorRef,
		private filterService: FiltersSchemaService,
		private processFilterService: ProcessFiltersService,
		private websiteSettingsService: WebsiteSettingsService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((webSiteSettings: WebsiteSettings) => {
			this.webSiteSettings = webSiteSettings;
		});
		this.translate.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			this.filterSections = this.loadFiltersSchema();
			this.filterChanged(null, true);
		});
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
				type: 'custom',
				key: 'years_of_experience',
				title: this.translate.instant('talent_acquisition.years_of_experience'),
				children: [
					{
						isRange: true,
						min: 0,
						max: 50,
						step: 1,
						key: 'years_of_experience',
						label: '',
					},
				],
			},
			{
				type: 'custom',
				key: 'expected_monthly_salary',
				title: `${this.translate.instant('job_seeker.expected_monthly_salary')} (${
					this.webSiteSettings?.default_currency
				})`,
				children: [
					{
						isRange: true,
						min: 0,
						max: 50000,
						step: 1,
						key: 'expected_monthly_salary',
						label: '',
					},
				],
			},
		];
		return filterSections;
	}

	getJobsList(page: number, isOnLoad = false): any {
		this.params = {
			...this.params,
			page,
			lang: this.currentUserService.getCurrentLanguage(),
		};
		this.jobSeekerJobsService.getPublicJobsList(this.params).subscribe((data: any) => {
			const response = this.processFilterService.parseResponse({ data, page });
			this.filters = response.filters;

			// if arabic then translate data values
			if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
				response.responseData.docs.map((item: any) => {
					translateDropDownField(item.extra_details.job_city);
					translateDropDownField(item.extra_details.job_country);
				});
			}

			this.jobPosts = response.responseData;
			this.setPagination(this.pagination?.page, data?.hits?.total?.value, this.pagination.pageSize);
			if (isOnLoad || this.reInitFilterCategoryList) {
				this.fillFilterSections(true);
			}
			this.disableReset = false;
			scrollTo();
		});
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

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(page: any): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.getJobsList(page);
	}

	submitSearch(event: any): void {
		this.reInitFilterCategoryList = false;

		this.filterChanged(event, false, true);
		setTimeout(() => {
			this.reInitFilterCategoryList = true;
		});
	}

	filterChanged(event: any, isOnLoad = true, keepUrl = false): void {
		const formGroupValue = event?.formGroupValue || event;
		this.filterSchema = [
			{
				name: 'country',
				control: formGroupValue?.country,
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
				control: formGroupValue?.years_of_experience?.years_of_experience?.from,
				single: true,
			},
			{
				name: 'years_of_experience_to',
				control: formGroupValue?.years_of_experience?.years_of_experience?.to,
				single: true,
				limit: formGroupValue?.years_of_experience?.years_of_experience?.toEqualsMax,
			},
			{
				name: 'expected_monthly_salary_from',
				control: formGroupValue?.expected_monthly_salary?.expected_monthly_salary?.from,
				single: true,
			},
			{
				name: 'expected_monthly_salary_to',
				control: formGroupValue?.expected_monthly_salary?.expected_monthly_salary?.to,
				single: true,
				limit: formGroupValue?.expected_monthly_salary?.expected_monthly_salary?.toEqualsMax,
			},
		];
		this.params = this.processFilterService.processFilters(this.filterSchema, isOnLoad, keepUrl);

		this.params = {
			...this.params,
			lang: this.currentUserService.getCurrentLanguage(),
		};

		this.getJobsList(1, isOnLoad);
	}

	reset(): void {
		this.disableReset = true;
		this.reInitFilterCategoryList = false;
		this.processFilterService.resetUrlFilters(this.filterSchema);
		this.params = {};
		this.filterSections = this.loadFiltersSchema();
		this.formGroup.reset();
		this.getJobsList(1, true);
		setTimeout(() => {
			this.reInitFilterCategoryList = true;
		});
	}
}
