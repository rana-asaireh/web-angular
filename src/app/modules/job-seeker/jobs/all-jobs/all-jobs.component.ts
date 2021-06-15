import { FiltersSchemaService } from './filters-schema.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';
import { TranslateService } from '@ngx-translate/core';
import { getPaginationInitials } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { JobPosts } from '@shared/models/job-post.model';
import { FilterAccordionSection, Filters } from '@shared/models/filterAccordionSection.model';
import { Observable } from 'rxjs';
import { ProccessFiltersService } from 'src/app/modules/admin/talent-acquisition/candidate-search/candidates-list/proccess-filters.service';
import { Hit, Aggregations, AggregationBucket } from '@shared/models/elastic.model';
import { FormGroup } from '@angular/forms';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-all-jobs',
	templateUrl: './all-jobs.component.html',
	styleUrls: ['./all-jobs.component.scss'],
})
export class AllJobsComponent implements OnInit {
	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		private translate: TranslateService,
		private changeRef: ChangeDetectorRef,
		private filterService: FiltersSchemaService,
		private proccessFilterService: ProccessFiltersService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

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

	ngOnInit(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe((webSiteSettings: WebsiteSettings) => {
			this.webSiteSettings = webSiteSettings;
			this.filterSections = this.loadFiltersSchema();
			this.filterChanged(null);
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

	loadFiltersData(): void {
		const filterSections = this.loadFiltersSchema();
		this.filterService.getSchema(filterSections).subscribe((result: any) => {
			Object.keys(filterSections).forEach((index: any) => {
				if (filterSections[index]?.dropDownChildren) {
					filterSections[index].children = this.filterService.getSectionChildren(
						result[filterSections[index].key],
					);
				}
			});
			this.filterSections = filterSections;
		});
	}
	searchUpdated(event: any): void {
		let loadData: Observable<any> = new Observable();
		switch (event.key) {
			case 'country':
				loadData = this.filterService.getCountriesList(event?.event.control?.value);
				break;
			case 'sector':
				loadData = this.filterService.getSectorsList(event?.event.control?.value);
				break;
			case 'functional_area':
				loadData = this.filterService.getFunctionalAreasList(event?.event.control?.value);
				break;
			case 'experience_level':
				loadData = this.filterService.getExperienceLevelsList(event?.event.control?.value);
				break;
			case 'highest_education':
				loadData = this.filterService.getEducationQualificationsList(event?.event.control?.value);
				break;
			default:
				break;
		}
		if (loadData) {
			loadData?.subscribe((data: any) => {
				const filterIndex = this.filterService.getFilterItemIndex(event.key, this.filterSections);
				this.jobSeekerJobsService.fillDropDownOption(data.docs).then((list: any) => {
					this.filterSections[filterIndex].children = list;
				});
				this.searchTerm = event.event.control?.value;
				this.filterSections = [...this.filterSections];
			});
		}
	}

	getJobsList(page: number): any {
		this.params = {
			...this.params,
			page,
		};
		this.jobSeekerJobsService.getPublicJobsList(this.params).subscribe((data: any) => {
			this.jobPosts = data;
			this.setPagination(page, data.totalDocs, data.limit);
			const jobPosts = data?.hits?.hits?.map((item: Hit) => {
				return {
					...item._source,
					_id: item._id,
				};
			});
			this.jobPosts = {
				docs: jobPosts?.length ? jobPosts : [],
				page: page || 1,
				limit: 10,
				// TODO: convert limit to dynamic
				totalPages: (data?.hits?.total?.value || 10) / 10,
				totalDocs: data?.hits?.total?.value,
			};
			const filters: Filters = {};
			if (data?.aggregations) {
				Object.keys(data?.aggregations).forEach(key => {
					const item: Aggregations = data.aggregations[key];
					if (item.buckets?.length) {
						filters[key] = item.buckets?.map((bucket: AggregationBucket) => {
							return {
								_id: bucket.key,
								count: bucket.doc_count,
								job_post: bucket.value?.buckets[0]?.key,
								value: {
									_id: bucket.key,
									job_post: bucket.value?.buckets[0]?.key,
								},
							};
						});
					} else {
						filters[key] = item;
					}
				});
			}

			this.filters = filters;
			this.fillFilterSections();
			this.setPagination(this.pagination?.page, data?.hits?.total?.value, 10);
		});
	}
	fillFilterSections(): void {
		if (this.filters) {
			// make a copy of teh previous selected filters
			const preFilters = { ...this.formGroup.value };
			this.filterSections = this.filterService.getFilterFacets(this.filters, this.filterSections);
			// give some time for left-side-filter to re-render
			setTimeout(() => {
				this.formGroup.patchValue(preFilters);
			}, 100);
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

	filterChanged(event: any): void {
		const formGroupValue = event?.formGroupValue || event;
		const filterSchema = [
			{
				name: 'country',
				control: formGroupValue?.country,
			},
			{
				name: 'functional_area',
				control: formGroupValue?.functional_area,
			},
			{
				name: 'sector',
				control: formGroupValue?.sector,
			},
			{
				name: 'highest_education',
				control: formGroupValue?.highest_education,
			},
			{
				name: 'experience_level',
				control: formGroupValue?.experience_level,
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
		this.params = this.proccessFilterService.proccess(filterSchema);
		this.params = {
			...this.params,
			activity_status: 'published',
		};
		this.getJobsList(1);
	}

	reset(): void {
		this.params = {};
		this.jobPosts = {
			docs: [],
			totalDocs: 0,
			totalPages: 0,
			limit: 0,
		};
		this.formGroup.reset();
		this.loadFiltersData();
	}
}
