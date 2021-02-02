import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';
import { FormControl, FormGroup, NgForm, Validators } from '@angular/forms';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { Level, OrgStructure, OrgStructureDocs } from 'src/app/shared/models/org-structure';
import { FullNamePipe } from 'src/app/shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-org-unit-submit-form',
	templateUrl: './org-unit-submit-form.component.html',
	styleUrls: ['./org-unit-submit-form.component.scss'],
})
export class OrgUnitSubmitFormComponent implements OnInit, AfterViewInit, OnChanges {
	@Input() organizationList: OrgStructureDocs | null = null;
	@Input() parentUintList: any | null = null;
	@Input() hiringManagersList: any | null = null;

	@Output() formSubmitted = new EventEmitter();
	@Output() formCreated = new EventEmitter<NgForm | null>();
	@Output() levelChanged = new EventEmitter<string | null>();

	@ViewChild('f') formReference: NgForm | null = null;

	inputNames: string[] = [];

	form: FormGroup = new FormGroup({});

	unitName: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.org_structure.unit.name',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});

	ogrStructure: InputBase<string> = new Dropdown({
		key: 'ogrStructure',
		label: 'settings.org_structure.unit.ogr_structure',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});
	level: InputBase<string> = new Dropdown({
		key: 'level',
		label: 'settings.org_structure.unit.levels',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});
	parent: InputBase<string> = new Dropdown({
		key: 'parent',
		label: 'settings.org_structure.unit.parent',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});
	hiringManager: InputBase<string> = new Dropdown({
		key: 'hiringManagers',
		label: 'settings.org_structure.unit.hiring_manager',
		subLabel: 'settings.org_structure.unit.you_can_select_multiple',
		config: {
			classes: 'w-100',
			multiple: true,
		},
	});
	approvers: InputBase<string> = new Dropdown({
		key: 'approvers',
		label: 'settings.org_structure.unit.approvers',
		subLabel: 'settings.org_structure.unit.you_can_select_multiple',
		config: {
			classes: 'w-100',
			multiple: true,
		},
	});
	selectedOrg: OrgStructure | undefined;
	selectedLevel: Level | undefined;

	constructor(private inputsGeneratorService: InputsGeneratorService, private fullNamePipe: FullNamePipe) {}

	ngOnInit(): void {
		this.form = this.inputsGeneratorService.generateFormGroup([
			this.unitName,
			this.ogrStructure,
			this.level,
			this.parent,
			this.hiringManager,
			this.approvers,
		]);
		if (this.organizationList?.docs?.length) {
			this.ogrStructure.options = this.mapOrgToDropOptions(this.organizationList.docs);
		}
	}

	mapOrgToDropOptions(
		orgList: OrgStructure[],
	): {
		id: number;
		key: string;
		value: string;
	}[] {
		return orgList.map((org, index) => {
			return {
				id: index,
				key: org._id,
				value: org.name,
			};
		});
	}
	mapUnitsToDropOptions(
		unitList: any[],
	): {
		id: number;
		key: string;
		value: string;
	}[] {
		return unitList.map((unit, index) => {
			return {
				id: index,
				key: unit._id,
				value: unit.name,
			};
		});
	}
	mapHiringMangersToDropOptions(
		hiringMangers: any[],
	): {
		id: number;
		key: string;
		value: string;
	}[] {
		return hiringMangers.map((hiringManger, index) => {
			return {
				id: index,
				key: hiringManger._id,
				value: this.fullNamePipe.transform(hiringManger),
			};
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.organizationList) {
			if (this.organizationList?.docs?.length) {
				this.ogrStructure.options = this.mapOrgToDropOptions(this.organizationList.docs);
			}
		} else if (changes.parentUintList) {
			if (this.parentUintList?.length) {
				this.parent.options = this.mapUnitsToDropOptions(this.parentUintList);
			}
		} else if (changes.hiringManagersList) {
			if (this.hiringManagersList?.docs?.length) {
				this.hiringManager.options = this.mapHiringMangersToDropOptions(this.hiringManagersList.docs);
				// TODO: duplicate this.mapHiringMangersToDropOptions(this.hiringManagersList.docs) for testing
				this.approvers.options = this.mapHiringMangersToDropOptions(this.hiringManagersList.docs);
			}
		}
	}

	ngAfterViewInit(): void {
		this.formCreated.emit(this.formReference);
	}

	onSubmit(): void {
		this.form.markAsTouched();
		if (this.form.valid) {
			this.formSubmitted.emit(this.form.value);
		}
	}

	orgStructureChanged(event: any): void {
		this.selectedOrg = this.organizationList?.docs?.find(org => {
			return org._id === event;
		});
		if (this.selectedOrg) {
			this.level.options = this.selectedOrg.levels.map((level, $index) => {
				return {
					key: level._id,
					value: level.name,
					id: $index,
				};
			});
		}
	}
	onLevelChanged(event: any): void {
		this.selectedLevel = this.selectedOrg?.levels.find(org => {
			return org._id === event;
		});
		if (this.isSelectedLevelTheTopOne()) {
			this.form.removeControl('parent');
		} else {
			this.form.addControl('parent', new FormControl('', Validators.required));
		}
		this.levelChanged.emit(event);
	}
	isSelectedLevelTheTopOne(): boolean {
		return this.selectedLevel?.order === 1;
	}
}
