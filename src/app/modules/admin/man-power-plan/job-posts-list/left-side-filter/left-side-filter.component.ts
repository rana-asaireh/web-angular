import { Component, OnInit, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup, Validators } from '@angular/forms';
import { TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { JobPostListService } from '../job-post-list.service';

@Component({
	selector: 'hyr-left-side-filter',
	templateUrl: './left-side-filter.component.html',
	styleUrls: ['./left-side-filter.component.scss'],
})
export class LeftSideFilterComponent implements OnInit, AfterViewInit {
	@Input() orgStructId = '';
	@Input() sections = [
		{
			title: 'level1',
			children: [
				{
					name: 'unit 1',
					id: '1',
				},
				{
					name: 'unit 2',
					id: '2',
				},
				{
					name: 'unit 3',
					id: '3',
				},
				{
					name: 'unit 4',
					id: '4',
				},
				{
					name: 'unit 5',
					id: '5',
				},
				{
					name: 'unit 6',
					id: '6',
				},
			],
		},
		{
			title: 'Status',
			isStatus: true,
			children: [
				{ name: 'Requested - Pending', id: 1 },
				{ name: 'Requested - Approved', id: 2 },
			],
		},
	];
	@Output() formSubmitted = new EventEmitter<any>();

	formData: any = {
		name: '',
		levels: {},
		statuses: [],
		date: { from: '', to: '' },
	};
	formGroup: FormGroup = new FormGroup({});
	levelGroup: FormGroup = new FormGroup({});
	statusGroup: FormGroup = new FormGroup({});

	levels: { name: string; id: string; units: any[] }[] = [];
	unitCheckboxes: any[] = [];
	statuses: any[] = [];
	statusCheckboxes: Checkbox[] = [];

	datePublishedFrom = new Datepicker({
		key: 'datePublishedFrom',
		label: 'settings.man_power_plan_search.from',
		config: {
			hideTopLabel: true,
			classes: '',
		},
	});
	datePublishedTo = new Datepicker({
		key: 'datePublishedTo',
		label: 'settings.man_power_plan_search.to',
		validation: {},
		config: {
			hideTopLabel: true,
			classes: '',
		},
	});

	constructor(
		private orgStructureService: OrgStructureService,
		private inputsGenerator: InputsGeneratorService,
		private toastService: ToastService,
		private jobPostListService: JobPostListService,
	) {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			// this is to remove ExpressionChangedAfterItHasBeenCheckedError
			this.formGroup.reset();
		});
	}

	ngOnInit(): void {
		this.formGroup.addControl(
			'datePublishedFrom',
			this.inputsGenerator.generateFormControl(this.datePublishedFrom),
		);
		this.formGroup.addControl('datePublishedTo', this.inputsGenerator.generateFormControl(this.datePublishedTo));
		this.formGroup.addControl('levelGroup', this.levelGroup);
		this.formGroup.addControl('statusGroup', this.statusGroup);
		this.loadStatuses();
		this.loadOrgStructure();
	}

	loadOrgStructure(): void {
		this.orgStructureService.getItem(this.orgStructId).subscribe(
			(data: any) => {
				if (data.levels) {
					for (const level of data.levels) {
						this.levels.push({ name: level.name, id: level._id, units: level.units });
						this.initFormGroupForLevel(level._id);
					}
					this.generateUnitCheckboxes();
				}
			},
			(error: any) => {
				this.toastService.show(error?.message || '', {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	loadStatuses(): void {
		this.jobPostListService.getStatuses().subscribe(
			(data: any) => {
				this.statuses = data;
				this.generateStatusCheckboxes();
			},
			(error: any) => {
				this.toastService.show(error?.message || '', {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	initFormGroupForLevel(levelId: string): void {
		const formGroup = new FormGroup({});
		const selectAllCheckbox = new Checkbox({
			key: 'selectAll',
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
			},
		});
		formGroup.addControl('selectAll', this.inputsGenerator.generateFormControl(selectAllCheckbox));
		this.levelGroup.addControl(levelId, formGroup);
		const checkboxArr: Checkbox[] = [];
		checkboxArr.push(selectAllCheckbox);
		this.unitCheckboxes.push(checkboxArr);
	}

	generateUnitCheckboxes(): void {
		this.levels.forEach((level, index) => {
			for (const unit of level.units) {
				this.addCheckbox(unit, index, level.id);
			}
		});
	}

	addCheckbox(unitObj: any, levelIndex: any, levelId: any): void {
		const checkbox = new Checkbox({
			key: unitObj._id,
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
			},
		});
		this.unitCheckboxes[levelIndex].push(checkbox);
		(this.levelGroup.controls[levelId] as FormGroup).addControl(
			unitObj._id,
			this.inputsGenerator.generateFormControl(checkbox),
		);
	}

	queryFieldChanged(event: any): void {
		this.formData.name = event.control.value;
	}

	generateStatusCheckboxes(): void {
		const selectAllCheckbox = new Checkbox({
			key: 'selectAll',
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
			},
		});
		this.statusCheckboxes.push(selectAllCheckbox);
		this.statusGroup.addControl('selectAll', this.inputsGenerator.generateFormControl(selectAllCheckbox));
		for (const statusObj of this.statuses) {
			const checkbox = new Checkbox({
				key: statusObj._id,
				label: '',
				value: false,
				config: {
					hideTopLabel: true,
				},
			});
			this.statusCheckboxes.push(checkbox);
			this.statusGroup.addControl(statusObj._id, this.inputsGenerator.generateFormControl(checkbox));
		}
	}

	onSubmit(): void {
		this.formData.levels = {};
		this.formData.statuses = [];
		this.formData.date = { from: '', to: '' };
		this.addSelectedStatuses();
		this.addDatePublished();
		this.addLevels();
		this.formSubmitted.emit(this.formData);
	}

	addSelectedStatuses(): void {
		const values = this.statusGroup.value;
		const selectAll = 'selectAll';
		if (values[selectAll]) {
			for (const statusObj of this.statuses) {
				this.formData.statuses.push(statusObj._id);
			}
			return;
		}

		for (const statusObj of this.statuses) {
			if (values[statusObj._id]) {
				this.formData.statuses.push(statusObj._id);
			}
		}
	}

	addDatePublished(): void {
		const dateFromStr = 'datePublishedFrom';
		const dateToStr = 'datePublishedTo';
		const from = this.formGroup.controls[dateFromStr].value;
		const to = this.formGroup.controls[dateToStr].value;
		this.formData.date.from = `${from?.day}/${from?.month}/${from?.year}`;
		this.formData.date.to = `${to?.day}/${to?.month}/${to?.year}`;
	}

	addLevels(): void {
		const selectAll = 'selectAll';
		for (const level of this.levels) {
			this.formData.levels[level.id] = [];
		}
		for (const levelId of Object.keys(this.levelGroup.value)) {
			if (this.levelGroup.value[levelId][selectAll] === true) {
				this.addAllUnits(levelId);
				continue;
			}
			for (const unitId of Object.keys(this.levelGroup.value[levelId])) {
				if (this.levelGroup.value[levelId][unitId] === true) {
					this.formData.levels[levelId].push(unitId);
				}
			}
		}
		for (const level of Object.keys(this.formData.levels)) {
			if (this.formData.levels[level].length === 0) {
				delete this.formData.levels[level];
			}
		}
	}

	addAllUnits(levelId: string): void {
		let first = true;
		for (const unitId of Object.keys(this.levelGroup.value[levelId])) {
			if (first) {
				first = false;
				continue;
			}
			this.formData.levels[levelId].push(unitId);
		}
	}

	getLevelFormGroup(id: string): FormGroup {
		return (this.levelGroup.controls[id] as FormGroup) as FormGroup;
	}

	dateFromUpdated(event: any): void {
		this.datePublishedTo.validation = { min: event };
		this.formGroup.controls.datePublishedTo.setValidators(Validators.min(event));
		if (this.dateToIsLessThanFrom(event, this.formGroup.controls.datePublishedTo.value)) {
			this.formGroup.controls.datePublishedTo.setValue(event);
		}
	}

	dateToIsLessThanFrom(dateFrom: any, dateTo: any): boolean {
		const dateFromObj = new Date(dateFrom?.year, dateFrom?.month, dateFrom?.day);
		const dateToObj = new Date(dateTo?.year, dateTo?.month, dateTo?.day);
		return dateToObj < dateFromObj;
	}

	filterChanged(): void {
		console.log(this.formGroup.value);
	}
}
