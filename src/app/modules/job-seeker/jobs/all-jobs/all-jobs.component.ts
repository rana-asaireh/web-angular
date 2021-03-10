import { Component, OnInit } from '@angular/core';
import { JobSeekerJobsService } from '../job-seeker-jobs.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { DROPDOWN_VALUES_SECTION_TYPES, getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { CountriesAndCitiesService } from '../../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { SectorsService } from '../../../admin/dropdown-values/sectors/sectors.service';
import { ExperienceLevelsService } from '../../../admin/dropdown-values/experience-levels/experience-levels.service';
import { FunctionalAreasService } from '../../../admin/dropdown-values/functional-area/functional-areas.service';
import { EducationLevelsService } from '../../../admin/dropdown-values/education-levels/education-levels.service';
import { Pagination } from '@shared/models/pagination.model';
import { combineLatest, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Filter } from '@shared/models/filter';
import { scrollTo } from '@shared/utilities/scroll-to';
import { JobPosts } from '@shared/models/job-post.model';

@Component({
	selector: 'hyr-all-jobs',
	templateUrl: './all-jobs.component.html',
	styleUrls: ['./all-jobs.component.scss'],
})
export class AllJobsComponent implements OnInit {
	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		private toastService: ToastService,
		private translate: TranslateService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private sectorsService: SectorsService,
		private experienceLevelsService: ExperienceLevelsService,
		private functionalAreasService: FunctionalAreasService,
		private educationLevelsService: EducationLevelsService,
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
	filterSections: Filter[] = [];

	ngOnInit(): void {
		this.getJobsList(1);
		this.loadFiltersData();
	}

	loadFiltersData(): void {
		combineLatest([
			this.getCountriesList().pipe(catchError(error => of(error))),
			this.getSectorsList().pipe(catchError(error => of(error))),
			this.getFunctionalAreasList().pipe(catchError(error => of(error))),
			this.getExperienceLevelsList().pipe(catchError(error => of(error))),
			this.getEducationQualificationsList().pipe(catchError(error => of(error))),
		]).subscribe(
			([countriesList, sectorsList, functionalAreasList, experienceLevelsList, educationQualificationsList]) => {
				this.filterSections = [
					{
						type: 'accordion',
						key: 'country',
						title: this.translate.instant('job_seeker.country'),
						children: this.getSectionChildren(countriesList),
					},
					{
						type: 'accordion',
						key: 'sector',
						title: this.translate.instant('job_seeker.sector'),
						children: this.getSectionChildren(sectorsList),
					},
					{
						type: 'dropdown',
						key: 'functional_area',
						title: this.translate.instant('job_seeker.functional_area'),
						children: this.getSectionChildren(functionalAreasList),
					},
					{
						type: 'dropdown',
						key: 'experience_level',
						title: this.translate.instant('job_seeker.experience_level'),
						children: this.getSectionChildren(experienceLevelsList),
					},
					{
						type: 'dropdown',
						key: 'highest_education',
						title: this.translate.instant('job_seeker.highest_education'),
						children: this.getSectionChildren(educationQualificationsList),
					},
					{
						type: 'input-range',
						key: 'years_of_experience',
						title: this.translate.instant('job_seeker.years_of_experience'),
						children: [
							{ key: 'years_of_experience_from', title: 'job_seeker.years_of_experience_from' },
							{ key: 'years_of_experience_to', title: 'job_seeker.years_of_experience_to' },
						],
					},
					{
						type: 'input-range',
						key: 'expected_monthly_salary',
						title: this.translate.instant('job_seeker.expected_monthly_salary'),
						children: [
							{ key: 'expected_monthly_salary_from', title: 'job_seeker.expected_monthly_salary_from' },
							{ key: 'expected_monthly_salary_to', title: 'job_seeker.expected_monthly_salary_to' },
						],
					},
				];
			},
		);
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_post,
			};
		});
	}

	getJobsList(page: number): any {
		this.jobSeekerJobsService.getJobsList(page).subscribe(
			(data: any) => {
				this.jobPosts = data;
				this.setPagination(page, data.totalDocs, data.limit);
			},
			() => {
				this.toastService.show(this.translate.instant('job_seeker.error_in_jobs_fetching'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	filterFormSubmitted(filtersData: any[]): void {
		let params = '';

		// generate query string
		for (const key of Object.keys(filtersData)) {
			if (key === 'country' || key === 'city' || key === 'sector') {
				Object.keys(filtersData[key])
					.filter(k => filtersData[key][k] === true)
					.map(filter => {
						if (filter) {
							params += `${key}=${filter}&`;
						}
					});
			} else if (filtersData[key]) {
				params += `${key}=${filtersData[key]}&`;
			}
		}

		params = params.replace('query', 'title');
		this.jobSeekerJobsService.filterJobsList(params.substring(0, params.length - 1)).subscribe((data: any) => {
			this.jobPosts = data;
			this.setPagination(1, data.totalDocs, data.limit);
			scrollTo();
		});
	}

	getFilterItemIndex(key: string): number {
		return this.filterSections.findIndex((filter: Filter) => {
			return filter?.key === key;
		});
	}

	searchUpdated(event: any): void {
		if (event.key === 'country') {
			this.getCountriesList(event?.event?.control?.value).subscribe((data: any) => {
				const filterIndex = this.getFilterItemIndex(event.key);
				this.jobSeekerJobsService.fillDropDownOption(data.docs).then((list: any) => {
					this.searchTerm = event?.event?.control?.value;
					this.filterSections[filterIndex].children = list;
				});
			});
		} else if (event.key === 'sector') {
			this.getSectorsList(event?.event?.control?.value).subscribe((data: any) => {
				const filterIndex = this.getFilterItemIndex(event.key);
				this.jobSeekerJobsService.fillDropDownOption(data.docs).then((list: any) => {
					this.filterSections[filterIndex].children = list;
				});
			});
		}
	}

	dropDownSearched(event: any): void {
		this.searchTerm = event?.event?.data?.term;
		if (event?.key === 'functional_area') {
			this.getFunctionalAreasList(event?.event?.data?.term).subscribe((data: any) => {
				const filterIndex = this.getFilterItemIndex(event.key);
				this.jobSeekerJobsService.fillDropDownOption(data.docs).then((list: any) => {
					this.filterSections[filterIndex].children = list;
					this.filterSections.push();
					this.filterSections.slice();
				});
			});
		}
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	getSectorsList(query: string = ''): any {
		return this.sectorsService.getSectorsList({ name: query }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	getExperienceLevelsList(query: string = ''): any {
		return this.experienceLevelsService.getExperienceLevelsList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	getFunctionalAreasList(query: string = ''): any {
		return this.functionalAreasService.getFunctionalAreasList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	getEducationQualificationsList(query: string = ''): any {
		return this.educationLevelsService.getEducationLevelsList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = getPaginationInitials();
		}
	}

	changePage(page: any): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.getJobsList(page);
	}
}
