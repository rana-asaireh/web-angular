import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TalentAcquisitionService } from '../../../../../services/talent-acquisition.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { OfferLetter } from '@shared/models/offer-letter';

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
		private fb: FormBuilder,
	) {}
	@Output() offerShared = new EventEmitter<any>();
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() applicationId = '';
	@Input() isGenerateNewOfferDisabled = false;
	editorContent = '';
	selectedOfferId = '';
	offerLettersInput = new Dropdown({
		key: 'offerLetters',
		label: 'talent_acquisition.select_offer_letter',
		options: [],
		config: {
			isSearchable: true,
		},
	});
	salaryToBeOffer = new TextBox({
		key: 'salaryToBeOffer',
		label: '',
		type: 'number',
		placeholder: 'talent_acquisition.monthly_salary',
		validation: {
			min: 1,
			required: true,
		},
		config: {
			hideTopLabel: true,
		},
	});
	salaryScaleLevelInputs: any = [];
	scaleRangeParam = '';
	offerInformation: any;
	salaryScale = '';
	offerLettersList!: OfferLetter[];

	ngOnInit(): void {
		this.initializeForm();
		this.getOfferLetters();
		this.getSalaryScaleUnits();
		this.getOfferInformation();
	}

	get offerLetters(): FormArray {
		return this.formGroup.get('offerLetters') as FormArray;
	}

	get salaryScaleLevels(): FormArray {
		return this.formGroup.get('salaryScaleLevels') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.salaryScaleLevels.controls[index] as FormGroup;
	}

	initializeForm(): void {
		this.formGroup = this.fb.group({
			offerLetters: new FormControl(this.offerLetters),
			salaryScaleLevels: this.fb.array([]),
			salaryToBeOffer: this.inputsGenerator.generateFormControl(this.salaryToBeOffer),
		});
	}

	getOfferLetters(): void {
		this.applicationDetailService.getOfferLetters().subscribe((data: any) => {
			this.talentAcquisitionService.fillDropDownOption(data.docs).then((list: any) => {
				this.offerLettersList = data.docs;
				this.offerLettersInput.options = list;

				// preselect first offer
				if (data.docs && data.docs[0]) {
					this.offerLetters.patchValue(data.docs[0]._id);
					this.offerLetterChanged({ id: data.docs[0]._id });
				}
			});
		});
	}

	initDefaultOfferLetter(offerId: string): void {
		this.offerLetters.patchValue([offerId]);
	}

	getSalaryScaleUnits(): void {
		this.applicationDetailService.getSalaryScaleUnits().subscribe((scalesLevelsList: SalaryScaleLevel[]) => {
			this.generateSalaryScaleLevelsDropDowns(scalesLevelsList);
		});
	}

	generateSalaryScaleLevelsDropDowns(scalesLevelsList: SalaryScaleLevel[]): void {
		scalesLevelsList.forEach((scaleLevel: SalaryScaleLevel, index: number) => {
			this.salaryScaleLevels.push(
				new FormGroup({
					name: this.inputsGenerator.generateFormControl(this.salaryScaleLevelInputs),
				}),
			);

			this.talentAcquisitionService.fillDropDownOption(scaleLevel.units).then((list: any) => {
				this.salaryScaleLevelInputs.push(
					new Dropdown({
						key: 'salaryScaleLevel',
						label: scaleLevel.name,
						value: '',
						placeholder: '',
						validation: {
							required: true,
						},
						options: list.map((unit: any) => {
							return {
								id: index,
								key: unit.key,
								value: unit.value,
							};
						}),
						config: {
							hideTopLabel: true,
						},
					}),
				);
			});
		});
	}

	getOfferInformation(): void {
		this.applicationDetailService.getOfferInformation(this.applicationId).subscribe((data: any) => {
			this.offerInformation = data;
			this.fillPreselectedLevelsUnits(data.job_post.extra_details.salary_scale_units);
		});
	}

	fillPreselectedLevelsUnits(unitsList: any): void {
		unitsList.forEach((unit: any, index: number) => {
			if (this.levelGroup(index)) {
				this.levelGroup(index).patchValue({ name: unit._id });
			}
		});

		this.generateSalaryScale();
	}

	offerLetterChanged($event: any): void {
		const offer = this.offerLettersList.find((offerLetter: OfferLetter) => {
			return offerLetter._id === $event.id;
		});

		if (offer) {
			this.editorContent = offer.content;
		}
	}

	generateSalaryScale(): void {
		this.formGroup.value.salaryScaleLevels.forEach((selectedUnit: any, index: number) => {
			if (selectedUnit.name) {
				if (index === 0) {
					this.scaleRangeParam = `?units=${selectedUnit.name}`;
				} else {
					this.scaleRangeParam += `&units=${selectedUnit.name}`;
				}
			}
		});

		this.applicationDetailService.generateSalaryScale(this.scaleRangeParam).subscribe(
			(data: any) => {
				this.salaryScale = `${data.range_from} - ${data.range_to}`;
			},
			() => {
				this.salaryScale = '-';
			},
		);
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	onSubmit(): void {
		this.formSubmitted.emit({
			offer_letter: this.formGroup.value.offerLetters,
			salary_scale_units: this.formGroup.value.salaryScaleLevels.map((item: any) => {
				return item.name;
			}),
			offer_letter_content: this.editorContent,
			salary_to_be_offered: this.formGroup.controls.salaryToBeOffer.value,
		});
	}
}
