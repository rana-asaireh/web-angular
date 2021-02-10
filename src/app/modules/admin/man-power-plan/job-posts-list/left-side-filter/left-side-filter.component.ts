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
	formGroup: FormGroup = new FormGroup({});
	levels: { name: string; id: string; units: any[] }[] = [];
	units: any[] = [];
	checkboxes: any[] = [];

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
		this.loadOrgStructure();
		this.formGroup.addControl('datePublishedTo', this.inputsGenerator.generateFormControl(this.datePublishedTo));
		this.formGroup.addControl(
			'datePublishedFrom',
			this.inputsGenerator.generateFormControl(this.datePublishedFrom),
		);
	}

	loadOrgStructure(): void {
		this.orgStructureService.getItem(this.orgStructId).subscribe(
			(data: any) => {
				for (const level of data.levels) {
					this.levels.push({ name: level.name, id: level._id, units: level.units });
					this.checkboxes.push([]);
				}
				this.loadUnits();
			},
			error => {
				console.log(error);
			},
		);
	}

	loadUnits(): void {
		for (const levelIndex in this.levels) {
			if (this.levels.hasOwnProperty(levelIndex)) {
				for (const i in this.levels[levelIndex].units) {
					if (this.levels[levelIndex].units.hasOwnProperty(i)) {
						this.orgStructureUnitsService.getUnit(this.levels[levelIndex].units[i]).subscribe(
							(data: any) => {
								const unitObj = { name: data.name, id: data._id };
								this.levels[levelIndex].units[i] = unitObj;
								this.addCheckbox(unitObj, levelIndex);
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

	addCheckbox(unitObj: any, levelIndex: string): void {
		const checkbox = new Checkbox({
			key: unitObj.id,
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
			},
		});
		this.checkboxes[levelIndex].push(checkbox);
		this.formGroup.addControl(unitObj.id, this.inputsGenerator.generateFormControl(checkbox));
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
}
