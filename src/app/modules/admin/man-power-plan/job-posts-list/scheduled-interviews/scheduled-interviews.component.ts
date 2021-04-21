import { Component, EventEmitter, OnInit, Output } from '@angular/core';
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
	@Output() filter: EventEmitter<any> = new EventEmitter();

	ngOnInit(): void {
		this.loadFiltersData();
		this.loadInterviews();
	}

	loadInterviews(): void {
		this.talentAcquisitionService.getInterviews().subscribe((data: any) => {
			this.interviewList = data;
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
			this.filterSections = [
				{
					type: 'custom',
					key: 'location',
					title: this.translate.instant('talent_acquisition.location'),
					itemLimit: 1000,
					children: [
						{
							type: 'subSection',
							key: 'country',
							title: this.translate.instant('talent_acquisition.country'),
							children: this.getSectionChildren(countriesList),
						},
						{
							type: 'subSection',
							key: 'city',
							title: this.translate.instant('talent_acquisition.city'),
							children: [],
						},
					],
				},
				{
					type: 'accordion',
					key: 'dateRange',
					title: this.translate.instant('talent_acquisition.interview_date'),
					isDateRange: true,
					children: [],
				},
			];
		});
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		this.filterFormSubmitted(data.formGroupValue);
	}

	filterFormSubmitted(formGroupValue: any): void {
		this.filter.emit(formGroupValue);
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
