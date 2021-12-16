import { Component, OnInit } from '@angular/core';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { InterviewGETModelPaginated } from '@shared/models/interview.model';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup, Validators } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { yearMonthDay } from '@shared/utilities/dates';
import { Pagination } from '@shared/models/pagination.model';
import { getPaginationInitials } from '@shared/constants';
import { EvaluationFormLayoutService } from '../../../settings/theme/evaluation-form-layout-list/evaluation-form-layout.service';

@Component({
	selector: 'hyr-scheduled-interviews',
	templateUrl: './scheduled-interviews.component.html',
	styleUrls: ['./scheduled-interviews.component.scss'],
})
export class ScheduledInterviewsComponent implements OnInit {
	interviewList!: InterviewGETModelPaginated;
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
		label: 'talent_acquisition.date',
		placeholder: 'talent_acquisition.from',
		config: {
			defaultEmpty: true,
		},
	});
	dateTo = new Datepicker({
		key: 'dateTo',
		label: '',
		placeholder: 'talent_acquisition.to',
		validation: {},
		config: {
			defaultEmpty: true,
		},
	});
	pagination: Pagination = getPaginationInitials();
	evaluationFormLayoutContent = '';

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private inputsGeneratorService: InputsGeneratorService,
		private evaluationFormLayoutService: EvaluationFormLayoutService,
	) {}

	ngOnInit(): void {
		this.loadInterviews(1, []);
		this.initializeFilters();
		this.getActiveLayout();
	}

	getActiveLayout(): void {
		this.evaluationFormLayoutService.getActiveLayout().subscribe(layout => {
			this.evaluationFormLayoutContent = layout ? layout.content : '';
		});
	}

	loadInterviews(page: number, filters: { key: string; value: string }[]): void {
		this.talentAcquisitionService
			.getInterviews([
				{ key: 'page', value: page + '' },
				{ key: 'approved', value: 'true' },
				{ key: 'active_interview', value: 'active' },
				{ key: 'sort', value: 'created_at:desc' },
				...filters,
			])
			.subscribe((data: any) => {
				this.interviewList = data;
				this.noResultsFound = !data.docs.length;
				this.setPagination(data.page, data.totalDocs, data.limit);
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
			this.loadInterviews(1, this.filterParams);
		}
	}

	dateToUpdated(): void {
		this.filterParams = this.filterParams.filter(filter => {
			return filter.key !== 'date_to';
		});
		this.filterParams.push({ key: 'date_to', value: yearMonthDay(this.form.value.dateTo) });
		this.loadInterviews(1, this.filterParams);
	}

	dateToIsLessThanFrom(dateFrom: any, dateTo: any): boolean {
		const dateFromObj = new Date(dateFrom?.year, dateFrom?.month, dateFrom?.day);
		const dateToObj = new Date(dateTo?.year, dateTo?.month, dateTo?.day);
		return dateToObj < dateFromObj;
	}

	statusFilterUpdated(event: any, index: number): void {
		this.addOrRemoveFilters(event, index, this.statusCheckBoxes, this.statusFilters, 'status');
		this.loadInterviews(1, this.filterParams);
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
		this.loadInterviews(1, this.filterParams);
	}

	evaluationFormSubmitted(): void {
		this.loadInterviews(this.pagination.page, this.filterParams);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		this.pagination.page = page;
		this.pagination.collectionSize = collectionSize;
		this.pagination.pageSize = pageSize;
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadInterviews(this.pagination.page, this.filterParams);
	}
}
