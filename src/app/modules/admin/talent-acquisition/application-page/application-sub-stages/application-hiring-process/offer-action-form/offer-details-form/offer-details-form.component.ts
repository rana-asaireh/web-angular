import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TalentAcquisitionService } from '../../../../../services/talent-acquisition.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { OfferLetter } from '@shared/models/offer-letter';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';
import { TranslateService } from '@ngx-translate/core';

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
		private websiteSettingsService: WebsiteSettingsService,
		private translateService: TranslateService,
	) {}
	@Output() offerShared = new EventEmitter<any>();
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() applicationId = '';
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;
	@Input() isGenerateNewOfferDisabled = false;
	@ViewChild('benefitsEditor') benefitsEditor: any;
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
	benefitsInput: InputBase<string> = new TextArea({
		key: 'benefitsInput',
		label: '',
	});
	salaryScaleLevelInputs: any = [];
	scaleRangeParam = '';
	offerInformation: any;
	salaryScale = '';
	offerLettersList!: OfferLetter[];
	salaryChanged: Subject<string> = new Subject<string>();
	defaultCurrency = '';
	noBenefits = false;

	ngOnInit(): void {
		this.initializeForm();
		this.getOfferLetters();
		this.getSalaryScaleUnits();
		this.getOfferInformation();
		this.getWebsiteSettings();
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
			benefitsInput: this.inputsGenerator.generateFormControl(this.benefitsInput),
		});
	}

	getOfferLetters(): void {
		this.applicationDetailService.getOfferLetters().subscribe((data: any) => {
			this.talentAcquisitionService.fillDropDownOption(data.docs).then((list: any) => {
				this.offerLettersList = data.docs;
				this.offerLettersInput.options = list;

				// preselect first offer
				if (data.docs && data.docs[0]) {
					this.selectedOfferId = data.docs[0]._id;
					this.offerLetters.patchValue(data.docs[0]._id);
					this.offerLetterChanged({ id: this.selectedOfferId });
				}
			});
		});
	}

	initDefaultOfferLetter(offerId: string): void {
		this.offerLetters.patchValue([offerId]);
	}

	salaryToBeOfferUpdated(filterText: any): void {
		if (this.salaryChanged.observers.length === 0) {
			this.salaryChanged.pipe(debounceTime(1000), distinctUntilChanged()).subscribe(filterQuery => {
				this.calculateBenefits(filterQuery);
				this.editorContent = this.editorContent
					.split('${Salary}')
					.join(this.formGroup.controls.salaryToBeOffer.value);
			});
		}
		this.salaryChanged.next(filterText);
	}

	calculateBenefits(event: any): void {
		this.applicationDetailService.calculateBenefits(event.control.value, this.applicationId).subscribe(data => {
			let benefitsList = '<table class="table-container" style="display:block;width: 100%;" border="1">';
			let totalBenefitsValue = 0;
			this.noBenefits = !data.length;

			data.forEach((benefit: any) => {
				if (benefit.value) {
					totalBenefitsValue += +benefit.value;
				}

				benefitsList += `<tr><td class="salary-benefit">${benefit?.name}</td> <td class="salary-benefit"> ${
					benefit.value
						? parseFloat(benefit?.value).toFixed(2) +
						  ' ' +
						  this.defaultCurrency +
						  '<span class="benefit-percentage">' +
						  (benefit?.percentage ? '(' + benefit?.percentage + ')' : '') +
						  '</span>'
						: ''
				}
                    </td></tr>`;

				if (benefit.sub_benefits && benefit.sub_benefits.length) {
					benefit.sub_benefits.forEach((info: any) => {
						benefitsList += `<tr>
                        <td class="sub-salary-benefit">${info.name}</td>  <td class="sub-salary-benefit">${parseFloat(
							info?.value,
						).toFixed(2)} ${this.defaultCurrency} <span class="benefit-percentage">(${
							info?.percentage
						})<span></span></tr>`;
					});
				}
			});

			benefitsList += `</tbody>
                </table>`;

			if (totalBenefitsValue) {
				benefitsList += `<div><span class="salary-benefit"> ${this.translateService.instant(
					'settings.offer_settings.total_benefits_value',
				)}: ${parseFloat(String(totalBenefitsValue)).toFixed(2) + ' ' + this.defaultCurrency}</span></div>`;
			}
			this.formGroup.controls.benefitsInput.patchValue(benefitsList);
		});
	}

	get benefits(): FormControl {
		return this.formGroup.controls.benefitsInput as FormControl;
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

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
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
			this.editorContent = offer.content
				.split('${Job_Title}')
				.join(this.jobPost.basic_details.title)
				.split('${Company_Name}')
				.join(
					this.jobPost.basic_details.org_structure?.name
						? this.jobPost.basic_details.org_structure?.name
						: '${Company_Name}',
				)
				.split('${Applicant_Name}')
				.join(this.application.jobseeker.full_name);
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
				if (data.range_from && data.range_to) {
					this.salaryScale = `${data.range_from} - ${data.range_to}`;
				} else {
					this.salaryScale = '-';
				}
			},
			() => {
				this.salaryScale = '-';
			},
		);
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	generateBenefitsStyles(data: any): void {
		data.forEach((item: any) => {
			item.style.minWidth = '250px';
			item.style.paddingTop = '10px';
			item.style.display = 'inline-block';
			item.style.fontWeight = 'bold';
		});
	}

	generateSubBenefitsStyles(data: any): void {
		data.forEach((item: any) => {
			item.style.fontSize = '14px';
			item.style.paddingTop = '10px';
			item.style.fontWeight = 'normal';
			item.style.minWidth = '250px';
			item.style.minHeight = '50px';
			item.style.display = 'inline-block';
			item.style.backgroundColor = '#f4f7fc';
		});
	}

	generateBenefitsPercentageStyles(data: any): void {
		data.forEach((item: any) => {
			item.style.fontSize = '13px';
			item.style.fontWeight = 'normal';
		});
	}

	generateTableContainerStyles(data: any): void {
		data.forEach((item: any) => {
			item.style.width = '100%';
		});
	}

	onSubmit(): void {
		// generate pdf style
		this.generateBenefitsStyles(document.querySelectorAll<HTMLElement>('.salary-benefit'));
		this.generateSubBenefitsStyles(document.querySelectorAll<HTMLElement>('.sub-salary-benefit'));
		this.generateBenefitsPercentageStyles(document.querySelectorAll<HTMLElement>('.benefit-percentage'));
		this.generateTableContainerStyles(document.querySelectorAll<HTMLElement>('.table-container'));

		this.formSubmitted.emit({
			offer_letter: this.formGroup.value.offerLetters,
			salary_scale_units: this.formGroup.value.salaryScaleLevels.map((item: any) => {
				return item.name;
			}),
			offer_letter_content:
				`<div style="margin-top: 60px;"> ${this.editorContent} </div>` +
				this.benefitsEditor.nativeElement.innerHTML,
			salary_to_be_offered: this.formGroup.controls.salaryToBeOffer.value,
		});
	}
}
