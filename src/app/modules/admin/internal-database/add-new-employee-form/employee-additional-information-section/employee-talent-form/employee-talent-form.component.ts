import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-employee-talent-form',
	templateUrl: './employee-talent-form.component.html',
	styleUrls: ['./employee-talent-form.component.scss'],
})
export class EmployeeTalentFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	skillFormArray: FormArray = new FormArray([]);
	skills: { skillLevel: string; performanceResult: string; year: string; remark: string }[] = [];
	lastSelectedTalentName = '';
	skillLevel: DynamicInput = {
		key: 'skill_level',
		placeholder: '',
		label: 'internal_database.skill_level',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: false,
		},
		options: [],
	};
	performanceResult: DynamicInput = {
		key: 'performance_result',
		placeholder: '',
		label: 'internal_database.performance_result',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: false,
		},
		options: [],
	};
	year = new TextBox({
		key: 'year',
		label: 'internal_database.year',
		type: 'number',
		validation: {
			min: 1940,
			max: 2040,
		},
	});
	remark: DynamicInput = {
		key: 'remark',
		placeholder: '',
		label: 'internal_database.remark',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: false,
		},
		options: [],
	};

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private modalService: NgbModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.initializeForm();
	}

	initializeForm(): void {
		this.form.addControl('skillFormArray', this.skillFormArray);
		this.addSkillLevelForm();
	}

	addSkillLevelForm(): void {
		this.skillFormArray.push(this.inputGeneratorService.generateFormGroup([this.year]));
		this.skills.push({
			skillLevel: '',
			performanceResult: '',
			year: '',
			remark: '',
		});
	}

	removeSkillLevelForm(index: number): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant('internal_database.remove_skill_confirmation');
		modal.result.then(
			() => {
				this.skillFormArray.removeAt(index);
				this.skills.splice(index, 1);
			},
			() => {},
		);
	}

	skillLevelChanged(event: { id: string; input: Dropdown }, index: number): void {
		this.skills[index].skillLevel = event.input.options?.find(option => option.key === event.id)?.value || '';
	}

	performanceResultChanged(event: { id: string; input: Dropdown }, index: number): void {
		this.skills[index].performanceResult =
			event.input.options?.find(option => option.key === event.id)?.value || '';
	}

	yearChanged(event: any, index: number): void {
		this.skills[index].year = event.control.value;
	}

	remarkChanged(event: any, index: number): void {
		this.skills[index].remark = event.control.value;
	}
}
