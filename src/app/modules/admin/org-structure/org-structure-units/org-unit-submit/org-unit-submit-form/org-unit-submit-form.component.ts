import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup, NgForm } from '@angular/forms';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from 'src/app/shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-org-unit-submit-form',
	templateUrl: './org-unit-submit-form.component.html',
	styleUrls: ['./org-unit-submit-form.component.scss'],
})
export class OrgUnitSubmitFormComponent implements OnInit, AfterViewInit {
	@Output() formSubmitted = new EventEmitter();
	@Input() inputs: {
		inputName: string;
		inputValue: string;
	}[] = [];

	@Output() formCreated = new EventEmitter<NgForm | null>();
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
	levels: InputBase<string> = new Dropdown({
		key: 'levels',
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
		key: 'hiringManager',
		label: 'settings.org_structure.unit.hiring_manager',
		subLabel: 'settings.org_structure.unit.you_can_select_multiple',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});
	approvers: InputBase<string> = new Dropdown({
		key: 'approvers',
		label: 'settings.org_structure.unit.approvers',
		subLabel: 'settings.org_structure.unit.you_can_select_multiple',
		validation: { required: true },
		config: {
			classes: 'w-100',
		},
	});

	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.form = this.inputsGeneratorService.generateFormGroup([
			this.unitName,
			this.ogrStructure,
			this.levels,
			this.parent,
			this.hiringManager,
			this.approvers,
		]);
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
}
