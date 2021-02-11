import { Component, OnInit, Input } from '@angular/core';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { OrgStructureUnitsService } from '../../../org-structure/org-structure-units/services/org-structure-units.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-left-side-filter',
	templateUrl: './left-side-filter.component.html',
	styleUrls: ['./left-side-filter.component.scss'],
})
export class LeftSideFilterComponent implements OnInit {
	@Input() orgStructId = '6023ba10242daa0049bfccec';
	formData: any = {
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
	positionsIds = ['all', '#94', '#95', '#96', '#97', '#98'];
	statuses = ['all', 's1', 's2', 's3', 's4', 's5'];
	idCheckboxes: Checkbox[] = [];
	statusCheckboxes: Checkbox[] = [];

	datePublishedFrom = new Datepicker({
		key: 'datePublishedFrom',
		label: '',
		value: '',
		placeholder: 'From',
		config: {
			hideTopLabel: true,
			classes: 'mx-1',
		},
	});
	datePublishedTo = new Datepicker({
		key: 'datePublishedTo',
		label: '',
		value: '',
		placeholder: 'To',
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
	}

	loadOrgStructure(): void {
		this.orgStructureService.getItem(this.orgStructId).subscribe(
			(data: any) => {
				for (const level of data.levels) {
					this.levels.push({ name: level.name, id: level._id, units: level.units });
					this.levelGroup.addControl(level._id, new FormGroup({}));
					this.unitCheckboxes.push([]);
				}
				this.loadUnits();
			},
			error => {
				console.log(error);
			},
		);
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

	log(event: any, id: string): void {
		// console.log(event);
		// console.log(id);
		const x = document.getElementById(id) as HTMLElement;
		if (event) {
			x.innerHTML = '-';
		} else {
			x.innerHTML = '+';
		}
	}

	submitSearch({ query }: any): void {
		console.log(query);
	}

	generateIdCheckboxes(): void {
		for (const id of this.positionsIds) {
			const checkbox = new Checkbox({
				key: id,
				label: '',
				value: false,
				config: {
					hideTopLabel: true,
				},
			});
			this.idCheckboxes.push(checkbox);
			this.idGroup.addControl(id, this.inputsGenerator.generateFormControl(checkbox));
		}
	}

	generateStatusCheckboxes(): void {
		for (const status of this.statuses) {
			const checkbox = new Checkbox({
				key: status,
				label: '',
				value: false,
				config: {
					hideTopLabel: true,
				},
			});
			this.statusCheckboxes.push(checkbox);
			this.statusGroup.addControl(status, this.inputsGenerator.generateFormControl(checkbox));
		}
	}

	onSubmit(): void {
		// console.log(this.formGroup.value);
		// console.log(this.levelGroup.value);
		// console.log(this.idGroup.value);
		this.formData = {
			levels: {},
			positionids: [],
			statuses: [],
			date: { from: '', to: '' },
		};
		this.addSelectedPositionIds();
		this.addSelectedStatuses();
		this.addDatePublished();
		this.addLevels();
		console.log(this.formData);
	}

	addSelectedPositionIds(): void {
		const values = this.idGroup.value;
		const all = 'all';
		if (values[all] === true) {
			for (const id of this.positionsIds) {
				this.formData.positionids.push(id);
			}
			return;
		}

		for (const id of this.positionsIds) {
			if (values[id] === true) {
				this.formData.positionids.push(id);
			}
		}
	}

	addSelectedStatuses(): void {
		const values = this.statusGroup.value;
		const all = 'all';
		if (values[all] === true) {
			for (const status of this.statuses) {
				this.formData.statuses.push(status);
			}
			return;
		}

		for (const status of this.statuses) {
			if (values[status] === true) {
				this.formData.statuses.push(status);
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
		for (const level of this.levels) {
			this.formData.levels[level.id] = [];
		}
		for (const levelId of Object.keys(this.levelGroup.value)) {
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

	getLevelFormGroup(id: string): FormGroup {
		return (this.levelGroup.controls[id] as FormGroup) as FormGroup;
	}
}
