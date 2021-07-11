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
import { apiPaths } from '@shared/api-paths';
import { ThemeService } from '../../../../../../settings/theme/theme.service';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SubBenefit } from '@shared/models/job-benefit.model';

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
		private themeService: ThemeService,
		public modalService: NgbModal,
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
	benefitsList = '';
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
	showYearlyBenefits = new Checkbox({
		key: 'showYearlyBenefits',
		label: 'settings.offer_settings.show_yearly_benefits',
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-0',
			hideTopLabel: true,
			isSwitch: true,
		},
	});
	salaryScaleLevelInputs: any = [];
	scaleRangeParam = '';
	offerInformation: any;
	salaryScale = '';
	offerLettersList!: OfferLetter[];
	salaryChanged: Subject<string> = new Subject<string>();
	defaultCurrency = '';
	noBenefits = false;
	logoFullPath: any;
	submitted = false;

	ngOnInit(): void {
		this.initializeForm();
		this.getOfferLetters();
		this.getSalaryScaleUnits();
		this.getOfferInformation();
		this.getWebsiteSettings();
		this.getCurrentUserData();
	}

	get offerLetters(): FormArray {
		return this.formGroup.get('offerLetters') as FormArray;
	}

	get salaryScaleLevels(): FormArray {
		return this.formGroup.get('salaryScaleLevels') as FormArray;
	}

	getCurrentUserData(): void {
		this.themeService.themeObservable$.subscribe(theme => {
			if (theme && theme.logo) {
				this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', theme.logo);
			}
		});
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
			showYearlyBenefits: this.inputsGenerator.generateFormControl(this.showYearlyBenefits),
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
			});
		}
		this.salaryChanged.next(filterText);
	}

	toggleYearlyBenefits(): void {
		const yearlyBenefit = (document.querySelectorAll('.yearly-benefit') as unknown) as HTMLElement;
		const updateYearlyDisplayStyles = (style: string) => {
			for (const yearlyBenefitKey in yearlyBenefit) {
				if (yearlyBenefit.hasOwnProperty(yearlyBenefitKey)) {
					yearlyBenefit[yearlyBenefitKey].style.display = style;
				}
			}
		};

		if (yearlyBenefit && this.formGroup.value.showYearlyBenefits) {
			updateYearlyDisplayStyles('inline-block');
		} else {
			updateYearlyDisplayStyles('none');
		}
	}

	calculateBenefits(event: any): void {
		const selectedUnits = this.salaryScaleLevels.value
			.map((selectedUnit: any) => selectedUnit.name)
			.filter((unitId: string) => unitId);
		this.applicationDetailService
			.calculateBenefits(event.control.value, this.applicationId, selectedUnits)
			.subscribe(data => {
				this.noBenefits = !data.length;
				if (data.length) {
					this.benefitsList = `<table class="benefits-container" cellpadding="0" cellspacing="0">
                                <tr>
                                <th class="salary-benefit table-header">${this.translateService.instant(
									'settings.offer_settings.salary_benefits',
								)}</th>
                                <th class="salary-benefit table-header">${this.translateService.instant(
									'settings.offer_settings.monthly',
								)}</th>
                                <th class="salary-benefit yearly-benefit table-header">${this.translateService.instant(
									'settings.offer_settings.yearly',
								)}</th>
                                </tr>`;
					let totalBenefitsValue = 0;

					data.forEach((benefit: any) => {
						if (benefit.value) {
							console.log(benefit);
							benefit.sub_benefits?.forEach((subBenefit: SubBenefit) => {
								totalBenefitsValue += subBenefit.value;
							});
							totalBenefitsValue += +benefit.value;
						}

						this.benefitsList += `<tr><td class="item salary-benefit">${benefit?.name}</td>
                        <td class="salary-benefit"> ${
							benefit.value
								? parseFloat(benefit?.value).toFixed(2) +
								  ' ' +
								  this.defaultCurrency +
								  '<span class="benefit-percentage">' +
								  (benefit?.percentage ? ' (' + benefit?.percentage + ')' : '') +
								  '</span>'
								: ''
						}
                    </td>
                    <td class="salary-benefit yearly-benefit"> ${
						benefit.value
							? parseFloat(String(benefit?.value * 12)).toFixed(2) +
							  ' ' +
							  this.defaultCurrency +
							  '<span class="benefit-percentage">' +
							  (benefit?.percentage ? ' (' + benefit?.percentage + ')' : '') +
							  '</span>'
							: ''
					}
                    </td>
                    </tr>`;

						if (benefit.sub_benefits && benefit.sub_benefits.length) {
							benefit.sub_benefits.forEach((info: any) => {
								this.benefitsList += `<tr>
                        <td class="sub-salary-benefit">${info.name}</td>  <td class="sub-salary-benefit">${parseFloat(
									info?.value,
								).toFixed(2)} ${this.defaultCurrency} <span class="benefit-percentage">(${
									info?.percentage
								})</span></td>
                            <td class="sub-salary-benefit yearly-benefit">${parseFloat(
								String(info?.value * 12),
							).toFixed(2)} ${this.defaultCurrency} <span class="benefit-percentage">(${
									info?.percentage
								})</span></td>
                        </tr>
                        `;
							});
						}
					});

					if (totalBenefitsValue) {
						this.benefitsList += `<tr>
                <td class="salary-benefit total-benefit"> ${this.translateService.instant(
					'settings.offer_settings.total_benefits_value',
				)}</td>
                <td class="salary-benefit total-benefit">${
					parseFloat(String(totalBenefitsValue)).toFixed(2) + ' ' + this.defaultCurrency
				}</td>
                <td class="salary-benefit yearly-benefit total-benefit">${
					parseFloat(String(totalBenefitsValue * 12)).toFixed(2) + ' ' + this.defaultCurrency
				}</td>
                </tr>`;
					}

					this.benefitsList += `</tbody>
                </table>`;

					this.formGroup.controls.benefitsInput.patchValue(this.benefitsList);
					setTimeout(() => {
						this.toggleYearlyBenefits();
					});
				}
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
				.split('${Logo}')
				.join(`<img src="${this.logoFullPath}" alt="company logo"/>`);
		}
	}

	salaryScaleLevelChanged(): void {
		if (+this.formGroup.value.salaryToBeOffer) {
			this.calculateBenefits({
				control: {
					value: this.formGroup.value.salaryToBeOffer,
				},
			});
		}
		this.generateSalaryScale();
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

	previewOffer(): void {
		const modal = this.modalService.open(ModalComponent, { size: 'lg' });
		modal.componentInstance.body = this.replaceOfferVariables(this.generateTemplate());
		modal.result
			.then(
				() => {},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	onSubmit(): void {
		this.submitted = true;
		this.formGroup.markAllAsTouched();
		if (this.editorContent && this.formGroup.controls.salaryToBeOffer.value) {
			this.editorContent = this.replaceOfferVariables(this.editorContent);
			this.formSubmitted.emit({
				offer_letter: this.formGroup.value.offerLetters,
				salary_scale_units: this.formGroup.value.salaryScaleLevels.map((item: any) => {
					return item.name;
				}),
				offer_letter_content: this.generateTemplate(),
				salary_to_be_offered: this.formGroup.controls.salaryToBeOffer.value,
			});
		}
	}

	replaceOfferVariables(offer: string): string {
		if (offer) {
			return offer
				.split('${Job_Title}')
				.join(this.jobPost.basic_details.title)
				.split('${Company_Name}')
				.join(
					this.jobPost.basic_details.org_structure?.name
						? this.jobPost.basic_details.org_structure?.name
						: '${Company_Name}',
				)
				.split('${Applicant_Name}')
				.join(this.application.jobseeker.full_name)
				.split('${Project_Location}')
				.join(
					`${this.jobPost.extra_details?.job_city?.job_post} - ${this.jobPost.extra_details?.job_country?.job_post}`,
				)
				.split('${Date}')
				.join(yearMonthDay(generateDateObject(this.jobPost.extra_details.joining_date)))
				.split('${Logo}')
				.join(`<img src="${this.logoFullPath}"/>`)
				.split('${Monthly_Salary}')
				.join(this.formGroup.controls.salaryToBeOffer.value + ' ' + this.defaultCurrency)
				.split('${Yearly_Salary}')
				.join(String(this.formGroup.controls.salaryToBeOffer.value * 12) + ' ' + this.defaultCurrency);
		}

		return '';
	}

	generateTemplate(): any {
		return `
                    <!doctype html>
                    <html lang="en">
                    <head>
                        <meta  http-equiv="Content-Type" content="text/html;charset=UTF-8">
                        <title>Offer</title>
                        <style>
                        body {
                            font-family: 'Helvetica Neue', 'Helvetica', Helvetica, Arial, sans-serif;
                            margin: 10px;
                        }
                        p {
                        text-align: left;
                        }
                        .benefits-container {
                          outline: none;
                        }
                        tbody {
                            display: block;
                        }
                        th {
                            text-align: left;
                            font-size: 14px;
                        }
                        th, td {
                            border: 1px solid #f4f7fc;
                            padding: 12px 5px 4px;
                            display: inline-block;
                            font-weight: normal;
                            text-align: left;
                            height: 43px;
                        }
                        .salary-benefit {
                            min-width: 210px;
                            padding-left: 5px;
                             font-size: 14px;
                             box-sizing: border-box;
                        }
                        .sub-salary-benefit {
                            font-size: 13px;
                            padding: 12px 15px 4px;
                            font-weight: normal;
                            min-width: 210px;
                            box-sizing: border-box;
                        }
                        .benefit-percentage {
                            font-size: 13px;
                            font-weight: normal;
                        }
                        .benefits-container {
                            width: 100%;
                        }
                        img {
                            max-width: 100%;
                        }
                        .yearly-benefit {
                            display: none;
                        }
                         .image-style-align-right{
                         float: right;
                         }
                          .image-style-align-left {

                            float: left;
                          }
                          .offer-container {
                              margin-top: 20px;
                              padding:40px;
                              figure {
                                margin: auto;
                              }
                          }
                          .total-benefit,
                          .table-header {
                                font-weight: bold;
                          }
                        </style>
                    </head>
                    <body>
                        <div class="offer-container">
                            ${this.editorContent
								.split('${Benefits}')
								.join(!this.noBenefits ? this.benefitsEditor.nativeElement.innerHTML : '')}
                        </div>
                    </body>
                    </html>`;
	}
}
