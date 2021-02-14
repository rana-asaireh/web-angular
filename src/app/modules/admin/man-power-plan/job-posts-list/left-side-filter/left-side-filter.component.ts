import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { OrgStructureUnitsService } from '../../../org-structure/org-structure-units/services/org-structure-units.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup, Validators } from '@angular/forms';

@Component({
	selector: 'hyr-left-side-filter',
	templateUrl: './left-side-filter.component.html',
	styleUrls: ['./left-side-filter.component.scss'],
})
export class LeftSideFilterComponent implements OnInit {
	@Input() orgStructId = '6023ba10242daa0049bfccec';
	@Output() formSubmitted = new EventEmitter<any>();

	formData: any = {
		name: '',
		levels: {},
		positionids: [],
		statuses: [],
		date: { from: '', to: '' },
	};
	formGroup: FormGroup = new FormGroup({});
	levelGroup: FormGroup = new FormGroup({});
	idGroup: FormGroup = new FormGroup({});
	statusGroup: FormGroup = new FormGroup({});

	levels: { name: string; id: string; units: any[] }[] = [];
	units: any[] = [];
	unitCheckboxes: any[] = [];
	positionsIds: { name: string; id: string }[] = [
		{ name: '#94', id: '#94' },
		{ name: '#95', id: '#95' },
		{ name: '#96', id: '#96' },
		{ name: '#97', id: '#97' },
		{ name: '#98', id: '#98' },
	];
	statuses: { name: string; id: string }[] = [
		{ name: 's1', id: 's1' },
		{ name: 's2', id: 's2' },
		{ name: 's3', id: 's3' },
		{ name: 's4', id: 's4' },
		{ name: 's5', id: 's5' },
	];

	idCheckboxes: Checkbox[] = [];
	statusCheckboxes: Checkbox[] = [];

	datePublishedFrom = new Datepicker({
		key: 'datePublishedFrom',
		value: '',
		label: 'settings.man_power_plan_search.from',
		config: {
			hideTopLabel: true,
			classes: 'mx-1',
		},
	});
	datePublishedTo = new Datepicker({
		key: 'datePublishedTo',
		value: '',
		label: 'settings.man_power_plan_search.to',
		validation: {},
		config: {
			hideTopLabel: true,
			classes: 'mx-1',
		},
	});

	constructor(
		private orgStructureService: OrgStructureService,
		private orgStructureUnitsService: OrgStructureUnitsService,
		private inputsGenerator: InputsGeneratorService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl(
			'datePublishedFrom',
			this.inputsGenerator.generateFormControl(this.datePublishedFrom),
		);
		this.formGroup.addControl('datePublishedTo', this.inputsGenerator.generateFormControl(this.datePublishedTo));
		this.formGroup.addControl('levelGroup', this.levelGroup);
		this.formGroup.addControl('idGroup', this.idGroup);
		this.formGroup.addControl('statusGroup', this.statusGroup);
		this.loadOrgStructure();
		this.generateIdCheckboxes();
		this.generateStatusCheckboxes();
		this.formGroup.controls.datePublishedTo.setValidators(
			Validators.min(this.formGroup.controls.datePublishedFrom.value),
		);
		this.formGroup.controls.datePublishedTo.setValue(this.formGroup.controls.datePublishedFrom.value);
	}

	loadOrgStructure(): void {
		this.orgStructureService.getItem(this.orgStructId).subscribe(
			(data: any) => {
				for (const level of data.levels) {
					this.levels.push({ name: level.name, id: level._id, units: level.units });
					this.initFormGroupForLevel(level._id);
					// this.levelGroup.addControl(level._id, new FormGroup({}));
					// this.unitCheckboxes.push([]);
				}
				this.loadUnits();
			},
			error => {
				console.log(error);
			},
		);
	}

	initFormGroupForLevel(levelId: string): void {
		const formGroup = new FormGroup({});
		const allCheckbox = new Checkbox({
			key: 'all',
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
			},
		});
		formGroup.addControl('all', this.inputsGenerator.generateFormControl(allCheckbox));
		this.levelGroup.addControl(levelId, formGroup);
		const checkboxArr: Checkbox[] = [];
		checkboxArr.push(allCheckbox);
		this.unitCheckboxes.push(checkboxArr);
	}

	loadUnits(): void {
		for (const levelIndex of Object.keys(this.levels)) {
			if (this.levels.hasOwnProperty(levelIndex)) {
				for (const i of Object.keys(this.levels[levelIndex].units)) {
					if (this.levels[levelIndex].units.hasOwnProperty(i)) {
						this.orgStructureUnitsService.getUnit(this.levels[levelIndex].units[i]).subscribe(
							(data: any) => {
								const unitObj = { name: data.name, id: data._id };
								this.levels[levelIndex].units[i] = unitObj;
								this.addCheckbox(unitObj, levelIndex, this.levels[levelIndex].id);
							},
							error => {
								console.log(error);
							},
						);
					}
				}
			}
		}
	}

	addCheckbox(unitObj: any, levelIndex: any, levelId: any): void {
		const checkbox = new Checkbox({
			key: unitObj.id,
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
			},
		});
		this.unitCheckboxes[levelIndex].push(checkbox);
		(this.levelGroup.controls[levelId] as FormGroup).addControl(
			unitObj.id,
			this.inputsGenerator.generateFormControl(checkbox),
		);
	}

	queryFieldChanged(event: any): void {
		this.formData.name = event.control.value;
	}

	generateIdCheckboxes(): void {
		const allCheckbox = new Checkbox({
			key: 'all',
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
			},
		});
		this.idCheckboxes.push(allCheckbox);
		this.idGroup.addControl('all', this.inputsGenerator.generateFormControl(allCheckbox));
		for (const posObj of this.positionsIds) {
			const checkbox = new Checkbox({
				key: posObj.id,
				label: '',
				value: false,
				config: {
					hideTopLabel: true,
				},
			});
			this.idCheckboxes.push(checkbox);
			this.idGroup.addControl(posObj.id, this.inputsGenerator.generateFormControl(checkbox));
		}
	}

	generateStatusCheckboxes(): void {
		const allCheckbox = new Checkbox({
			key: 'all',
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
			},
		});
		this.statusCheckboxes.push(allCheckbox);
		this.statusGroup.addControl('all', this.inputsGenerator.generateFormControl(allCheckbox));
		for (const statusObj of this.statuses) {
			const checkbox = new Checkbox({
				key: statusObj.id,
				label: '',
				value: false,
				config: {
					hideTopLabel: true,
				},
			});
			this.statusCheckboxes.push(checkbox);
			this.statusGroup.addControl(statusObj.id, this.inputsGenerator.generateFormControl(checkbox));
		}
	}

	onSubmit(): void {
		this.formData.levels = {};
		this.formData.positionids = [];
		this.formData.statuses = [];
		this.formData.date = { from: '', to: '' };
		this.addSelectedPositionIds();
		this.addSelectedStatuses();
		this.addDatePublished();
		this.addLevels();
		console.log(this.formData);
		this.formSubmitted.emit(this.formData);
	}

	addSelectedPositionIds(): void {
		const values = this.idGroup.value;
		const all = 'all';
		if (values[all] === true) {
			for (const posObj of this.positionsIds) {
				this.formData.positionids.push(posObj.id);
			}
			return;
		}

		for (const posObj of this.positionsIds) {
			if (values[posObj.id] === true) {
				this.formData.positionids.push(posObj.id);
			}
		}
	}

	addSelectedStatuses(): void {
		const values = this.statusGroup.value;
		const all = 'all';
		if (values[all] === true) {
			for (const statusObj of this.statuses) {
				this.formData.statuses.push(statusObj.id);
			}
			return;
		}

		for (const statusObj of this.statuses) {
			if (values[statusObj.id] === true) {
				this.formData.statuses.push(statusObj.id);
			}
		}
	}

	addDatePublished(): void {
		const dateFromstr = 'datePublishedFrom';
		const dateTostr = 'datePublishedTo';
		const from = this.formGroup.controls[dateFromstr].value;
		const to = this.formGroup.controls[dateTostr].value;
		this.formData.date.from = `${from?.day}/${from?.month}/${from?.year}`;
		this.formData.date.to = `${to?.day}/${to?.month}/${to?.year}`;
	}

	addLevels(): void {
		const all = 'all';
		for (const level of this.levels) {
			this.formData.levels[level.id] = [];
		}
		for (const levelId of Object.keys(this.levelGroup.value)) {
			if (this.levelGroup.value[levelId][all] === true) {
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
		console.log();
	}

	dateToIsLessThanFrom(dateFrom: any, dateTo: any): boolean {
		const dateFromObj = new Date(dateFrom?.year, dateFrom?.month, dateFrom?.day);
		const dateToObj = new Date(dateTo?.year, dateTo?.month, dateTo?.day);
		if (dateToObj < dateFromObj) {
			return true;
		}
		return false;
	}
}
