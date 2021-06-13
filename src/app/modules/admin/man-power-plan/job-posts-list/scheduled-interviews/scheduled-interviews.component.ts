import { Component, OnInit } from '@angular/core';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { InterviewGETModel } from '@shared/models/interview.model';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup, Validators } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { yearMonthDay } from '@shared/utilities/dates';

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
	statusFilters: { key: string; label: string; value: string }[] = [
		{ key: 'scheduled', label: 'talent_acquisition.scheduled', value: 'scheduled' },
		{ key: 'completed', label: 'talent_acquisition.completed', value: 'completed' },
	];
	statusCheckBoxes: Checkbox[] = [];
	form: FormGroup = new FormGroup({});
	filterParams: { key: string; value: string }[] = [];
	dateFrom = new Datepicker({
		key: 'dateFrom',
		label: 'talent_acquisition.from',
		placeholder: 'talent_acquisition.from',
		config: {
			hideTopLabel: true,
			defaultEmpty: true,
		},
	});
	dateTo = new Datepicker({
		key: 'dateTo',
		label: 'talent_acquisition.to',
		placeholder: 'talent_acquisition.to',
		validation: {},
		config: {
			hideTopLabel: true,
			defaultEmpty: true,
		},
	});

	ngOnInit(): void {
		this.loadInterviews([]);
		this.initializeFilters();
	}

	loadInterviews(filters: { key: string; value: string }[]): void {
		this.talentAcquisitionService.getInterviews(filters).subscribe((data: any) => {
			this.interviewList = data.docs.filter((interview: any) => {
				return interview.details.response && interview.details.response.accepted;
			});
			this.noResultsFound = !this.interviewList.length;
		});
	}

	initializeFilters(): void {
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
		this.form.addControl('dateFrom', this.inputsGeneratorService.generateFormControl(this.dateFrom));
		this.form.addControl('dateTo', this.inputsGeneratorService.generateFormControl(this.dateTo));
	}

	dateFromUpdated(event: any): void {
		this.dateTo.validation = { min: event.date };
		this.form.controls.dateTo.setValidators(Validators.min(event.date));
		if (this.dateToIsLessThanFrom(event.date, this.form.controls.dateTo.value)) {
			this.form.controls.dateTo.reset();
			this.filterParams = this.filterParams.filter(filter => {
				return filter.key !== 'date_to';
			});
		}
		const dateFrom = 'dateFrom';
		if (this.form.controls[dateFrom].dirty) {
			this.filterParams = this.filterParams.filter(filter => {
				return filter.key !== 'date_from';
			});
			this.filterParams.push({ key: 'date_from', value: yearMonthDay(this.form.value.dateFrom) });
			this.loadInterviews(this.filterParams);
		}
	}

	dateToUpdated(): void {
		this.filterParams = this.filterParams.filter(filter => {
			return filter.key !== 'date_to';
		});
		this.filterParams.push({ key: 'date_to', value: yearMonthDay(this.form.value.dateTo) });
		this.loadInterviews(this.filterParams);
	}

	dateToIsLessThanFrom(dateFrom: any, dateTo: any): boolean {
		const dateFromObj = new Date(dateFrom?.year, dateFrom?.month, dateFrom?.day);
		const dateToObj = new Date(dateTo?.year, dateTo?.month, dateTo?.day);
		return dateToObj < dateFromObj;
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
			this.form.controls[checkboxesArr[checkboxesArr.length - 1 - index].key].reset(); // we only have 2 filters per type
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

	resetFilters(): void {
		this.filterParams = [];
		this.loadInterviews(this.filterParams);
	}

	evaluationFormSubmitted(): void {
		this.loadInterviews(this.filterParams);
	}
}
