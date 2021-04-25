import { Component, OnInit } from '@angular/core';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { combineLatest, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { CountriesAndCitiesService } from '../../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { InterviewGETModel } from '@shared/models/interview.model';

@Component({
	selector: 'hyr-scheduled-interviews',
	templateUrl: './scheduled-interviews.component.html',
	styleUrls: ['./scheduled-interviews.component.scss'],
})
export class ScheduledInterviewsComponent implements OnInit {
	constructor(
		private translate: TranslateService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';
	interviewList: InterviewGETModel[] = [];
	noResultsFound = false;

	ngOnInit(): void {
		this.loadFiltersData();
		this.loadInterviews([]);
	}

	loadInterviews(filters: string[]): void {
		this.talentAcquisitionService.getInterviews(filters).subscribe((data: any) => {
			this.interviewList = data.filter((interview: any) => {
				return interview.interview.details.response && interview.interview.details.response.accepted;
			});
			if (!this.interviewList.length) {
				this.noResultsFound = true;
			} else {
				this.noResultsFound = false;
			}
		});
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadFiltersData(): void {
		combineLatest([this.getCountriesList().pipe(catchError(error => of(error)))]).subscribe(([countriesList]) => {
			console.log(countriesList);
			this.filterSections = [
				// {
				// 	type: 'custom',
				// 	key: 'location',
				// 	title: this.translate.instant('talent_acquisition.location'),
				// 	itemLimit: 1000,
				// 	children: [
				// 		{
				// 			type: 'subSection',
				// 			key: 'country',
				// 			title: this.translate.instant('talent_acquisition.country'),
				// 			children: this.getSectionChildren(countriesList),
				// 		},
				// 		{
				// 			type: 'subSection',
				// 			key: 'city',
				// 			title: this.translate.instant('talent_acquisition.city'),
				// 			children: [],
				// 		},
				// 	],
				// },
				// {
				// 	type: 'accordion',
				// 	key: 'dateRange',
				// 	title: this.translate.instant('talent_acquisition.interview_date'),
				// 	isDateRange: true,
				// 	children: [],
				// },
				{
					type: 'accordion',
					key: 'filter_by',
					hideSearchBar: true,
					title: this.translate.instant('talent_acquisition.filter_by'),
					children: [
						// { name: this.translate.instant('talent_acquisition.all'), id: 'all' },
						{ name: this.translate.instant('talent_acquisition.active'), id: 'active' },
						{ name: this.translate.instant('talent_acquisition.today'), id: 'today' },
						{ name: this.translate.instant('talent_acquisition.this_week'), id: 'this_week' },
						{ name: this.translate.instant('talent_acquisition.done'), id: 'done' },
					],
				},
			];
		});
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		const filters: string[] = [];
		const value = data.formGroupValue.filter_by;
		for (const filter of Object.keys(value)) {
			if (value[filter] && filter !== 'selectAllfilter_by') {
				filters.push(filter);
			}
		}
		this.loadInterviews(filters);
		// this.filterFormSubmitted(data.formGroupValue);
	}

	filterFormSubmitted(formGroupValue: any): void {
		console.log(formGroupValue);
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker,
			};
		});
	}
}
