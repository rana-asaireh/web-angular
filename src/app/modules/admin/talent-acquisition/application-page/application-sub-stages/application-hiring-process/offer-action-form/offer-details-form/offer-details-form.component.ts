import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';
import { Editor } from 'tinymce';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TalentAcquisitionService } from '../../../../../services/talent-acquisition.service';
import { SalaryPosition, SalaryRange, SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { OfferLetter } from '@shared/models/offer-letter';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Applicant, JobOffer } from '@shared/models/applicant';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { ThemeService } from '../../../../../../settings/theme/theme.service';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { decodeHtmlEntities, replaceAllTemplateVariablesOccurrences } from '@shared/utilities/string';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Unit } from '@shared/models/org-structure';
import { Translation } from '@shared/models/translations.model';
import {
	BenefitsDetails,
	CalculatedBenefit,
	CalculatedBenefits,
	CalculatedBenefitsResponse,
} from '@shared/models/benefits.model';
import { OfferBenefitsModalComponent } from '../offer-benefits-modal/offer-benefits-modal.component';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { RoutingDoc } from '@shared/models/routing-doc';
import { RoutingDocService } from '@modules/admin/offer-settings/routing-docs/service/routing-doc.service';
import { Stage } from '@shared/models/stages.model';
import { City } from '@shared/models/countries-and-cities.model';
import { DEBOUNCE_TIME, MIN_DATE } from '@shared/constants/general';
import { LANGUAGE, LANGUAGE_UPPER_CASE } from '@shared/constants/website-settings';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { JOB_CURRENCY } from '@shared/constants/jobs';
import convertNumberToWords, { formatNumberForCurrentLanguage } from '@shared/utilities/convertNumberToWords';
import { NUMBER_TO_WORD_LOCALE_CODE } from '@shared/models/number-to-words.model';
import { Education } from '@shared/models/education.model';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { PluralTranslatePipe } from '@shared/pipes/plural-translate.pipe';
import { Currency } from '@shared/models/currency.model';
import { HiringOfferModel } from '@shared/models/hiring-offer.model';
import { isNotNullable } from '@shared/utilities/object';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { SalaryRangeService } from 'src/app/modules/admin/offer-settings/salary-scale/salary-range/salary-range.service';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { OfferDetailsFormService } from './offer-details-form.service';
import { ChecklistItemService } from '../../checklist-with-upload-action-form/checklist-item/checklist-item.service';
import { DocumentHelperVariablesService } from '@shared/services/document-helper-variables.service';
import { ReferenceCheckEasyApprovalDetails } from '@shared/models/reference-check';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
@Component({
	selector: 'hyr-offer-details-form',
	templateUrl: './offer-details-form.component.html',
	styleUrls: ['./offer-details-form.component.scss'],
})
export class OfferDetailsFormComponent implements OnInit, OnChanges {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private applicationDetailService: ApplicationDetailService,
		private routingDocService: RoutingDocService,
		private talentAcquisitionService: TalentAcquisitionService,
		private fb: FormBuilder,
		private websiteSettingsService: WebsiteSettingsService,
		private translateService: TranslateService,
		private themeService: ThemeService,
		public modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private usersService: UsersService,
		public salaryRangeService: SalaryRangeService,
		private getFieldTranslation: getFieldTranslationPipe,
		private offerDetailsFormService: OfferDetailsFormService,
		private checklistItemService: ChecklistItemService,
		private documentHelperVariablesService: DocumentHelperVariablesService,
		private fullNamePipe: FullNamePipe,
		private ref: ChangeDetectorRef,
	) {}

	@Input() editableMode = true;
	@Output() offerShared = new EventEmitter<any>();
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() applicationId = '';
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;
	@Input() isGenerateNewOfferDisabled = true;
	@Input() isGeneratingNewOfferLabel = false;
	@Input() isOfferEditModeActive = false;
	@Input() stageName = '';
	@Input() stageToView: Stage | undefined;
	@Input() activeOffer!: HiringOfferModel;
	@Output() isGenerateChanged = new EventEmitter<any>();
	@Output() offerApproversUpdated = new EventEmitter<any>();
	@Output() regenerateNewOfferClicked = new EventEmitter<any>();
	@Output() offerUpdated = new EventEmitter<void>();
	@ViewChild('benefitsEditor') benefitsEditor: any;
	numberOfDecimalDigits!: number;
	editorConfig = {
		readOnly: false,
	};
	offerEditorContent = '';
	routingDocEditorContent = '';
	selectedOfferId = '';
	selectedRoutingDocId = '';
	benefitsList = '';
	previousSalaryPreviousValue = -1;
	commaTranslation = '';
	parser = new DOMParser();
	offerTinyMceEditor: Editor | undefined;
	routingDocTinyMceEditor: Editor | undefined;

	offerEditorInit({ editor }: { editor: Editor }): void {
		this.offerTinyMceEditor = editor;
	}

	routingDocEditorInit({ editor }: { editor: Editor }): void {
		this.routingDocTinyMceEditor = editor;
	}

	preferredCurrency: string = JOB_CURRENCY.SYSTEM_CURRENCY;
	defaultCurrency!: Currency;
	offerLettersInput = new Dropdown({
		key: 'offerLetters',
		label: 'talent_acquisition.select_offer_letter',
		options: [],
		config: {
			isSearchable: true,
			isDisabled: false,
		},
	});
	routingDocInput = new Dropdown({
		key: 'routingDocs',
		label: 'talent_acquisition.select_routing_doc',
		options: [],
		config: {
			isSearchable: true,
			isDisabled: false,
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
			isDisabled: false,
		},
	});
	benefitsInput: InputBase<string> = new TextArea({
		key: 'benefitsInput',
		label: '',
		config: {
			isDisabled: false,
		},
	});
	showYearlyBenefits = new Checkbox({
		key: 'showYearlyBenefits',
		label: 'settings.offer_settings.show_yearly_benefits',
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-0',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
			isDisabled: false,
		},
	});
	generateInCandidateCurrency: DynamicInput = {
		key: JOB_CURRENCY.JOB_SEEKER_CURRENCY,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		label: 'settings.offer_settings.generate_in_candidate_currency',
		value: false,
		config: {
			labelClasses: 'font-weight-bold mx-0',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
			isReadOnly: false,
		},
	};
	salaryScaleSelectedUnits: string[] = [];
	offerInformation: any;
	salaryScale: {
		label: string;
		from: number;
		to: number;
		mid: number;
		showSalaryOutOfRangeWarning: boolean;
		salaryPosition?: SalaryPosition;
	} = {
		label: '-',
		from: 0,
		to: 0,
		mid: 0,
		showSalaryOutOfRangeWarning: false,
	};

	offerLettersList!: OfferLetter[];
	routingDocsList!: RoutingDoc[];
	salaryChanged: Subject<any> = new Subject<any>();
	noBenefits = false;
	logoFullPath: any;
	submitted = false;
	totalBenefitsValue = 0;
	currentOfferLetter!: any;
	currentRoutingDoc?: RoutingDoc;
	websiteSettings!: WebsiteSettings;
	tableStyle = '';
	cellBorder = '';
	generatedCurrency?: string;
	generatedCurrencyInWords?: Translation;
	offerBenefitsModal!: NgbModalRef;
	benefit: InputBase<string> = new TextBox({
		key: 'benefit',
		label: '',
	});
	calculatedBenefits?: CalculatedBenefits;
	isThereBenefits = false;
	withRoutingDoc = false;
	LANGUAGE = '';

	generateInJobCurrency: DynamicInput = {
		key: JOB_CURRENCY.JOB_POST_CURRENCY,
		label: 'settings.offer_settings.generate_in_job_currency',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			labelClasses: 'font-weight-bold mx-0 ',
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
			isReadOnly: false,
		},
	};
	formattedDate!: LocalizedDatePipe;

	currencySwitchToggle:
		| {
				[currency: string]: {
					change: () => void;
					convertedCurrency: string | undefined;
					convertedCurrencyInWords: Translation | undefined;
				};
		  }
		| undefined;
	salaryScaleUnits: string[] = [];
	isMatchedBenefitsClicked = false;
	activeOfferInformationTab = 'offer_information';
	activeOfferTypeTab = 'offer_letter';
	salaryScaleLevelsSchemas: DynamicInput[] = [];
	salaryScaleLevels: SalaryScaleLevel[] = [];
	checklistVariables: { name: string; value: string }[] = [];
	referenceCheckList: ReferenceCheckEasyApprovalDetails[] = [];

	ngOnInit(): void {
		this.tableStyle = this.documentHelperVariablesService.getDefaultTableStyle;
		this.cellBorder = this.documentHelperVariablesService.getCellBorder;
		this.initializeForm();
		this.getOfferLetters();
		this.getOfferInformation();
		this.isOfferWithRoutingDoc();
		this.getWebsiteSettings();
		this.commaTranslation = this.translateService.instant('others.comma_v4');
		this.LANGUAGE = this.translateService.currentLang.toUpperCase();
		this.getCurrentUserData();
		this.formattedDate = new LocalizedDatePipe(this.translateService);
		this.offerLettersInput.label = this.translateService.instant('talent_acquisition.select_offer_letter_stage', {
			stageName: this.stageName,
		});
		if (this.application) {
			this.currencySwitchToggle = {
				[JOB_CURRENCY.JOB_POST_CURRENCY]: {
					change: () => {
						this.formGroup.controls?.[JOB_CURRENCY.JOB_SEEKER_CURRENCY]?.patchValue(false);
					},
					convertedCurrency: decodeHtmlEntities({
						str: this.application?.job_post?.extra_details?.salary_currency?.abbreviation ?? '',
					}),
					convertedCurrencyInWords: this.application?.job_post?.extra_details?.salary_currency?.translations,
				},
				[JOB_CURRENCY.JOB_SEEKER_CURRENCY]: {
					change: () => {
						this.formGroup?.controls?.[JOB_CURRENCY.JOB_POST_CURRENCY]?.patchValue(false);
					},
					convertedCurrency: decodeHtmlEntities({
						str: this.application?.jobseeker?.preferred_currency?.abbreviation ?? '',
					}),
					convertedCurrencyInWords: this.application?.jobseeker?.preferred_currency?.translations,
				},
			};
		}
		const currentStageIndex = this.jobPost.stages_clone?.findIndex(
			(stageClone: Stage) => stageClone._id === this.application.current_stage?.stage?._id,
		);
		if (currentStageIndex !== -1 && this.jobPost.stages_clone[currentStageIndex]?.salary_to_be_offered) {
			const lastOfferStage = this.jobPost.stages_clone
				.filter((_: Stage, index: number) => index < currentStageIndex)
				.reverse()
				.find((stageClone: Stage) => stageClone.actions?.[0]?.name === STAGE_ACTIONS.OFFER_CYCLE);
			if (lastOfferStage) {
				this.applicationDetailService
					.getApplicationOffersHistory(this.applicationId, lastOfferStage._id, false)
					.subscribe((offersList: JobOffer[]) => {
						if (offersList.length) {
							this.formGroup.patchValue({
								[this.salaryToBeOffer.key]: offersList[0].salary_to_be_offered,
							});
						}
					});
			}
		}

		this.getChecklistItemsVariables();
		this.getReferenceCheckList();
	}

	getHiringManagers(): string {
		let hiringManagersNames = '';
		const orgUnits = this.jobPost?.basic_details?.org_structure_units;
		const hiringManagers = this.jobPost?.basic_details?.hiring_managers;
		const jobHiringManagersIds = orgUnits[orgUnits.length - 1].hiring_managers;
		hiringManagers[hiringManagers.length - 1]?.admins?.forEach(hiringManager => {
			if (jobHiringManagersIds.includes(hiringManager?._id)) {
				hiringManagersNames += hiringManager?.full_name + ', ';
			}
		});
		// replace here used to remove the last comma and last white space
		return hiringManagersNames.replace(/,\s*$/, '');
	}

	setupOfferFormForView(): void {
		const isReadOnly = !this.editableMode;
		if (this.generateInCandidateCurrency.config) {
			this.generateInCandidateCurrency.config.isReadOnly = isReadOnly;
		}
		if (this.showYearlyBenefits.config) {
			this.showYearlyBenefits.config.isReadOnly = isReadOnly;
		}
		if (this.benefitsInput.config) {
			this.benefitsInput.config.isReadOnly = isReadOnly;
		}
		if (this.salaryToBeOffer.config) {
			this.salaryToBeOffer.config.isDisabled = isReadOnly;
		}
		if (this.routingDocInput.config) {
			this.routingDocInput.config.isReadOnly = isReadOnly;
		}
		if (this.offerLettersInput.config) {
			this.offerLettersInput.config.isDisabled = isReadOnly;
		}

		this.salaryScaleLevelsSchemas = this.salaryScaleLevelsSchemas.map(level => {
			const controlValue = this.formGroup.get('salaryScaleLevels')?.get(level.key)?.value;
			return {
				...level,
				answer: controlValue ? [controlValue] : [],
				config: {
					...level.config,
					isReadOnly,
				},
			};
		});

		this.editorConfig.readOnly = isReadOnly;
	}

	ngOnChanges(changes: SimpleChanges): void {
		this.reinitializeDocuments(changes);
		this.isOfferWithRoutingDoc();
		if (changes.editableMode) {
			this.setupOfferFormForView();
		}
		if (this.websiteSettings?.show_routing_docs && this.withRoutingDoc) {
			if (!this.routingDocsList?.length || changes?.application?.currentValue) {
				this.getRoutingDocs();
			}
		} else {
			this.withRoutingDoc = false;
		}
	}

	reinitializeDocuments(changes: SimpleChanges): void {
		const { currentValue, previousValue } = changes?.application || {};
		const currentStageId = currentValue?.current_stage?.stage?._id;
		const previousStageId = previousValue?.current_stage?.stage?._id;
		if (currentStageId !== previousStageId) {
			this.formGroup.reset();
			this.getOfferLetters();
			if (this.withRoutingDoc) {
				this.getRoutingDocs();
			}
		}
	}
	get offerLetters(): FormArray {
		return this.formGroup.get('offerLetters') as FormArray;
	}

	get routingDocs(): FormArray {
		return this.formGroup.get('routingDocs') as FormArray;
	}

	get salaryScaleLevelsFormGroup(): FormGroup {
		return this.formGroup.get('salaryScaleLevels') as FormGroup;
	}

	isOfferWithRoutingDoc(): void {
		const currentClonedStage = this.jobPost.stages_clone.find((stage: Stage) => {
			return stage._id === this.application?.current_stage.stage._id;
		});

		this.withRoutingDoc = currentClonedStage?.with_routing_doc ? currentClonedStage?.with_routing_doc : false;
	}

	getCurrentUserData(): void {
		this.themeService.themeObservable$.subscribe(theme => {
			if (theme && theme.logo) {
				this.logoFullPath = apiPaths.files.getFile.replace(
					'{file_key}',
					encodeURIComponent(theme.logo?.translations?.[this.LANGUAGE] || theme.logo?.logo),
				);
			}
		});
	}

	initializeForm(): void {
		this.formGroup = this.fb.group({
			offerLetters: new FormControl(this.offerLetters),
			routingDocs: new FormControl(this.routingDocs),
			salaryScaleLevels: this.fb.array([]),
			salaryToBeOffer: this.inputsGenerator.generateFormControl(this.salaryToBeOffer),
			benefitsInput: this.inputsGenerator.generateFormControl(this.benefitsInput),
			showYearlyBenefits: this.inputsGenerator.generateFormControl(this.showYearlyBenefits),
		});
	}

	getOfferLetters(name = ''): void {
		this.applicationDetailService
			.getOfferLetters({
				name,
				salary_scale_units: this.salaryScaleUnits,
				job_post: this.jobPost._id,
				stage: this.application?.current_stage.stage._id,
			})
			.subscribe(data => {
				const dropDownList = this.talentAcquisitionService.fillDropDownOption(data.docs);
				this.offerLettersList = data.docs;
				this.offerLettersInput = {
					...this.offerLettersInput,
					options: dropDownList,
					config: {
						...this.offerLettersInput.config,
						// if the list that back depending just on the scale units flag and it is one item it will be selected and disabled
						isReadOnly: dropDownList.length === 1 && !name,
					},
				};

				// preselect first offer
				if (data.docs && data.docs[0]) {
					this.selectedOfferId = data.docs[0]._id;
					this.offerLetters.patchValue(data.docs[0]._id);
					this.offerLetterChanged({ id: this.selectedOfferId });
				} else {
					this.selectedOfferId = '';
					this.offerLetters.reset();
					this.offerLetterChanged({ id: this.selectedOfferId });
				}
			});
	}

	getRoutingDocs(name = ''): void {
		this.routingDocService.getAll({ name }).subscribe((data: any) => {
			const dropDownList = this.talentAcquisitionService.fillDropDownOption(data.docs);
			this.routingDocsList = data.docs;
			this.routingDocInput.options = dropDownList;

			// preselect first routing doc
			if (data.docs && data.docs[0]) {
				this.selectedRoutingDocId = data.docs[0]._id;
				this.routingDocs.patchValue(data.docs[0]._id);
				this.routingDocChanged({ id: this.selectedRoutingDocId });
			}
		});
	}

	initDefaultOfferLetter(offerId: string): void {
		this.offerLetters.patchValue([offerId]);
	}

	salaryToBeOfferUpdated(filterText: any): void {
		if (this.salaryChanged.observers.length === 0) {
			this.salaryChanged.pipe(debounceTime(DEBOUNCE_TIME), distinctUntilChanged()).subscribe(filterQuery => {
				this.isMatchedBenefitsClicked = false;
				const filterControl = filterQuery.control;
				const filterControlValidation = filterControl.valid;
				if (this.websiteSettings.enable_salary_range && (this.salaryScale.from || this.salaryScale.to)) {
					this.isGenerateChanged.emit({ isGenerateNewOfferDisabled: true });
					const isSalaryOutOfRange = this.isOutOfRange(
						filterControl.value,
						this.salaryScale.from,
						this.salaryScale.to,
					);
					this.salaryScale.showSalaryOutOfRangeWarning = isSalaryOutOfRange;
					isSalaryOutOfRange
						? ((this.salaryScale.showSalaryOutOfRangeWarning = filterControlValidation),
						  this.isGenerateChanged.emit({ isGenerateNewOfferDisabled: isSalaryOutOfRange }))
						: (this.isMatchedBenefitsClicked = false);
				} else {
					if (filterQuery.control.valid) {
						this.isMatchedBenefitsClicked = false;
					} else {
						this.isGenerateChanged.emit({ isGenerateNewOfferDisabled: !filterControlValidation });
					}
					this.salaryScale.showSalaryOutOfRangeWarning = false;
				}
			});
		}
		this.salaryChanged.next(filterText);
	}

	toggleYearlyBenefits(): void {
		this.isMatchedBenefitsClicked = false;
	}

	calculateBenefits(event: any): void {
		const salary = event?.control?.value || event;
		const params = {
			salary,
			units: this.salaryScaleSelectedUnits,
			use_preferred_currency: this.preferredCurrency,
		};
		this.benefitsList = '';
		this.applicationDetailService
			.calculateBenefits(this.applicationId, params)
			.subscribe((data: CalculatedBenefitsResponse) => {
				// to reset form on change salary after replacement
				if (this.isOfferEditModeActive) {
					this.isGenerateChanged.emit({ isOfferEditModeActive: false });
					this.isThereBenefits = false;
					this.offerLetterChanged({ id: this.currentOfferLetter._id });
					if (this.currentRoutingDoc) {
						this.routingDocChanged({ id: this.currentRoutingDoc._id });
					}
				}
				// and to make replacement button disabled before benefit modal is open
				this.isGenerateChanged.emit({ isGenerateNewOfferDisabled: !event.control?.valid });
				this.generatedCurrency =
					this.currencySwitchToggle?.[data.is_converted]?.convertedCurrency ??
					this.websiteSettings.default_currency;
				this.generatedCurrencyInWords =
					this.currencySwitchToggle?.[data.is_converted]?.convertedCurrencyInWords ??
					this.websiteSettings.default_currency_obj.translations;

				if (data.all_benefits.length === 0) {
					this.assignBenefits(
						{
							_id: null,
							name: '',
							benefits: [],
							sum: 0,
						},
						{
							_id: null,
							name: '',
							benefits: [],
							sum: 0,
						},
					);
				} else if (data.all_benefits.length === 1) {
					this.assignBenefits(data.all_benefits[0], data?.default_all_benefits?.[0]);
				} else if (data.all_benefits.length > 1) {
					if (this.offerBenefitsModal) {
						this.offerBenefitsModal.dismiss();
					}
					this.offerBenefitsModal = this.modalService.open(OfferBenefitsModalComponent, {
						centered: true,
					});
					this.offerBenefitsModal.componentInstance.calculatedBenefits = data;
					this.offerBenefitsModal.componentInstance.currency = this.generatedCurrency;
					this.offerBenefitsModal.result
						.then(result => {
							this.assignBenefits(result.benefits, result?.defaultBenefits);
						})
						.catch(() => {});
				}
			});
	}

	moveFreeTextsToEndOfArray(benefits: CalculatedBenefit[]): CalculatedBenefit[] {
		const freeTextbenefits = benefits?.filter((benefit: CalculatedBenefit) => {
			return !benefit?.percentage && benefit?.value === undefined;
		});
		if (!freeTextbenefits?.length) {
			return benefits;
		}
		const remainingBenefits = benefits?.filter((benefit: CalculatedBenefit) => {
			return benefit?.percentage || benefit?.value !== undefined;
		});
		return [...remainingBenefits, ...freeTextbenefits];
	}

	assignBenefits(calculatedBenefits: CalculatedBenefits, defaultCalculatedBenefits?: CalculatedBenefits): void {
		this.isMatchedBenefitsClicked = true;
		this.calculatedBenefits = calculatedBenefits;
		let benefits = calculatedBenefits.benefits;
		let defaultBenefits = defaultCalculatedBenefits?.benefits;
		const totalDefaultBenefitsValue = defaultCalculatedBenefits?.sum;
		if (benefits?.length) {
			benefits = this.moveFreeTextsToEndOfArray(benefits);
		}
		if (defaultBenefits?.length) {
			defaultBenefits = this.moveFreeTextsToEndOfArray(defaultBenefits);
		}
		this.isThereBenefits = !!calculatedBenefits?.benefits?.length;
		this.totalBenefitsValue = parseFloat(String(calculatedBenefits.sum));
		this.noBenefits = !benefits?.length;
		if (!this.noBenefits) {
			const mainHeaders = `<div>${this.tableStyle}<table class="main-table"> <tbody>
			<tr ${this.cellBorder}>
			<!--we need to keep this in english always for ltr-->
			<th ${this.cellBorder} class="ltr">${this.translateService.instant('settings.offer_settings.salary_benefits_en')}</th>
			<th ${this.cellBorder} class="default" >${this.translateService.instant('settings.offer_settings.monthly')}</th>
			${
				defaultBenefits
					? `<th ${this.cellBorder} class="multiple-currencies" >${this.translateService.instant(
							'settings.offer_settings.monthly',
					  )}</th>`
					: ''
			}
			<th ${this.cellBorder} class="arabic-words text-align-center" >${this.translateService.instant(
				'settings.offer_settings.monthly_ar',
			)}</th>
			<th ${this.cellBorder} class="english-words text-align-center" >${this.translateService.instant(
				'settings.offer_settings.monthly_en',
			)}</th>
			<th ${this.cellBorder} class="arabic-words text-align-center" >${this.translateService.instant(
				'settings.offer_settings.monthly_in_words_ar',
			)}</th>
			<th ${this.cellBorder} class="english-words text-align-center" >${this.translateService.instant(
				'settings.offer_settings.monthly_in_words_en',
			)}</th>                      `;

			// show yearly header
			let yearlyHeader = '';
			let yearlyInWordsHeader = '';
			if (this.formGroup.value.showYearlyBenefits) {
				yearlyHeader = `<th ${this.cellBorder} class="default" >${this.translateService.instant(
					'settings.offer_settings.yearly',
				)}</th>
				${
					defaultBenefits
						? `<th ${this.cellBorder} class="multiple-currencies" >${this.translateService.instant(
								'settings.offer_settings.yearly',
						  )}</th>`
						: ''
				}
				<th ${this.cellBorder} class="arabic-words text-align-center">${this.translateService.instant(
					'settings.offer_settings.yearly_ar',
				)}</th>
				<th ${this.cellBorder} class="english-words text-align-center">${this.translateService.instant(
					'settings.offer_settings.yearly_en',
				)}</th>`;

				yearlyInWordsHeader = `<th ${
					this.cellBorder
				} class="arabic-words text-align-center" >${this.translateService.instant(
					'settings.offer_settings.yearly_in_words_ar',
				)}</th>
				<th ${this.cellBorder}  class="english-words text-align-center" >${this.translateService.instant(
					'settings.offer_settings.yearly_in_words_en',
				)}</th>`;
			}
			// we need to keep this in arabic always for rtl
			const arabicBenefit = `<th ${this.cellBorder} class="rtl"><strong>
					${this.translateService.instant('settings.offer_settings.salary_benefits_ar')}
			 </th>`;
			this.benefitsList = mainHeaders + yearlyHeader + yearlyInWordsHeader + arabicBenefit + '</tr>';

			benefits.forEach((benefit: CalculatedBenefit, index: number) => {
				const salaryBenefits = `<tr><td ${this.cellBorder} class="ltr">${benefit?.translations.EN.name}</td>
				<td ${this.cellBorder} class="default"> ${+benefit.value ? this.formatBenefitNumber(benefit?.value, false) : ''}
				</td>

				${
					defaultBenefits
						? `<td ${this.cellBorder} class="multiple-currencies"> ${
								defaultBenefits[index].value
									? this.formatBenefitNumber(defaultBenefits[index].value, false, '', true)
									: ''
						  }
				</td>`
						: ''
				}

				<td ${this.cellBorder} class="arabic-words text-align-center direction-rtl"> ${
					benefit.value ? this.formatBenefitNumber(benefit?.value, false, LANGUAGE.AR) : ''
				}
				</td>
				<td ${this.cellBorder} class="english-words text-align-center"> ${
					benefit.value ? this.formatBenefitNumber(benefit?.value, false) : ''
				}
				</td>
				<td ${this.cellBorder} class="arabic-words"> ${
					benefit.value ? this.formatBenefitNumber(benefit?.value, true, LANGUAGE.AR) : ''
				}
				</td>
				<td ${this.cellBorder} class="english-words"> ${
					benefit.value ? this.formatBenefitNumber(benefit?.value, true, LANGUAGE.EN) : ''
				}
					</td>`;

				let yearlyBenefits = '';
				// show yearly benefits
				if (this.formGroup.value.showYearlyBenefits) {
					yearlyBenefits = `
				<td ${this.cellBorder} class="default"> ${benefit.value ? this.formatBenefitNumber(benefit?.value * 12, false) : ''}
				</td>

				${
					defaultBenefits
						? `<td ${this.cellBorder} class="multiple-currencies"> ${
								defaultBenefits[index].value
									? this.formatBenefitNumber(defaultBenefits[index].value * 12, false, '', true)
									: ''
						  }
				</td>`
						: ''
				}
				<td ${this.cellBorder} class="arabic-words text-align-center direction-rtl"> ${
						benefit.value ? this.formatBenefitNumber(benefit?.value * 12, false, LANGUAGE.AR) : ''
					}
				</td>
				<td ${this.cellBorder} class="english-words text-align-center"> ${
						benefit.value ? this.formatBenefitNumber(benefit?.value * 12, false) : ''
					}
				</td>
				<td ${this.cellBorder} class="arabic-words"> ${
						benefit.value ? this.formatBenefitNumber(benefit?.value * 12, true, LANGUAGE.AR) : ''
					}
					</td>
					<td ${this.cellBorder} class="english-words">  ${
						benefit.value ? this.formatBenefitNumber(benefit?.value * 12, true, LANGUAGE.EN) : ''
					}
				</td>`;
				}

				this.benefitsList +=
					salaryBenefits +
					yearlyBenefits +
					`<td ${this.cellBorder} class="rtl">${benefit?.translations?.AR.name}</td>` +
					'</tr>';

				// sub benefits
				if (benefit.sub_benefits && benefit.sub_benefits.length) {
					benefit.sub_benefits.forEach((info: CalculatedBenefit, subIndex: number) => {
						const subBenefit = `<tr>
						<td ${this.cellBorder} class="ltr">${info?.translations?.EN.name}</td>
						<td ${this.cellBorder} class="default">${this.formatBenefitNumber(info?.value, false)}</td>

						${
							defaultBenefits
								? `<td ${this.cellBorder} class="multiple-currencies">${this.formatBenefitNumber(
										defaultBenefits[index].sub_benefits?.[subIndex]?.value as number,
										false,
										'',
										true,
								  )}</td>`
								: ''
						}
						<td ${this.cellBorder} class="arabic-words text-align-center direction-rtl">${this.formatBenefitNumber(
							info?.value,
							false,
							LANGUAGE.AR,
						)}</td>
						<td ${this.cellBorder} class="english-words text-align-center">${this.formatBenefitNumber(info?.value, false)}</td>
						<td ${this.cellBorder} class="arabic-words"> ${this.formatBenefitNumber(info?.value, true, LANGUAGE.AR)}</td>
						<td ${this.cellBorder} class="english-words">${this.formatBenefitNumber(info?.value, true, LANGUAGE.EN)}</td> `;

						let yearlySubBenefit = '';
						// show sub yearly Benefits
						if (this.formGroup.value.showYearlyBenefits) {
							yearlySubBenefit = `<td ${
								this.cellBorder
							} class="default" style="font-weight: bold;"><strong>${this.formatBenefitNumber(
								info?.value * 12,
								false,
							)}</strong></td>
							${
								defaultBenefits
									? `<td ${
											this.cellBorder
									  } class="multiple-currencies" style="font-weight: bold;"><strong>${this.formatBenefitNumber(
											(defaultBenefits[index].sub_benefits?.[subIndex]?.value as number) * 12,
											false,
											'',
											true,
									  )}</strong></td>`
									: ''
							}
							<td ${
								this.cellBorder
							} class="arabic-words text-align-center direction-rtl" style="font-weight: bold;"><strong>${this.formatBenefitNumber(
								info?.value * 12,
								false,
								LANGUAGE.AR,
							)}</strong></td>
							<td ${
								this.cellBorder
							} class="english-words text-align-center" style="font-weight: bold;"><strong>${this.formatBenefitNumber(
								info?.value * 12,
								false,
							)}</strong></td>
							<td ${this.cellBorder} class="arabic-words" style="font-weight: bold;"><strong>${this.formatBenefitNumber(
								info?.value * 12,
								true,
								LANGUAGE.AR,
							)}</strong></td>
 							 <td ${this.cellBorder} class="english-words" style="font-weight: bold;"><strong>${this.formatBenefitNumber(
								info?.value * 12,
								true,
								LANGUAGE.EN,
							)}</strong></td>`;
						}
						this.benefitsList +=
							subBenefit +
							yearlySubBenefit +
							`<td ${this.cellBorder} class="rtl">${info?.translations?.AR.name}</td>` +
							`</tr>`;
					});
				}
			});

			if (this.totalBenefitsValue) {
				const totalBenefits = `<tr>
					<td ${this.cellBorder} class="ltr"> <strong>${this.translateService.instant(
					'settings.offer_settings.salary_to_be_offered_en',
				)}</strong></td>
					<td ${this.cellBorder} class="default" ><strong>${this.formatBenefitNumber(
					this.totalBenefitsValue,
					false,
				)}</strong></td>
				${
					defaultBenefits
						? `<td ${this.cellBorder} class="multiple-currencies" ><strong>${this.formatBenefitNumber(
								totalDefaultBenefitsValue as number,
								false,
								'',
								true,
						  )}</strong></td>`
						: ''
				}
					<td ${this.cellBorder} class="arabic-words text-align-center direction-rtl" ><strong>${this.formatBenefitNumber(
					this.totalBenefitsValue,
					false,
					LANGUAGE.AR,
				)}</strong></td>
					<td ${this.cellBorder} class="english-words text-align-center" ><strong>${this.formatBenefitNumber(
					this.totalBenefitsValue,
					false,
				)}</strong></td>
					<td ${this.cellBorder}  class="arabic-words"><strong>${this.formatBenefitNumber(
					this.totalBenefitsValue,
					true,
					LANGUAGE.AR,
				)}</strong></td>
					<td ${this.cellBorder} class="english-words"><strong>${this.formatBenefitNumber(
					this.totalBenefitsValue,
					true,
					LANGUAGE.EN,
				)}</strong></td>`;

				let totalYearlyBenefits = '';
				// show total yearly Benefits
				if (this.formGroup.value.showYearlyBenefits) {
					totalYearlyBenefits = `
					<td ${this.cellBorder}  class="default" ><strong>${this.formatBenefitNumber(
						this.totalBenefitsValue * 12,
						false,
					)}</strong></td>
					${
						defaultBenefits
							? `<td ${this.cellBorder}  class="multiple-currencies" ><strong>${this.formatBenefitNumber(
									(totalDefaultBenefitsValue as number) * 12,
									false,
									'',
									true,
							  )}</strong></td>`
							: ''
					}
					<td ${this.cellBorder} class="arabic-words text-align-center direction-rtl" ><strong>${this.formatBenefitNumber(
						this.totalBenefitsValue * 12,
						false,
						LANGUAGE.AR,
					)}</strong></td>
					<td ${this.cellBorder} class="english-words text-align-center" ><strong>${this.formatBenefitNumber(
						this.totalBenefitsValue * 12,
						false,
					)}</strong></td>
<td ${this.cellBorder}  class="arabic-words"><strong>${this.formatBenefitNumber(
						this.totalBenefitsValue * 12,
						true,
						LANGUAGE.AR,
					)}</strong></td>
<td ${this.cellBorder} class="english-words"><strong>${this.formatBenefitNumber(
						this.totalBenefitsValue * 12,
						true,
						LANGUAGE.EN,
					)}</strong></td>
`;
				}

				this.benefitsList +=
					totalBenefits +
					totalYearlyBenefits +
					`<td ${this.cellBorder} class="rtl"> <strong>${this.translateService.instant(
						'settings.offer_settings.salary_to_be_offered_ar',
					)}</strong></td></tr>`;
			}

			this.benefitsList += `</tbody>
</tbody></table></div>`;
		}
		this.formGroup.controls.benefitsInput.patchValue(this.formatBenefitsTable(['arabic-words', 'english-words']));
	}

	formatBenefitNumber(
		value: number | undefined,
		isNumberToWords: boolean,
		language?: string,
		defaultCurrency = false,
	): string {
		if (!isNotNullable(value)) {
			return '';
		}

		if (!isNumberToWords) {
			const formattedValue = formatNumberForCurrentLanguage({
				value,
				numberOfDecimalDigits: this.numberOfDecimalDigits,
				targetLanguage: LANGUAGE.EN,
			});

			const currencySource = defaultCurrency
				? this.defaultCurrency?.abbreviation ?? ''
				: this.generatedCurrency ?? '';

			const shouldDecode = currencySource.includes('&#x') || currencySource.includes('&');
			const decodedCurrency = shouldDecode ? decodeHtmlEntities({ str: currencySource }) : currencySource;
			const isSar = /^[\uE000-\uF8FF]$/.test(decodedCurrency);

			const currencyLabel = isSar
				? `<span style="font-family: 'Saudi-Riyal'">${decodedCurrency}</span>`
				: decodedCurrency;

			return `${currencyLabel} ${formattedValue}`;
		}

		const fixedValue = +parseFloat(String(value)).toFixed(this.numberOfDecimalDigits);
		//  converted fixedValue to number using + , because we need the decimal value
		if (language === LANGUAGE.EN) {
			return `${convertNumberToWords(fixedValue, NUMBER_TO_WORD_LOCALE_CODE.EN)} ${
				this.generatedCurrencyInWords?.EN?.name
			} ${this.translateService.instant('settings.offer_settings.only_en')}`;
		} else {
			return `${convertNumberToWords(fixedValue, NUMBER_TO_WORD_LOCALE_CODE.AR)} ${
				this.generatedCurrencyInWords?.AR?.name
			} ${this.translateService.instant('settings.offer_settings.only_ar')}`;
		}
	}

	// format benefit table based on benefit variable
	formatBenefitsTable(classNames: string[] = []): string {
		if (classNames.length) {
			const generatedDomElement = this.parser.parseFromString(this.benefitsList, 'text/html');
			classNames.forEach(classname => {
				const elements = generatedDomElement.body.getElementsByClassName(classname) as any;
				while (elements.length > 0) {
					elements[0].parentNode.removeChild(elements[0]);
				}
			});

			// TODO: the returned value should be always generatedDomElement.head.innerHTML + generatedDomElement.body.innerHTML
			// Since we styles the offers manually , i can't find a solution to not affect the manual style for old offers.
			// So i kept the benefits variables as how it was , but any benefit contains words or the old benefits lists will accept the style
			// for ALL THE OFFER.
			if (classNames.includes('arabic-words') && classNames.includes('english-words')) {
				// added this condition because the old benefits list was accepting style
				if (classNames.length === 2) {
					return generatedDomElement.head.innerHTML + generatedDomElement.body.innerHTML;
				}
				return generatedDomElement.body.innerHTML;
			} else {
				return generatedDomElement.head.innerHTML + generatedDomElement.body.innerHTML;
			}
		}

		return this.benefitsList;
	}

	// previousSalary , salaryPercentage, salaryDifference are used as id tags to calculate salaryPercentage and salaryDifference
	// and do the calculation , then sit the result inside salaryPercentage and salaryDifference id tag
	// this feature is supported only for INMAA client
	calculateSalaryValues({ offer, editor }: { offer: string; editor?: Editor }): string {
		const generatedDomElement = this.parser.parseFromString(offer, 'text/html');
		const targetBody = editor ? editor.getBody() : generatedDomElement.body;
		const salaryPercentageItem = targetBody.querySelector('#salaryPercentage');
		const salaryDifferenceItem = targetBody.querySelector('#salaryDifference');
		const previousSalaryItem = targetBody.querySelector('#previousSalary');
		const totalCurrentSalary = Number(this.totalBenefitsValue || this.formGroup?.value?.salaryToBeOffer);

		if (!previousSalaryItem || !totalCurrentSalary || isNaN(totalCurrentSalary)) {
			return offer;
		}

		const previousSalaryValue = Number(previousSalaryItem.textContent);

		if (isNaN(previousSalaryValue) || previousSalaryValue === this.previousSalaryPreviousValue) {
			return offer;
		}

		this.previousSalaryPreviousValue = previousSalaryValue;

		if (salaryPercentageItem) {
			salaryPercentageItem.textContent = this.calculatePercentageIncrease(
				previousSalaryValue,
				totalCurrentSalary,
			);
		}
		if (salaryDifferenceItem) {
			salaryDifferenceItem.textContent = this.calculateSalaryDifference({
				previousSalaryValue,
				totalCurrentSalary,
			});
		}

		return editor ? editor.getContent() : `${generatedDomElement.head.innerHTML}${targetBody.innerHTML}`;
	}

	// Dynamically calculates percentage increase and salary difference for all previousValue/totalValue ID pairs in the template.
	// Supports numbered variants: #previousValue, #totalValue, #percentageValue, #differenceValue
	// and #previousValue1, #totalValue1, #percentageValue1, #differenceValue1, etc.
	calculateDynamicPercentageValues({ offer, editor }: { offer: string; editor?: Editor }): string {
		const generatedDomElement = this.parser.parseFromString(offer, 'text/html');
		const targetBody = editor ? editor.getBody() : generatedDomElement.body;

		const previousValueItems = targetBody.querySelectorAll('[id^="previousValue"]');

		if (!previousValueItems.length) {
			return offer;
		}

		let anyChangeProcessed = false;

		previousValueItems.forEach((previousValueItem: Element) => {
			// Extract suffix: 'previousValue' → '', 'previousValue1' → '1'
			const suffix = previousValueItem.id.slice('previousValue'.length);

			const totalValueItem = targetBody.querySelector(`#totalValue${suffix}`);
			if (!totalValueItem) {
				return;
			}

			const previousValue = Number(previousValueItem?.textContent);
			const totalValue = Number(totalValueItem?.textContent);

			if (isNaN(previousValue) || isNaN(totalValue)) {
				return;
			}

			const percentageValueItem = targetBody.querySelector(`#percentageValue${suffix}`);
			if (percentageValueItem) {
				percentageValueItem.textContent = this.calculatePercentageIncrease(previousValue, totalValue);
				anyChangeProcessed = true;
			}

			const differenceValueItem = targetBody.querySelector(`#differenceValue${suffix}`);
			if (differenceValueItem) {
				differenceValueItem.textContent = this.calculateSalaryDifference({
					previousSalaryValue: previousValue,
					totalCurrentSalary: totalValue,
				});
				anyChangeProcessed = true;
			}
		});

		if (!anyChangeProcessed) {
			return offer;
		}

		return editor ? editor.getContent() : `${generatedDomElement.head.innerHTML}${targetBody.innerHTML}`;
	}

	get benefits(): FormControl {
		return this.formGroup.controls.benefitsInput as FormControl;
	}

	isValidToDoCalculation({ previousValue, totalValue }: { previousValue: number; totalValue: number }): boolean {
		const isPreviousSalaryValidPositiveNumber = !isNaN(previousValue) && previousValue > 0;
		const isTotalSalaryValidPositiveNumber = !isNaN(totalValue) && totalValue > 0;
		return isPreviousSalaryValidPositiveNumber && isTotalSalaryValidPositiveNumber;
	}

	calculateSalaryDifference({
		previousSalaryValue,
		totalCurrentSalary,
	}: {
		previousSalaryValue: number;
		totalCurrentSalary: number;
	}): string {
		return this.isValidToDoCalculation({ previousValue: previousSalaryValue, totalValue: totalCurrentSalary })
			? parseFloat(String(totalCurrentSalary - previousSalaryValue)).toFixed(2)
			: //  160 is ascii code for (no space break).
			  String.fromCharCode(160);
	}

	calculatePercentageIncrease(previousSalary: number, totalSalary: number): string {
		return this.isValidToDoCalculation({ previousValue: previousSalary, totalValue: totalSalary })
			? parseFloat(String(((totalSalary - previousSalary) / previousSalary) * 100)).toFixed(2) + '%'
			: //  160 is ascii code for (no space break).
			  String.fromCharCode(160);
	}

	getSalaryScaleUnits(unitsList: any): void {
		this.applicationDetailService.getSalaryScaleUnits().subscribe((scalesLevelsList: SalaryScaleLevel[]) => {
			this.salaryScaleLevels = scalesLevelsList;
			this.generateSalaryScaleLevelsDropDowns(scalesLevelsList, unitsList);
		});
	}

	generateSalaryScaleLevelsDropDowns(scalesLevelsList: SalaryScaleLevel[], unitsList: any): void {
		this.salaryScaleLevelsSchemas = this.salaryRangeService.generateSalaryScaleLevels({
			salaryScaleLevels: scalesLevelsList,
			selectedUnits: unitsList || [],
			formGroup: this.formGroup,
			controlName: 'salaryScaleLevels',
			editableMode: this.editableMode,
		});
		setTimeout(() => {
			this.salaryScaleLevelChanged();
		});
	}

	getOfferInformation(): void {
		this.applicationDetailService.getOfferInformation(this.applicationId).subscribe(data => {
			this.offerInformation = data;
			const currentLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
			data.job_post.extra_details.salary_scale_units.forEach((unit: Unit) => {
				unit.name = unit.translations?.[currentLanguage]?.name;
			});
			this.getSalaryScaleUnits(data.job_post.extra_details.salary_scale_units);
		});
	}

	getChecklistItemsVariables(): void {
		this.checklistItemService
			.getChecklistItemVariables({ jobApplicationId: this.applicationId })
			.subscribe((variables: { name: string; value: string }[]) => {
				this.checklistVariables = variables;
			});
	}

	getReferenceCheckList(): void {
		this.checklistItemService
			.getReferenceCheckList({
				jobApplicationId: this.applicationId,
			})
			.subscribe((data: ReferenceCheckEasyApprovalDetails[]) => {
				this.referenceCheckList = data;
			});
	}

	getWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.numberOfDecimalDigits = this.websiteSettings.number_of_decimals_digits_for_benefits;
		this.defaultCurrency = this.websiteSettings.default_currency_obj;
		if (this.websiteSettings?.show_routing_docs && this.withRoutingDoc) {
			this.getRoutingDocs();
		}
	}

	// reset offer letter and benefits table and show replace button
	// on change of offer letter or routing doc or offer info after replacement
	resetOfferOnChangeAfterReplacement(): void {
		if (this.isOfferEditModeActive) {
			this.isGenerateChanged.emit({ isOfferEditModeActive: false, isGenerateNewOfferDisabled: true });
			this.formGroup.get('salaryToBeOffer')?.setValue('');
			this.isThereBenefits = false;
			this.isMatchedBenefitsClicked = false;
			this.offerLetterChanged({ id: this.currentOfferLetter._id });
			if (this.currentRoutingDoc) {
				this.routingDocChanged({ id: this.currentRoutingDoc._id });
			}
		}
	}

	offerLetterChanged($event: any): void {
		const offer = this.offerLettersList.find((offerLetter: OfferLetter) => {
			return offerLetter._id === $event.id;
		});
		this.currentOfferLetter = offer;
		this.offerEditorContent =
			offer?.content?.split('${Logo}').join(`<img src="${this.logoFullPath}" alt="company logo"/>`) || '';
		this.resetOfferOnChangeAfterReplacement();
	}

	routingDocChanged($event: any): void {
		const routingDoc = this.routingDocsList?.find((routingDocItem: RoutingDoc) => {
			return routingDocItem._id === $event.id;
		});
		this.currentRoutingDoc = routingDoc;
		this.routingDocEditorContent =
			routingDoc?.content?.split('${Logo}').join(`<img src="${this.logoFullPath}" alt="company logo"/>`) || '';
		this.resetOfferOnChangeAfterReplacement();
	}

	salaryScaleLevelChanged(): void {
		this.resetOfferOnChangeAfterReplacement();
		this.resetSalaryScale();
		this.ref.detectChanges();
		const selectedUnits = this.salaryRangeService.getSelectedUnitsFromFormValue({
			salaryScaleUnitsformGroupValue: this.formGroup.value.salaryScaleLevels,
			salaryScaleLevels: this.salaryScaleLevels,
		});
		this.salaryScaleSelectedUnits = [...selectedUnits];
		if (this.salaryScaleSelectedUnits.length) {
			this.generateSalaryScale();
		}
		if (this.formGroup.value.salaryToBeOffer) {
			this.isMatchedBenefitsClicked = false;
		}

		this.salaryScaleUnits = [...selectedUnits];
		this.getOfferLetters();
	}

	generatedCurrencyChanged($event: any): void {
		if ($event.event.control.value) {
			this.preferredCurrency = $event.input.key;
			this.currencySwitchToggle?.[$event.input.key].change();
		} else {
			this.preferredCurrency = JOB_CURRENCY.SYSTEM_CURRENCY;
		}
		if (this.formGroup.value.salaryToBeOffer) {
			this.isMatchedBenefitsClicked = false;
		}
	}

	generateSalaryScale(): void {
		const salaryToBeOfferForm = this.formGroup.get('salaryToBeOffer');

		this.applicationDetailService.generateSalaryScale({ units: this.salaryScaleSelectedUnits }).subscribe(
			(data: SalaryRange) => {
				if (isNotNullable(data.range_from) && isNotNullable(data.range_to)) {
					this.salaryScale = {
						label: `${data.range_from} - ${data.range_to}`,
						from: data.range_from,
						to: data.range_to,
						mid: (data.range_from + data.range_to) / 2,
						showSalaryOutOfRangeWarning: false,
						salaryPosition: data.salary_position || {},
					};
					this.salaryToBeOfferUpdated({ control: salaryToBeOfferForm });
				} else {
					this.resetSalaryScale();
					this.isGenerateChanged.emit({ isGenerateNewOfferDisabled: !salaryToBeOfferForm?.valid });
				}
			},
			() => {
				this.resetSalaryScale();
				this.isGenerateChanged.emit({ isGenerateNewOfferDisabled: !salaryToBeOfferForm?.valid });
			},
		);
	}

	offerEditorInputChanged(offerEditorContent: string): void {
		this.offerEditorContent = offerEditorContent;
		if (this.websiteSettings.enable_salary_percentage_calculation) {
			this.calculateSalaryValues({
				offer: offerEditorContent,
				editor: this.offerTinyMceEditor,
			});
			this.calculateDynamicPercentageValues({
				offer: offerEditorContent,
				editor: this.offerTinyMceEditor,
			});
		}
	}

	routingDocEditorInputChanged(routingDocEditorContent: string): void {
		this.routingDocEditorContent = routingDocEditorContent;
		if (this.websiteSettings.enable_salary_percentage_calculation) {
			this.calculateSalaryValues({
				offer: routingDocEditorContent,
				editor: this.routingDocTinyMceEditor,
			});
			this.calculateDynamicPercentageValues({
				offer: routingDocEditorContent,
				editor: this.routingDocTinyMceEditor,
			});
		}
	}

	getMatchedBenefits(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		this.calculateBenefits({ control: this.formGroup.get('salaryToBeOffer') });
		this.calculateSalaryPosition();
	}

	replaceOfferVariablesAndPreview(): void {
		this.isGenerateChanged.emit({ isOfferEditModeActive: true });
		this.offerEditorContent = this.replaceOfferVariables({ offer: this.offerEditorContent });
		this.routingDocEditorContent = this.replaceOfferVariables({ offer: this.routingDocEditorContent });
	}

	onSubmit(): void {
		this.submitted = true;
		this.formGroup.markAllAsTouched();
		if (this.formGroup.controls.salaryToBeOffer.value) {
			if (this.offerEditorContent) {
				this.offerEditorContent = this.replaceOfferVariables({ offer: this.offerEditorContent });
			}
			if (this.routingDocEditorContent) {
				this.routingDocEditorContent = this.replaceOfferVariables({ offer: this.routingDocEditorContent });
			}
			this.isGenerateChanged.emit({ isGenerateNewOfferDisabled: true, isGeneratingNewOfferLabel: true });
			this.formSubmitted.emit({
				offer_letter: this.formGroup.value.offerLetters,
				routing_doc: this.formGroup.value.routingDocs,
				salary_scale_units: this.salaryScaleUnits,
				offer_letter_content: this.offerEditorContent,
				routing_doc_content: this.routingDocEditorContent,
				salary_to_be_offered: this.formGroup.controls.salaryToBeOffer?.value,
				show_yearly_benefits: this.formGroup.get('showYearlyBenefits')?.value,
				benefits_details: this.formatBenefitsPayload(),
			});
		}
	}

	replaceOfferVariables({ offer }: { offer: string }): string {
		const pluralTranslate = new PluralTranslatePipe(this.currentUserService);
		const arabicLanguageKey = LANGUAGE.AR.toUpperCase();
		const arabicComma = this.translateService.instant('others.comma_arabic');
		const requisitionType = this.jobPost.basic_details.requisition_type;
		const jobseekerDateOfBirth = this.application.jobseeker.date_of_birth;

		const latestWorkExperience = this.usersService.getLatestWorkExperience(
			this.application?.jobseeker?.work_experiences || [],
		);
		const highestEducation = this.getHighestEducationInformation(
			this.application?.jobseeker?.education_information || [],
		);
		const interviewDetails = this.application?.interviews;
		const customFields = this.application?.jobseeker?.custom_fields ?? {};
		const { first_name, middle_name, grandfather_name, last_name } = this.application?.jobseeker || {};
		const fullNameArFields = customFields.full_name_in_ar?.[0] ?? customFields;
		const {
			_saudi_id_text_input_float: saudiId = '',
			additional_details_: additionalDetails = [],
			_religion_text_input: relegion = '',
		} = customFields;
		const {
			_first_name_ar_text_input: firstNameAr = '',
			_last_name_ar_text_input: lastNameAr = '',
			_father_name_ar_text_input: fatherNameAr = '',
			_grand_father_name_ar_text_input: grandFatherNameAr = '',
		} = fullNameArFields;
		const selectedSalaryScaleUnits = this.selectedSalaryScaleUnits();

		const variablesToReplace = [
			{
				name: '${Job_Title}',
				value: this.jobPost?.translations?.[this.LANGUAGE]?.title || this.jobPost.basic_details.title,
			},
			{
				name: '${Job_Unit}',
				value: this.getOrgStructureUnit(),
			},
			{
				name: '${Hiring_Manager}',
				value: this.getHiringManagers(),
			},
			{
				name: '${Candidate_Total_Experience}',
				value: this.application?.jobseeker?.years_of_experience
					? this.translateService.instant(
							pluralTranslate.transform('nouns.year', this.application?.jobseeker?.years_of_experience),
							{ count: this.application?.jobseeker?.years_of_experience || 0 },
					  )
					: '',
			},
			{
				name: '${Candidate_Highest_Education}',
				value: this.application?.jobseeker?.highest_education?.translations?.[this.LANGUAGE]?.job_seeker,
			},
			{
				name: '${Company_Name}',
				value:
					this.getFieldTranslation.transform(this.jobPost?.basic_details?.org_structure) || '${Company_Name}',
			},
			{ name: '${Applicant_Name}', value: this.application?.jobseeker?.full_name },
			{ name: '${First_Name}', value: first_name },
			{
				name: '${Religion}',
				value: this.usersService.getUserReligion({ jobseeker: this.application?.jobseeker }),
			},
			{ name: '${Father_Name}', value: middle_name },
			{ name: '${Grandfather_Name}', value: grandfather_name },
			{ name: '${Last_Name}', value: last_name },
			{
				name: '${Full_Name}',
				value: [first_name, middle_name, grandfather_name, last_name].filter(Boolean).join(' '),
			},
			{ name: '${Religion}', value: relegion },
			{
				name: '${Latest_Job_Title}',
				value: latestWorkExperience?.job || '',
			},

			{
				name: '${Candidate_Current_Company}',
				value: latestWorkExperience?.company || '',
			},
			{
				name: '${Candidate_University}',
				value: this.getFieldTranslation.transform(highestEducation?.university_or_school, 'job_seeker') || '',
			},
			{
				name: '${Contract_Type}',
				value:
					this.getFieldTranslation.transform(this.jobPost?.extra_details?.contract_type, 'job_seeker') || '',
			},
			{
				name: '${Job_Code}',
				value: this.jobPost?.job_code || '',
			},
			{
				name: '${Years_Of_Experience_From}',
				value: this.jobPost?.extra_details?.years_of_experience_from || '',
			},
			{
				name: '${Years_Of_Experience_To}',
				value: this.jobPost?.extra_details?.years_of_experience_to || '',
			},
			{
				name: '${Project_Location}',
				value:
					this.jobPost.extra_details?.job_city && this.jobPost.extra_details?.job_country
						? `${this.jobPost.extra_details?.job_city
								?.map(
									(jobCity: City) =>
										jobCity.translations?.[this.LANGUAGE]?.job_post || jobCity.job_post,
								)
								?.join(', ')} - ${
								this.jobPost.extra_details?.job_country?.translations?.[this.LANGUAGE]?.job_post ||
								this.jobPost.extra_details?.job_country?.job_post
						  }`
						: '',
			},
			{
				name: '${Date}',
				value: this.formattedDate.transform(yearMonthDay(new Date()), 'EE, MMM d, y', undefined, this.LANGUAGE),
			},
			{
				name: '${Short_Date}',
				value: this.getShortDate({ date: yearMonthDay(new Date()) }),
			},
			{
				name: '${Full_Long_Date}',
				value: this.formattedDate.transform(
					yearMonthDay(new Date()),
					'EEEE, MMMM d, y',
					undefined,
					this.LANGUAGE,
				),
			},
			{
				name: '${Date_Hijri}',
				value: new Date().toLocaleString('ar-SA-u-ca-islamic-umalqura', {
					month: 'long',
					day: 'numeric',
					year: 'numeric',
				}),
			},
			{
				name: '${Long_Date}',
				value: this.formattedDate.transform(yearMonthDay(new Date()), 'MMMM-d-y', undefined, this.LANGUAGE),
			},
			{ name: '${Logo}', value: `<img src="${this.logoFullPath}"/>` },
			{
				name: '${Monthly_Salary}',
				value: this.formatBenefitNumber(this.totalBenefitsValue, false),
			},
			{
				name: '${Last_Monthly_Salary}',
				value: this.formatBenefitNumber(this.application?.jobseeker?.last_month_salary, false),
			},
			{
				name: '${Yearly_Salary}',
				value: this.formatBenefitNumber(this.totalBenefitsValue * 12, false),
			},
			{
				name: '${Monthly_Salary_Arabic_Word}',
				value: this.formatBenefitNumber(this.totalBenefitsValue, true, LANGUAGE.AR),
			},
			{
				name: '${Yearly_Salary_Arabic_Word}',
				value: this.formatBenefitNumber(this.totalBenefitsValue * 12, true, LANGUAGE.AR),
			},
			{
				name: '${Monthly_Salary_English_Word}',
				value: this.formatBenefitNumber(this.totalBenefitsValue, true, LANGUAGE.EN),
			},
			{
				name: '${Yearly_Salary_English_Word}',
				value: this.formatBenefitNumber(this.totalBenefitsValue * 12, true, LANGUAGE.EN),
			},
			{
				name: '${Candidate_Nationality}',
				value:
					this.application?.jobseeker?.nationality?.nationality_translations?.[this.LANGUAGE]?.job_seeker ||
					'',
			},
			{
				name: '${Candidate_Nationality_Arabic}',
				value:
					this.application?.jobseeker?.nationality?.nationality_translations?.[arabicLanguageKey]
						?.job_seeker ||
					this.application?.jobseeker?.nationality?.job_seeker ||
					'',
			},
			{ name: '${Candidate_ID_Number}', value: this.application?.jobseeker?.national_id || '' },
			{
				name: '${Candidate_Address}',
				value: [
					this.application?.jobseeker?.current_city_of_residence?.translations?.[this.LANGUAGE]?.job_seeker ||
						this.application?.jobseeker?.current_city_of_residence?.job_seeker ||
						'',
					this.application?.jobseeker?.current_country_of_residence?.translations?.[this.LANGUAGE]
						?.job_seeker ||
						this.application?.jobseeker?.current_country_of_residence?.job_seeker ||
						'',
				]
					.filter(Boolean)
					.join(this.translateService.instant('others.comma_v4')),
			},
			{
				name: '${Candidate_Address_AR}',
				value: [
					this.application?.jobseeker?.current_city_of_residence?.translations?.[arabicLanguageKey]
						?.job_seeker ||
						this.application?.jobseeker?.current_city_of_residence?.job_seeker ||
						'',
					this.application?.jobseeker?.current_country_of_residence?.translations?.[arabicLanguageKey]
						?.job_seeker ||
						this.application?.jobseeker?.current_country_of_residence?.job_seeker ||
						'',
				]
					.filter(Boolean)
					.join(arabicComma),
			},
			{
				name: '${Candidate_Phone_Number}',
				value: this.application?.jobseeker?.mobile_number ? this.application?.jobseeker?.mobile_number : '',
			},
			{
				name: '${Joining_Date}',
				value: this.application.job_post?.extra_details?.immediately
					? this.translateService.instant('settings.extra_fields.immediately')
					: this.formattedDate.transform(
							yearMonthDay(new Date(this.application.job_post?.extra_details?.joining_date)),
							'EE, MMM d, y',
							undefined,
							this.LANGUAGE,
					  ),
			},
			{
				name: '${Long_Joining_Date}',
				value: this.application.job_post?.extra_details?.immediately
					? this.translateService.instant('settings.extra_fields.immediately')
					: this.formattedDate.transform(
							yearMonthDay(new Date(this.application.job_post?.extra_details?.joining_date)),
							'MMMM-d-y',
							undefined,
							this.LANGUAGE,
					  ),
			},
			{
				name: '${Short_Joining_Date}',
				value: this.application.job_post?.extra_details?.immediately
					? this.translateService.instant('settings.extra_fields.immediately')
					: this.getShortDate({ date: this.application.job_post?.extra_details?.joining_date }),
			},
			{
				name: '${The_City_Of_Work}',
				value: this.application.job_post?.extra_details?.job_city
					?.map((jobCity: City) => jobCity.translations?.[this.LANGUAGE]?.job_post || jobCity.job_post)
					?.join(', '),
			},
			{ name: '${Candidate_Email}', value: this.application?.jobseeker?.email },
			{
				name: '${Benefits}',
				value: this.formatBenefitsTable(['arabic-words', 'english-words', 'multiple-currencies']),
			},
			{
				name: '${Benefits_Ltr}',
				value: this.formatBenefitsTable(['rtl', 'arabic-words', 'english-words', 'multiple-currencies']),
			},
			{
				name: '${Benefits_Rtl}',
				value: this.formatBenefitsTable(['ltr', 'arabic-words', 'english-words', 'multiple-currencies']),
			},
			{
				name: '${Benefits_English_Word}',
				value: this.formatBenefitsTable(['arabic-words', 'default', 'multiple-currencies']),
			},
			{
				name: '${Benefits_Arabic_Word}',
				value: this.formatBenefitsTable(['english-words', 'default', 'multiple-currencies']),
			},
			{
				name: '${Benefits_Ltr_Word}',
				value: this.formatBenefitsTable(['rtl', 'arabic-words', 'default', 'multiple-currencies']),
			},
			{
				name: '${Benefits_Rtl_Word}',
				value: this.formatBenefitsTable(['ltr', 'english-words', 'default', 'multiple-currencies']),
			},
			{
				name: '${Benefits_Multiple_Currencies}',
				value: this.formatBenefitsTable(['arabic-words', 'english-words']),
			},
			{
				name: '${Benefits_Multiple_Currencies_Ltr}',
				value: this.formatBenefitsTable(['rtl', 'arabic-words', 'english-words']),
			},
			{
				name: '${Benefits_Multiple_Currencies_Rtl}',
				value: this.formatBenefitsTable(['ltr', 'arabic-words', 'english-words']),
			},
			{
				name: '${Candidate_Gender}',
				value:
					this.application.jobseeker?.gender?.translations?.[this.LANGUAGE]?.job_seeker ||
					this.application.jobseeker?.gender?.job_seeker ||
					'',
			},
			{
				name: '${Candidate_Gender_Arabic}',
				value:
					this.application.jobseeker?.gender?.translations?.[arabicLanguageKey]?.job_seeker ||
					this.application.jobseeker?.gender?.job_seeker ||
					'',
			},
			{
				name: '${Candidate_Country_Of_Residence}',
				value:
					this.application?.jobseeker?.current_country_of_residence?.translations?.[this.LANGUAGE]
						?.job_seeker ||
					this.application?.jobseeker?.current_country_of_residence?.job_seeker ||
					'',
			},
			{
				name: '${Candidate_City_Of_Residence}',
				value:
					this.application?.jobseeker?.current_city_of_residence?.translations?.[this.LANGUAGE]?.job_seeker ||
					this.application?.jobseeker?.current_city_of_residence?.job_seeker ||
					'',
			},
			{
				name: '${Candidate_Date_Of_Birth}',
				value: this.application?.jobseeker?.date_of_birth
					? yearMonthDay(generateDateObject(this.application?.jobseeker?.date_of_birth))
					: '',
			},
			{
				name: '${Short_Candidate_Date_Of_Birth}',
				value: this.getShortDate({ date: this.application?.jobseeker?.date_of_birth }),
			},
			{
				name: '${Long_Candidate_Date_Of_Birth}',
				value: this.application?.jobseeker?.date_of_birth
					? this.formattedDate.transform(
							yearMonthDay(new Date(this.application?.jobseeker?.date_of_birth)),
							'MMMM-d-y',
							undefined,
							this.LANGUAGE,
					  )
					: '',
			},
			{
				name: '${Candidate_Marital_Status}',
				value:
					this.application?.jobseeker?.marital_status?.translations?.[this.LANGUAGE]?.job_seeker ||
					this.application?.jobseeker?.marital_status?.job_seeker ||
					'',
			},
			{
				name: '${Org_Structure_Units}',
				value: this.documentHelperVariablesService.generateOrgStructureUnitsTable({
					orgStructureUnits: this.application.job_post.basic_details.org_structure_units,
				}),
			},
			{
				name: '${Org_Structure_Units_Ltr}',
				value: this.documentHelperVariablesService.generateOrgStructureUnitsTable({
					orgStructureUnits: this.application.job_post.basic_details.org_structure_units,
					className: 'ltr',
				}),
			},
			{
				name: '${Org_Structure_Units_Rtl}',
				value: this.documentHelperVariablesService.generateOrgStructureUnitsTable({
					orgStructureUnits: this.application.job_post.basic_details.org_structure_units,
					className: 'rtl',
				}),
			},
			{
				name: '${Salary_Scale_Units}',
				value: this.documentHelperVariablesService.generateSalaryScaleUnitsTable({
					selectedSalaryScaleUnits,
				}),
			},
			{
				name: '${Salary_position}',
				value: this.generateSalaryPosition({
					...this.salaryScale?.salaryPosition,
				}),
			},
			{
				name: '${Salary_Scale_Units_Ltr}',
				value: this.documentHelperVariablesService.generateSalaryScaleUnitsTable({
					selectedSalaryScaleUnits,
					className: 'ltr',
				}),
			},
			{
				name: '${Salary_Scale_Units_Rtl}',
				value: this.documentHelperVariablesService.generateSalaryScaleUnitsTable({
					selectedSalaryScaleUnits,
					className: 'rtl',
				}),
			},
			{
				name: '${Candidate_Highest_Education_Degree}',
				value: this.application?.jobseeker?.education_information?.length
					? highestEducation?.educational_qualification?.translations?.[this.LANGUAGE]?.job_seeker || ''
					: '',
			},
			{
				name: '${Candidate_Major}',
				value: this.application?.jobseeker?.education_information?.length
					? highestEducation?.field_of_study?.translations?.[this.LANGUAGE]?.job_seeker || ''
					: '',
			},
			{
				name: '${Job_Title_Ar}',
				value: this.jobPost?.translations?.[LANGUAGE.AR.toUpperCase()]?.title || '',
			},
			{
				name: '${Job_Title_En}',
				value: this.jobPost?.translations?.[LANGUAGE.EN.toUpperCase()]?.title || '',
			},
			{
				name: '${Job_Unit_Ar}',
				value: this.getOrgStructureUnit(LANGUAGE.AR) || '',
			},
			{
				name: '${Base_Salary}',
				value: this.formatBenefitNumber(this.formGroup?.get('salaryToBeOffer')?.value, false),
			},
			{
				name: '${Applicant_Name_Ar}',
				value: this.getFullNameInArabic(),
			},
			{
				name: '${Saudi_ID}',
				value: saudiId || additionalDetails?.[0]?.national_id_or_passport_text_input || '',
			},
			{
				name: '${interviewers_list}',
				value:
					this.talentAcquisitionService
						.getInterviewersNames({ interviewers: this.application.interview?.interviewers || [] })
						.join(this.translateService.instant('others.comma_v4')) || '',
			},
			{
				name: '${First_Name_Ar}',
				value: firstNameAr || '',
			},
			{
				name: '${Last_Name_Ar}',
				value: lastNameAr || '',
			},
			{
				name: '${Father_Name_AR}',
				value: fatherNameAr || '',
			},
			{
				name: '${Grand_Father_Name_AR}',
				value: grandFatherNameAr || '',
			},
			{
				name: '${Assigned_To}',
				value: this.jobPost.basic_details.recruiters
					.map(recruiter => this.fullNamePipe.transform(recruiter))
					.join(this.commaTranslation),
			},
			{
				name: '${Recruitment_Type}',
				value: requisitionType ? this.translateService.instant(`man_power_plan.${requisitionType}`) : '',
			},
			{
				name: '${Candidate_Age}',
				value: jobseekerDateOfBirth
					? new Date().getFullYear() - new Date(jobseekerDateOfBirth).getFullYear()
					: '',
			},
			{
				name: '${Last_Salary_Scale_Unit}',
				value: this.getLastSelectedSalaryScaleUnit(),
			},
			{
				name: '${Interviews_Result}',
				value: this.offerDetailsFormService.generateInterviewResultTable({ interviewDetails }),
			},
			{
				name: '${Role_Description}',
				value: this.offerDetailsFormService.generateRoleDescription({
					roleDescription: this.jobPost?.extra_details?.job_description,
				}),
			},
			{
				name: '${Current_Monthly_Salary}',
				value: this.application?.jobseeker?.last_month_salary,
			},
			...this.documentHelperVariablesService.generateReferenceCheckVariables({
				referenceCheckList: this.referenceCheckList,
			}),
			...this.checklistVariables,
		];

		const { quartilePosition, quartileReference } = this.offerDetailsFormService.calculateSalaryScaleQuartiles({
			minSalary: this.salaryScale.from,
			maxSalary: this.salaryScale.to,
			basicSalary: this.formGroup?.get('salaryToBeOffer')?.value,
		});

		variablesToReplace.push(
			{
				name: '${Salary_Scale_Min_Salary}',
				value: this.salaryScale.from,
			},
			{
				name: '${Salary_Scale_Max_Salary}',
				value: this.salaryScale.to,
			},
			{
				name: '${Salary_Scale_Mid_Salary}',
				value: this.salaryScale.mid,
			},
			{
				name: '${Salary_Scale_Quartile_Position}',
				value: quartilePosition,
			},
			{
				name: '${Salary_Scale_Quartile_Reference}',
				value: quartileReference,
			},
		);

		const orgStructureUnits = this.application.job_post.basic_details.org_structure_units;
		const helperVariablesToReplace = this.documentHelperVariablesService.generateHelperVariables({
			orgStructureUnits,
			salaryScaleUnits: selectedSalaryScaleUnits,
		});
		offer = this.documentHelperVariablesService.replaceHelperVariables({
			helperVariablesToReplace,
			content: offer,
		});
		if (offer) {
			// replace offer variables
			offer = `<style> @font-face { font-family: "Saudi-Riyal"; src: url("/assets/fonts/saudi-riyal/Saudi_Riyal.ttf"); } </style>${offer}`;
			variablesToReplace.forEach((item: { name: string | RegExp; value: any; replace?: boolean }) => {
				offer = replaceAllTemplateVariablesOccurrences(offer, item.name, item.value);
			});
			offer = this.documentHelperVariablesService.replaceUnmatchedVariables({
				content: offer,
			});
			if (this.websiteSettings.enable_salary_percentage_calculation) {
				offer = this.calculateSalaryValues({ offer });
				offer = this.calculateDynamicPercentageValues({ offer });
			}
			return offer;
		}
		return '';
	}

	selectedSalaryScaleUnits(): Option[] | [] {
		const selectedSalaryScaleUnits: Option[] = [];
		this.salaryScaleSelectedUnits.forEach((selectedUnit: string) => {
			this.salaryScaleLevelsSchemas.forEach(input => {
				input?.options?.forEach(unitOption => {
					if (selectedUnit === unitOption._id) {
						selectedSalaryScaleUnits.push(unitOption);
					}
				});
			});
		});
		return selectedSalaryScaleUnits;
	}

	getShortDate({ date }: { date: string | Date }): string {
		return date
			? this.formattedDate.transform(
					yearMonthDay(new Date(date)),
					'yyyy/MM/dd',
					undefined,
					LANGUAGE_UPPER_CASE.EN,
			  ) || ''
			: '';
	}

	getHighestEducationInformation(educationInformations: Education[]): Education {
		let highestEducationalInformation = educationInformations[0];
		educationInformations.forEach(educationalInformation => {
			const educationOrder = educationalInformation?.educational_qualification?.order || 0;
			const highestEducationOrder = highestEducationalInformation?.educational_qualification?.order || 0;
			if (
				educationOrder > highestEducationOrder ||
				(educationOrder === highestEducationOrder &&
					new Date(educationalInformation.start_date || MIN_DATE) >=
						new Date(highestEducationalInformation.start_date || MIN_DATE))
			) {
				highestEducationalInformation = educationalInformation;
			}
		});
		return highestEducationalInformation;
	}

	getOrgStructureUnit(language?: string): string {
		const orgStructureUnit = this.jobPost?.basic_details?.org_structure_units[
			this.jobPost?.basic_details?.org_structure_units?.length - 1
		];

		if (language === LANGUAGE.AR) {
			return orgStructureUnit.translations?.[language.toUpperCase()].name || '';
		}
		return orgStructureUnit.translations?.EN?.name || orgStructureUnit?.name || '';
	}

	getLastSelectedSalaryScaleUnit(): string {
		const lastSelectedIndex = this.salaryScaleUnits.length - 1;
		const lastSelectedSalaryScaleUnit = this.salaryScaleUnits?.[lastSelectedIndex];
		const selectedSalaryScaleUnitObject = this.salaryScaleLevelsSchemas?.[lastSelectedIndex]?.options?.find(
			({ _id }) => _id === lastSelectedSalaryScaleUnit,
		);
		return selectedSalaryScaleUnitObject?.option || '';
	}

	offerLettersSearched(event: any): void {
		this.getOfferLetters(event.data.term);
	}

	routingDocsSearched(event: any): void {
		this.getRoutingDocs(event.data.term);
	}

	isOutOfRange(salary: string, from: number, to: number): boolean {
		const salaryInteger = parseInt(salary, 10);
		return !(from <= salaryInteger && to >= salaryInteger);
	}

	resetSalaryScale(): void {
		this.salaryScale = {
			label: '-',
			from: 0,
			to: 0,
			mid: 0,
			showSalaryOutOfRangeWarning: false,
		};
	}

	formatBenefitsPayload(): BenefitsDetails {
		return {
			base_salary: this.formGroup?.get('salaryToBeOffer')?.value,
			total_salary: this.calculatedBenefits?.sum,
			benefits: this.calculatedBenefits?.benefits,
			currency: this.generatedCurrency,
		};
	}

	getFullNameInArabic(): string {
		const fullNameFields = this.application?.jobseeker?.custom_fields?.full_name_in_ar?.[0];

		if (!fullNameFields) {
			return '';
		}

		const firstName = fullNameFields._first_name_ar_text_input;
		const fatherName = fullNameFields._father_name_ar_text_input;
		const grandFatherName = fullNameFields._grand_father_name_ar_text_input;
		const lastName = fullNameFields._last_name_ar_text_input;

		return [firstName, fatherName, grandFatherName, lastName].filter(Boolean).join(' ');
	}

	generateSalaryPosition({
		min,
		average,
		max,
		className = '',
	}: {
		min?: number;
		average?: number;
		max?: number;
		className?: string;
	}): string {
		let salaryPositionTable = `<div>${this.tableStyle}<table class="main-table"><thead><tr>`;
		if (className === 'rtl') {
			salaryPositionTable += `
				<th ${this.cellBorder}>الحد الأدنى</th>
				<th ${this.cellBorder}>الحد المتوسط</th>
				<th ${this.cellBorder}>الحد الأقصى</th>
			`;
		} else {
			salaryPositionTable += `
			<th ${this.cellBorder} >Minimum</th>
			<th ${this.cellBorder} >Average</th>
			<th ${this.cellBorder} >Maximum</th>
		`;
		}
		salaryPositionTable += `</tr></thead><tbody><tr>`;
		salaryPositionTable += `
			<td ${this.cellBorder}>${this.formatBenefitNumber(min, false)}</td>
			<td ${this.cellBorder}>${this.formatBenefitNumber(average, false)}</td>
			<td ${this.cellBorder}>${this.formatBenefitNumber(max, false)}</td>
		`;
		salaryPositionTable += '</tr></tbody></table></div>';
		return salaryPositionTable;
	}

	calculateSalaryPosition(): void {
		const params = {
			units: this.salaryScaleSelectedUnits,
			use_preferred_currency: this.preferredCurrency,
		};

		this.applicationDetailService
			.calculateSalaryPosition({
				applicationId: this.applicationId,
				params,
			})
			.subscribe((salary_position: SalaryPosition) => {
				this.salaryScale.salaryPosition = salary_position;
			});
	}
}
