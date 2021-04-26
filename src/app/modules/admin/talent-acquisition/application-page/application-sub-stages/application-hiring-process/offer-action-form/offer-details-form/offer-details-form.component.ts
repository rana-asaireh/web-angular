import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TalentAcquisitionService } from '../../../../../services/talent-acquisition.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';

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
		public modalService: NgbModal,
		private translateService: TranslateService,
	) {}
	@Output() offerShared = new EventEmitter<any>();
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() applicationId = '';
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
		},
		config: {
			hideTopLabel: true,
		},
	});
	salaryScaleLevelInputs: any = [];
	scaleRangeParam = '';
	offerInformation: any;

	ngOnInit(): void {
		this.initializeForm();
		this.getOfferLetters();
		this.getSalaryScaleUnits();
		this.getOfferInformation();
	}

	get offerLetters(): FormArray {
		return this.formGroup.get('offerLettersInput') as FormArray;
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
				this.offerLettersInput.options = list;
			});
		});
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
					name: this.inputsGenerator.generateFormControl(
						new Dropdown({
							key: 'salaryScaleLevel',
							label: '',
							value: '',
							placeholder: '',
							validation: {
								required: true,
							},
							options: [],
							config: {
								hideTopLabel: true,
							},
						}),
					),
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
			console.log(data);
			this.offerInformation = data;
		});
	}

	generateSalaryScale($event: any): void {
		console.log($event);
		console.log(this.formGroup.value.salaryScaleLevels);
		this.formGroup.value.salaryScaleLevels.forEach((selectedUnit: any, index: number) => {
			if (selectedUnit.name) {
				if (index === 0) {
					this.scaleRangeParam = `?units=${selectedUnit.name}`;
				} else {
					this.scaleRangeParam += `&units=${selectedUnit.name}`;
				}
			}
		});

		this.applicationDetailService.generateSalaryScale(this.scaleRangeParam).subscribe((data: any) => {
			console.log(data);
		});
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	showShareOfferModal(offerId: string = ''): void {
		// this.selectedOfferId = offerId;

		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			`talent_acquisition.are_you_sure_want_to_share_this_offer_with_approvers`,
		);

		modal.result
			.then(() => {
				this.shareOfferLetter();
			})
			.catch(() => {})
			.finally();
	}

	shareOfferLetter(): void {
		this.offerShared.emit(this.selectedOfferId);
	}

	onSubmit(): void {
		this.formSubmitted.emit({
			offer_letter: this.formGroup.value.offerLetters,
			salary_scale_units: [this.formGroup.value.function, this.formGroup.value.subFunction],
			offer_letter_content: this.editorContent,
		});
	}
}
