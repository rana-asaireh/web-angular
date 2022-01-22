import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TalentAcquisitionService } from '../../../../../services/talent-acquisition.service';
import { SalaryRange, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { OfferLetter } from '@shared/models/offer-letter';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { JobPostGETModel, OrgStructureUnit } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { ThemeService } from '../../../../../../settings/theme/theme.service';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FilesService } from '@shared/services/files.service';
import { DEBOUNCE_TIME } from '@shared/constants';
import { EditorService } from '@shared/components/editor/editor.service';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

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
		private fileService: FilesService,
		private editorService: EditorService,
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
	isOfferEditModeActive = false;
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
	salaryScaleSelectedUnits: string[] = [];
	offerInformation: any;
	salaryScale = '';
	offerLettersList!: OfferLetter[];
	salaryChanged: Subject<string> = new Subject<string>();
	noBenefits = false;
	logoFullPath: any;
	submitted = false;
	totalBenefitsValue = 0;
	currentOfferLetter!: any;
	websiteSettings!: WebsiteSettings;

	ngOnInit(): void {
		this.initializeForm();
		this.getOfferLetters();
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

	getOfferLetters(name = ''): void {
		this.applicationDetailService.getOfferLetters({ name }).subscribe((data: any) => {
			const dropDownList = this.talentAcquisitionService.fillDropDownOption(data.docs);
			this.offerLettersList = data.docs;
			this.offerLettersInput.options = dropDownList;

			// preselect first offer
			if (data.docs && data.docs[0]) {
				this.selectedOfferId = data.docs[0]._id;
				this.offerLetters.patchValue(data.docs[0]._id);
				this.offerLetterChanged({ id: this.selectedOfferId });
			}
		});
	}

	initDefaultOfferLetter(offerId: string): void {
		this.offerLetters.patchValue([offerId]);
	}

	salaryToBeOfferUpdated(filterText: any): void {
		if (this.salaryChanged.observers.length === 0) {
			this.salaryChanged.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()).subscribe(filterQuery => {
				this.calculateBenefits(filterQuery);
			});
		}
		this.salaryChanged.next(filterText);
	}

	toggleYearlyBenefits(): void {
		this.calculateBenefits(this.formGroup.value.salaryToBeOffer);
	}

	calculateBenefits(event: any): void {
		const salary = event?.control?.value || event;
		const params = {
			salary,
			units: this.salaryScaleSelectedUnits,
		};
		this.benefitsList = '';
		this.applicationDetailService.calculateBenefits(this.applicationId, params).subscribe(data => {
			const benefits = data.benefits;
			this.totalBenefitsValue = data.sum;
			this.noBenefits = !benefits.length;
			this.totalBenefitsValue = data.sum;
			if (!this.noBenefits) {
				const mainHeaders = `<table> <tbody>
                                <tr>
                                <!--we need to keep this in english always for ltr-->
                                <th class="benefit-ltr"><strong>
                                <p style="text-align: right;">${this.translateService.instant(
									'settings.offer_settings.salary_benefits_en',
								)}</p>
                    </strong></th>
                                <th><strong>${this.translateService.instant(
									'settings.offer_settings.monthly',
								)}</strong></th>
                                `;

				// show yearly header
				let yearlyHeader = '';
				if (this.formGroup.value.showYearlyBenefits) {
					yearlyHeader = `<th><strong>${this.translateService.instant(
						'settings.offer_settings.yearly',
					)}</strong></th>`;
				}
				// we need to keep this in arabic always for rtl
				const arabicBenefit = `<th class="benefit-rtl"><strong>
                                        <p style="text-align: right;">${this.translateService.instant(
											'settings.offer_settings.salary_benefits_ar',
										)}</p>
                                 </th>`;
				this.benefitsList = mainHeaders + yearlyHeader + arabicBenefit + '</tr>';

				benefits.forEach((benefit: any) => {
					const salaryBenefits = `<tr><td class="benefit-ltr"><strong>${
						benefit?.translations.EN.name
					}</strong></td>
                        <td> ${
							benefit.value
								? parseFloat(benefit?.value).toFixed(2) + ' ' + this.websiteSettings.default_currency
								: ''
						}
                    </td>
                     `;

					let yearlyBenefits = '';
					// show yearly benefits
					if (this.formGroup.value.showYearlyBenefits) {
						yearlyBenefits = `
                        <td> ${
							benefit.value
								? parseFloat(String(benefit?.value * 12)).toFixed(2) +
								  ' ' +
								  this.websiteSettings.default_currency
								: ''
						}
                    </td>`;
					}

					this.benefitsList +=
						salaryBenefits +
						yearlyBenefits +
						`<td class="benefit-rtl"><strong style="text-align:right;">${benefit?.translations.AR.name}</strong></td>` +
						'</tr>';

					// sub benefits
					if (benefit.sub_benefits && benefit.sub_benefits.length) {
						benefit.sub_benefits.forEach((info: any) => {
							const subBenefit = `<tr>
                        <td class="benefit-ltr">${info.name}</td>  <td>${parseFloat(info?.value).toFixed(2)} ${
								this.websiteSettings.default_currency
							}</td>
                        `;
							let yearlySubBenefit = '';
							// show sub yearly Benefits
							if (this.formGroup.value.showYearlyBenefits) {
								yearlySubBenefit = `<td> ${parseFloat(String(info?.value * 12)).toFixed(2)} ${
									this.websiteSettings.default_currency
								}</td>`;
							}
							this.benefitsList +=
								subBenefit +
								yearlySubBenefit +
								`<td class="benefit-rtl"><p style="text-align:right;">${info.name}</p></td>` +
								'</tr>';
						});
					}
				});

				if (this.totalBenefitsValue) {
					const totalBenefits = `<tr>
                <td class="benefit-ltr"> <strong>${this.translateService.instant(
					'settings.offer_settings.salary_to_be_offered_en',
				)}</strong></td>
                <td><strong>${
					parseFloat(String(this.totalBenefitsValue)).toFixed(2) + ' ' + this.websiteSettings.default_currency
				}</strong></td> `;

					let totalYearlyBenefits = '';
					// show total yearly Benefits
					if (this.formGroup.value.showYearlyBenefits) {
						totalYearlyBenefits = ` <td><strong>${
							parseFloat(String(this.totalBenefitsValue * 12)).toFixed(2) +
							' ' +
							this.websiteSettings.default_currency
						}</strong></td>`;
					}

					this.benefitsList +=
						totalBenefits +
						totalYearlyBenefits +
						`<td class="benefit-rtl"> <p style="text-align:right;"><strong>${this.translateService.instant(
							'settings.offer_settings.salary_to_be_offered_ar',
						)}</strong></p></td></tr>`;
				}

				this.benefitsList += `</tbody>
                </tbody></table>`;
			}
			this.formGroup.controls.benefitsInput.patchValue(this.benefitsList);
		});
	}

	// format benefit table based on benefit variable
	formatBenefitsTable(className: string = ''): string {
		if (className) {
			const parser = new DOMParser();
			const generatedDomElement = parser.parseFromString(this.benefitsList, 'text/html');
			const elements = generatedDomElement.body.getElementsByClassName(className) as any;
			while (elements.length > 0) {
				elements[0].parentNode.removeChild(elements[0]);
			}
			return generatedDomElement.body.innerHTML;
		}

		return this.benefitsList;
	}
	get benefits(): FormControl {
		return this.formGroup.controls.benefitsInput as FormControl;
	}

	getSalaryScaleUnits(unitsList: any): void {
		this.applicationDetailService.getSalaryScaleUnits().subscribe((scalesLevelsList: SalaryScaleLevel[]) => {
			this.generateSalaryScaleLevelsDropDowns(scalesLevelsList, unitsList);
		});
	}

	generateSalaryScaleLevelsDropDowns(scalesLevelsList: SalaryScaleLevel[], unitsList: any): void {
		scalesLevelsList.forEach((scaleLevel: SalaryScaleLevel, index: number) => {
			this.salaryScaleLevels.push(
				new FormGroup({
					name: this.inputsGenerator.generateFormControl(this.salaryScaleLevelInputs),
				}),
			);

			const dropDownList = this.talentAcquisitionService.fillDropDownOption(scaleLevel.units);

			// to preselect value
			const item = dropDownList.find((unit1: any) => {
				return unitsList.some((unit2: any) => {
					return unit2._id === unit1.key;
				});
			});

			this.salaryScaleLevelInputs.push(
				new Dropdown({
					key: 'salaryScaleLevel',
					label: scaleLevel.name,
					value: item ? item.key : '',
					placeholder: '',
					validation: {
						required: true,
					},
					options: dropDownList.map((unit: any) => {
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

		setTimeout(() => {
			this.salaryScaleLevelChanged();
		});
	}

	getOfferInformation(): void {
		this.applicationDetailService.getOfferInformation(this.applicationId).subscribe((data: any) => {
			this.offerInformation = data;
			this.getSalaryScaleUnits(data.job_post.extra_details.salary_scale_units);
		});
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.websiteSettings = settings;
		});
	}

	offerLetterChanged($event: any): void {
		const offer = this.offerLettersList.find((offerLetter: OfferLetter) => {
			return offerLetter._id === $event.id;
		});
		this.currentOfferLetter = offer;
		if (!offer?.is_document) {
			this.editorContent =
				offer?.content?.split('${Logo}').join(`<img src="${this.logoFullPath}" alt="company logo"/>`) || '';
		}
	}

	salaryScaleLevelChanged(): void {
		this.salaryScaleSelectedUnits = Object.values(this.formGroup.value.salaryScaleLevels)
			.map((selectedUnit: any) => selectedUnit.name)
			.filter(unit => unit) as string[];
		if (this.salaryScaleSelectedUnits.length) {
			this.generateSalaryScale();
		}
		if (this.formGroup.value.salaryToBeOffer) {
			this.calculateBenefits(this.formGroup.value.salaryToBeOffer);
		}
	}

	generateSalaryScale(): void {
		this.applicationDetailService.generateSalaryScale({ units: this.salaryScaleSelectedUnits }).subscribe(
			(data: SalaryRange) => {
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

	replaceOfferVariablesAndPreview(): void {
		this.isOfferEditModeActive = true;
		this.editorContent = this.replaceOfferVariables(this.editorContent);
	}

	previewDocumentBasedOffer(): void {
		if (this.currentOfferLetter?.is_document) {
			this.applicationDetailService
				.previewOfferLetterDocument(this.applicationId, {
					document: this.currentOfferLetter?.document,
					salary_to_be_offered: this.formGroup.controls.salaryToBeOffer?.value,
					show_yearly_benefits: this.formGroup.get('showYearlyBenefits')?.value,
				})
				.subscribe((response: any) => {
					this.fileService.getFile(response.file).subscribe(buffer => {
						downloadFileUsingBlob(response.file, buffer);
					});
				});
		}
	}

	onSubmit(): void {
		this.submitted = true;
		this.formGroup.markAllAsTouched();
		if (this.formGroup.controls.salaryToBeOffer.value) {
			if (this.editorContent) {
				this.editorContent = this.replaceOfferVariables(this.editorContent);
			}
			this.formSubmitted.emit({
				is_document: this.currentOfferLetter?.is_document || false,
				document: this.currentOfferLetter?.document,
				offer_letter: this.formGroup.value.offerLetters,
				salary_scale_units: this.formGroup.value.salaryScaleLevels.map((item: any) => {
					return item.name;
				}),
				offer_letter_content: this.generateTemplate(false),
				salary_to_be_offered: this.formGroup.controls.salaryToBeOffer?.value,
				show_yearly_benefits: this.formGroup.get('showYearlyBenefits')?.value,
			});
		}
	}

	replaceOfferVariables(offer: string): string {
		const variablesToReplace = [
			{ name: '${Job_Title}', value: this.jobPost.basic_details.title },
			{
				name: '${Company_Name}',
				value: this.jobPost.basic_details.org_structure?.name
					? this.jobPost.basic_details.org_structure?.name
					: '${Company_Name}',
			},
			{ name: '${Applicant_Name}', value: this.application.jobseeker?.full_name },
			{
				name: '${Project_Location}',
				value: `${this.jobPost.extra_details?.job_city?.job_post} - ${this.jobPost.extra_details?.job_country?.job_post}`,
			},
			{ name: '${Date}', value: yearMonthDay(generateDateObject(this.jobPost.extra_details.joining_date)) },
			{ name: '${Logo}', value: `<img src="${this.logoFullPath}"/>` },
			{
				name: '${Monthly_Salary}',
				value: this.totalBenefitsValue.toFixed(2) + ' ' + this.websiteSettings.default_currency,
			},
			{
				name: '${Yearly_Salary}',
				value: (this.totalBenefitsValue * 12).toFixed(2) + ' ' + this.websiteSettings.default_currency,
			},
			{ name: '${Candidate_Nationality}', value: this.application.jobseeker?.nationality?.job_seeker },
			{ name: '${Candidate_ID_Number}', value: this.application.jobseeker?.national_id || '' },
			{
				name: '${Candidate_Address}',
				value: `${this.application.jobseeker?.current_city_of_residence?.job_seeker}, ${this.application.jobseeker?.current_country_of_residence?.job_seeker}`,
			},
			{ name: '${Candidate_Phone_Number}', value: this.application.jobseeker?.mobile_number },
			{
				name: '${Joining_Date}',
				value: this.application.job_post?.extra_details?.immediately
					? this.translateService.instant('settings.offer_settings.immediately')
					: yearMonthDay(generateDateObject(this.application.job_post?.extra_details?.joining_date)),
			},
			{ name: '${The_City_Of_Work}', value: this.application.job_post?.extra_details?.job_city?.job_post },
			{ name: '${Candidate_Email}', value: this.application.jobseeker?.email },
			{ name: '${Benefits}', value: this.formatBenefitsTable() },
			{ name: '${Benefits_Ltr}', value: this.formatBenefitsTable('benefit-rtl') },
			{ name: '${Benefits_Rtl}', value: this.formatBenefitsTable('benefit-ltr') },
			{ name: '${Candidate_Gender}', value: this.application.jobseeker?.gender?.job_seeker },
			{
				name: '${Candidate_Country_Of_Residence}',
				value: this.application.jobseeker?.current_country_of_residence.job_seeker,
			},
			{
				name: '${Candidate_City_Of_Residence}',
				value: this.application.jobseeker?.current_city_of_residence.job_seeker,
			},
			{
				name: '${Candidate_Date_Of_Birth}',
				value: yearMonthDay(generateDateObject(this.application.jobseeker?.date_of_birth)),
			},
			{ name: '${Candidate_Marital_Status}', value: this.application.jobseeker?.marital_status?.job_seeker },
			{
				name: '${Org_Structure_Units}',
				value: this.generateOrgStructureUnits(this.application.job_post.basic_details.org_structure_units),
			},
			{
				name: '${Org_Structure_Units_Ltr}',
				value: this.generateOrgStructureUnits(
					this.application.job_post.basic_details.org_structure_units,
					'ltr',
				),
			},
			{
				name: '${Org_Structure_Units_Rtl}',
				value: this.generateOrgStructureUnits(
					this.application.job_post.basic_details.org_structure_units,
					'rtl',
				),
			},
			{
				name: '${Salary_Scale_Units}',
				value: this.generateSalaryScaleUnits(this.application.job_post.extra_details.salary_scale_units),
			},
			{
				name: '${Salary_Scale_Units_Ltr}',
				value: this.generateSalaryScaleUnits(this.application.job_post.extra_details.salary_scale_units, 'ltr'),
			},
			{
				name: '${Salary_Scale_Units_Rtl}',
				value: this.generateSalaryScaleUnits(this.application.job_post.extra_details.salary_scale_units, 'rtl'),
			},
		];

		if (offer) {
			// replace offer variables
			variablesToReplace.forEach((item: { name: string; value: any }) => {
				offer = replaceAllTemplateVariablesOccurrences(offer, item.name, item.value);
			});
			return offer;
		}
		return '';
	}

	generateOrgStructureUnits(orgStructureUnits: OrgStructureUnit[], className: string = ''): string {
		if (!orgStructureUnits) {
			return '';
		}
		let orgStructureUnitsString = '<table><tbody>';
		orgStructureUnits.forEach(orgStructureUnit => {
			orgStructureUnitsString += '<tr>';
			if (className === 'ltr' || !className) {
				orgStructureUnitsString += ` <td>${orgStructureUnit?.translations?.EN?.name} </td>`;
			}
			if (className === 'rtl' || !className) {
				orgStructureUnitsString += `<td><p style="text-align:right;">${orgStructureUnit?.translations?.AR?.name}</p> </td>`;
			}
			orgStructureUnitsString += '<tr/>';
		});
		orgStructureUnitsString += '</tbody></table>';
		return orgStructureUnitsString;
	}

	generateSalaryScaleUnits(salaryScaleUnits: any[], className: string = ''): string {
		if (!salaryScaleUnits || !salaryScaleUnits.length) {
			return '';
		}
		let salaryScaleUnitsString = '<table><tbody>';
		salaryScaleUnits.forEach((salaryScaleUnit: any) => {
			salaryScaleUnitsString += '<tr>';
			if (className === 'ltr' || !className) {
				salaryScaleUnitsString += ` <td> ${salaryScaleUnit?.translations?.EN?.name} </td>`;
			}
			if (className === 'rtl' || !className) {
				salaryScaleUnitsString += `<td><p style="text-align:right;"> ${salaryScaleUnit?.translations?.AR?.name}</p> </td>`;
			}
			salaryScaleUnitsString += '<tr/>';
		});
		salaryScaleUnitsString += '</tbody></table>';
		return salaryScaleUnitsString;
	}

	generateTemplate(preview: boolean): any {
		this.isOfferEditModeActive = true;
		const editorContent = document.createElement('div');
		editorContent.innerHTML = this.editorContent;
		this.editorService.formatBulletDirection(editorContent);

		const arabicFont = preview ? 'FS-Albert-Arabic-Web' : 'FS Albert Arabic Web';
		return `
                    <!doctype html>
                    <html lang="en">
                    <head>
                        <meta  http-equiv="Content-Type" content="text/html;charset=UTF-8">
                        <title>Offer</title>
                        <style>
                        body {
                            font-family: 'Ubuntu', ${arabicFont}, sans-serif;
                        }
                        table {
                        width: 100%;
                         border-collapse: collapse;
                        border-spacing: 0;
                        }
                        tbody {
                            width: 100%;
                        }
                        td, th {
                            min-width: 3em!important;
                               padding: 0 10px!important;
                                border: 1px solid #bfbfbf;
                                font-size: 15px;
                                font-weight: normal!important;
                                text-align: left;
                        }
                        img {
                            max-width: 100%;
                        }

                         .image-style-align-right{
                         float: right;
                         }
                          .image-style-align-left {

                            float: left;
                          }
                          .offer-container  figure {
                                margin: auto;
                          }
                          li {
                            font-size: 15px;
                            font-weight:400;
                            margin:0;
                            padding: 0;
                          }
                          p,li {
                        text-align: left;
                        line-height: 20px!important;
                        }
                        span {
                        line-height: 20px!important;
                        }
                            ul,
                          p {
                            display: block!important;
                            margin-block-start: 4px;
                            margin-block-end: 4px;
                            margin-inline-start: 0px;
                            margin-inline-end: 0px;
                            line-height: 20px !important;
                            margin: 0!important;
                            padding: 0;
                            border-width: 0px;
                            border-style: initial;
                            border-color: initial;
                            border-image: initial;
                            font-size: 15px;
                        }

                        .ck-content .table {
                            margin: 0!important;
                        }
                        </style>
                    </head>
                    <body>
                        <div class="offer-container">
                            ${editorContent.innerHTML}
                        </div>
                    </body>
                    </html>`;
	}

	offerLettersSearched(event: any): void {
		this.getOfferLetters(event.data.term);
	}
}
