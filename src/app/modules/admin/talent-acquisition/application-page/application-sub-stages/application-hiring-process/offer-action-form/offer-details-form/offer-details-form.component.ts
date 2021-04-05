import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TalentAcquisitionService } from '../../../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-offer-details-form',
	templateUrl: './offer-details-form.component.html',
	styleUrls: ['./offer-details-form.component.scss'],
})
export class OfferDetailsFormComponent implements OnInit {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private applicationDetailService: ApplicationDetailService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	@Output() formSubmitted = new EventEmitter<any>();
	@Input() formGroup: FormGroup = new FormGroup({});
	editorContent = '';
	offerLetters = new Dropdown({
		key: 'offerLetters',
		label: 'talent_acquisition.select_offer_letter',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	function = new Dropdown({
		key: 'function',
		label: 'talent_acquisition.function',
		options: [],
		config: {
			classes: 'mb-3',
			isSearchable: true,
		},
	});
	subFunction = new Dropdown({
		key: 'subFunction',
		label: 'talent_acquisition.sub_function',
		options: [],
		config: {
			classes: 'mb-3',
			isSearchable: true,
		},
	});
	grade: InputBase<string> = new TextBox({
		key: 'grade',
		label: 'talent_acquisition.grade',
		config: {
			classes: 'mb-3',
		},
	});
	level: InputBase<string> = new TextBox({
		key: 'level',
		label: 'talent_acquisition.level',
		config: {
			classes: 'mb-3',
		},
	});

	ngOnInit(): void {
		this.initializeForm();
		this.getOfferLetters();
		this.getSalaryScaleUnits();
	}

	initializeForm(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.offerLetters,
			this.function,
			this.subFunction,
			this.grade,
			this.level,
		]);
	}

	getOfferLetters(): void {
		this.applicationDetailService.getOfferLetters().subscribe((data: any) => {
			this.talentAcquisitionService.fillDropDownOption(data.docs).then((list: any) => {
				this.offerLetters.options = list;
			});
		});
	}

	getSalaryScaleUnits(): void {
		this.applicationDetailService.getSalaryScaleUnits().subscribe((data: any) => {
			this.talentAcquisitionService.fillDropDownOption(data).then((list: any) => {
				this.function.options = list;
				this.subFunction.options = list;
			});
		});
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	onSubmit(): void {
		this.formSubmitted.emit({
			offer_letter: this.formGroup.value.offerLetters,
			salary_scale_units: [this.formGroup.value.function, this.formGroup.value.subFunction],
			offer_letter_content: this.editorContent,
		});
	}
}
