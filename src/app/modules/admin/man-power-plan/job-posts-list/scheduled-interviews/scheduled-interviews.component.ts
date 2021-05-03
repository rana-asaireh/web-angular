import { Component, OnInit } from '@angular/core';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-scheduled-interviews',
	templateUrl: './scheduled-interviews.component.html',
	styleUrls: ['./scheduled-interviews.component.scss'],
})
export class ScheduledInterviewsComponent implements OnInit {
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private inputsGeneratorService: InputsGeneratorService,
	) {}

	interviewList: InterviewGETModel[] = [];
	noResultsFound = false;
	dateFilters: { key: string; label: string; value: string }[] = [
		{ key: 'today', label: 'talent_acquisition.today', value: 'today' },
		{ key: 'week', label: 'talent_acquisition.this_week', value: 'week' },
	];
	statusFilters: { key: string; label: string; value: string }[] = [
		{ key: 'active', label: 'talent_acquisition.active', value: 'active' },
		{ key: 'done', label: 'talent_acquisition.done', value: 'completed' },
	];
	dateCheckBoxes: Checkbox[] = [];
	statusCheckBoxes: Checkbox[] = [];
	form: FormGroup = new FormGroup({});
	filterParams: { key: string; value: string }[] = [];

	ngOnInit(): void {
		this.loadInterviews([]);
		this.initializeFilters();
	}

	loadInterviews(filters: { key: string; value: string }[]): void {
		this.talentAcquisitionService.getInterviews(filters).subscribe((data: any) => {
			this.interviewList = data.filter((interview: any) => {
				return interview.interview.details.response && interview.interview.details.response.accepted;
			});
			this.noResultsFound = !this.interviewList.length;
		});
	}

	initializeFilters(): void {
		this.dateFilters.forEach(dateFilter => {
			const dateCheckbox = new Checkbox({
				key: dateFilter.key,
				label: dateFilter.label,
				config: {
					hideTopLabel: true,
					isCheckboxButton: true,
				},
			});
			this.form.addControl(dateFilter.key, this.inputsGeneratorService.generateFormControl(dateCheckbox));
			this.dateCheckBoxes.push(dateCheckbox);
		});
		this.statusFilters.forEach(statusFilter => {
			const statusCheckbox = new Checkbox({
				key: statusFilter.key,
				label: statusFilter.label,
				value: false,
				config: {
					hideTopLabel: true,
					isCheckboxButton: true,
				},
			});
			this.form.addControl(statusFilter.key, this.inputsGeneratorService.generateFormControl(statusCheckbox));
			this.statusCheckBoxes.push(statusCheckbox);
		});
	}

	dateFilterUpdated(event: any, index: number): void {
		this.addOrRemoveFilters(event, index, this.dateCheckBoxes, this.dateFilters, 'date');
		this.loadInterviews(this.filterParams);
	}

	statusFilterUpdated(event: any, index: number): void {
		this.addOrRemoveFilters(event, index, this.statusCheckBoxes, this.statusFilters, 'status');
		this.loadInterviews(this.filterParams);
	}

	addOrRemoveFilters(
		event: any,
		index: number,
		checkboxesArr: Checkbox[],
		filtersArr: { key: string; label: string; value: string }[],
		filterParamKey: string,
	): void {
		if (this.form.value[event.input.key]) {
			// reset the other filter
			this.form.controls[checkboxesArr[1 - index].key].reset(); // we only have 2 filters per type
			// remove the other filter from params
			this.filterParams = this.filterParams.filter(filter => {
				return filter.value !== filtersArr[1 - index].value;
			});
			// add to params
			this.filterParams.push({ key: filterParamKey, value: filtersArr[index].value });
		} else {
			// remove from params
			this.filterParams = this.filterParams.filter(filter => {
				return filter.value !== filtersArr[index].value;
			});
		}
	}

	evaluationFormSubmitted(): void {
		this.loadInterviews(this.filterParams);
	}
}
