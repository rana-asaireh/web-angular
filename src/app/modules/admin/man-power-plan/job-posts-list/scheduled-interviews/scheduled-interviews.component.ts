import { Component, OnInit } from '@angular/core';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { TranslateService } from '@ngx-translate/core';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { InterviewGETModel } from '@shared/models/interview.model';

@Component({
	selector: 'hyr-scheduled-interviews',
	templateUrl: './scheduled-interviews.component.html',
	styleUrls: ['./scheduled-interviews.component.scss'],
})
export class ScheduledInterviewsComponent implements OnInit {
	constructor(private translate: TranslateService, private talentAcquisitionService: TalentAcquisitionService) {}

	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';
	interviewList: InterviewGETModel[] = [];
	noResultsFound = false;
	dateFiltersModel: any = {};
	statusFiltersModel: any = {};

	ngOnInit(): void {
		this.loadInterviews([]);
		this.initializeFiltersModel();
	}

	loadInterviews(filters: { key: string; value: string }[]): void {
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

	initializeFiltersModel(): void {
		this.dateFiltersModel = {
			today: { label: this.translate.instant('talent_acquisition.today'), value: false },
			week: { label: this.translate.instant('talent_acquisition.this_week'), value: false },
		};
		this.statusFiltersModel = {
			active: { label: this.translate.instant('talent_acquisition.active'), value: false },
			done: { label: this.translate.instant('talent_acquisition.done'), value: false },
		};
	}

	filterChanged(): void {
		const params: { key: string; value: string }[] = [];
		if (this.dateFiltersModel.today.value) {
			params.push({ key: 'date', value: 'today' });
		} else if (this.dateFiltersModel.week.value) {
			params.push({ key: 'date', value: 'week' });
		}
		if (this.statusFiltersModel.active.value) {
			params.push({ key: 'status', value: 'active' });
		} else if (this.statusFiltersModel.done.value) {
			params.push({ key: 'status', value: 'completed' });
		}
		this.loadInterviews(params);
	}
}
