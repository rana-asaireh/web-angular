import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbDate, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import {
	ActionCategory,
	CheckListItem,
	CriteriaField,
	CustomEmail,
	Stage,
	StageAction,
} from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { combineLatest, Observable } from 'rxjs';
import { StagesBuilderService } from '../stages-builder.service';
import { StageActionCategoryFormComponent } from './stage-action-category-form/stage-action-category-form.component';
import { StageChecklistItemFormComponent } from './stage-checklist-item-form/stage-checklist-item-form.component';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DynamicInput, SearchEvent, SelectedDate } from '@shared/models/dynamic-input.model';
import { DYNAMIC_DOCUMENT, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { OfferLetterService } from '../../offer-settings/offer-letter/service/offer-letter.service';
import { OfferLetter } from '@shared/models/hiring-offer.model';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { NotificationsStageModalComponent } from '../notifications-stage-modal/notifications-stage-modal.component';
import { SalaryScaleService } from '../../offer-settings/salary-scale/service/salary-scale.service';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { DndDropEvent } from 'ngx-drag-drop';
import { DropdownListItem } from '@shared/models/dropdown-list-item.model';
import { JoiningDateFieldService } from '@shared/services/joining-date-field.service';
import { WeightedFormService } from '@modules/admin/stages-builder/stage-form/weighted-form/weighted-form.service';
import { objectDeepCopy } from '@shared/utilities/object';
import { generateDateObject } from '@shared/utilities/dates';
import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-stage-form',
	templateUrl: './stage-form.component.html',
	styleUrls: ['./stage-form.component.scss'],
})
export class StageFormComponent implements OnInit {
	id = '';
	today = new Date();
	form: FormGroup | null = null;
	criteriaFields: CriteriaField[][] = [];
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: '',
		placeholder: 'others.enter_v2',
		config: {
			hideTopLabel: true,
		},
		validation: {
			required: true,
		},
	});
	ccStakeholdersOnReject: DynamicInput = {
		key: 'cc_stakeholders_on_reject',
		label: 'settings.stages_builder.cc_stakeholders_on_reject_v1',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.notify_hiring_manager_hint',
		},
	};
	arabicName: InputBase<string> = new TextBox({
		key: 'translationName',
		label: 'settings.stages_builder.ar_stage_name',
		placeholder: 'others.enter_v2',
		config: {
			hideTopLabel: true,
		},
		validation: {
			required: true,
		},
	});
	canBeSkipped: InputBase<boolean> = new Checkbox({
		key: 'skippable',
		label: 'settings.stages_builder.can_be_skipped_v1',
		placeholder: '',
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.bypass_stage_hint',
		},
	});
	informCandidateToResign: InputBase<boolean> = new Checkbox({
		key: 'inform_candidate_to_resign',
		label: 'settings.stages_builder.inform_candidate_to_resign_v3',
		placeholder: 'settings.stages_builder.inform_candidate_to_resign_v3',
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.notify_candidate_resign_hint',
		},
	});
	initialSigniture: InputBase<boolean> = new Checkbox({
		key: 'initial_signature',
		label: 'settings.stages_builder.initial_signature_v3',
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.provide_initials_hint',
		},
	});
	associatedAction: InputBase<string> = new Dropdown({
		key: 'action',
		label: 'associated_action',
		options: [],
		config: { translationsPrefix: 'settings.stages_builder', hideTopLabel: true },
	});
	withRoutingDoc: InputBase<boolean> = new Checkbox({
		key: 'with_routing_doc',
		label: 'settings.stages_builder.with_routing_doc_v2',
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.activate_routing_document_hint',
		},
	});
	joiningDateRequired: InputBase<boolean> = new Checkbox({
		key: 'joining_date_required',
		label: 'settings.stages_builder.joining_date_required_v2',
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.candidate_select_joining_date_hint',
		},
	});
	candidateSignatureRequired: InputBase<boolean> = new Checkbox({
		key: 'candidate_signature_required',
		label: 'settings.stages_builder.candidate_signature_required',
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.candidate_signature_required_hint',
		},
	});
	finalApproverSignatureRequired: InputBase<boolean> = new Checkbox({
		key: 'final_approver_signature_required',
		label: 'settings.stages_builder.final_approver_signature_required_v3',
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.final_approver_signature_hint',
		},
	});
	onSiteCandidateSignature: InputBase<boolean> = new Checkbox({
		key: 'on_site_candidate_signature',
		label: 'settings.stages_builder.on_site_candidate_signature_v3',
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.candidate_visit_office_hint',
		},
	});
	offerLetters: DynamicInput = {
		key: 'offer_letters',
		label: 'settings.stages_builder.offer_letters',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			multiple: true,
		},
	};
	salaryScaleApprovers: DynamicInput = {
		key: 'salary_scale_approvers',
		label: 'settings.stages_builder.salary_scale_approvers_v2',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.use_salary_approvers_hint_v1',
		},
	};
	skipCandidateAction: DynamicInput = {
		key: 'skip_candidate_action',
		label: 'settings.stages_builder.skip_candidate_action_v2',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.no_action_required_hint',
		},
	};
	allApproversSignaturesRequired: DynamicInput = {
		key: 'all_approvers_signature_required',
		label: 'settings.stages_builder.all_approvers_signature_required_v3',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.all_approvers_signatures_hint',
		},
	};

	useAsVariable: DynamicInput = {
		key: 'use_as_variable',
		label: 'settings.stages_builder.enable_assessment_result_variable',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.use_as_variable_hint',
		},
	};

	numberOfLastApproversSignaturesRequired: DynamicInput = {
		key: 'number_of_last_approvers_signature_required',
		label: 'settings.stages_builder.number_of_last_approvers_signature_required',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		validations: {
			isFloat: true,
			isInteger: true,
			min: 1,
		},
		config: {
			mainHint: 'settings.stages_builder.number_of_last_approvers_signatures_hint',
			removeControllerOnDestroy: true,
		},
	};
	salaryToBeOffered: DynamicInput = {
		key: 'salary_to_be_offered',
		label: 'settings.stages_builder.salary_to_be_offered_v2',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			mainHint: 'settings.stages_builder.carry_forward_salary_hint',
		},
	};

	isManageNotificationsButtonEnabled = false;

	joiningDates?: DynamicInput;
	offerLettersInputKeyRef = Math.random();
	selectedAction: StageAction | null = null;
	ACTIONS = STAGE_ACTIONS;
	categories: any[] = [];
	associatedActionsList: StageAction[] = [];
	// TODO: remove test code
	canEditCategory = true;
	canDeleteCategory = true;
	canEditCheckListItem = true;
	canDeleteCheckListItem = true;
	canAddNewCheckListItem = true;
	creatingNewStage = false;
	isReorderingCategory = false;
	stageDetails: Stage | null = null;
	DYNAMIC_DOCUMENT = DYNAMIC_DOCUMENT;
	websiteSettings!: WebsiteSettings;
	templateId?: string;
	lang = this.currentUserService.getCurrentLanguage().toUpperCase();
	customEmails: { email: string[]; action: string }[] = [];
	salaryScaleLevels: SalaryScaleLevel[] = [];
	isMultiPeriodJoiningDateCalendar = false;
	isStageTemplateEnabled = false;
	backUrl = '';

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private inputsGeneratorService: InputsGeneratorService,
		private stagesBuilderService: StagesBuilderService,
		private modalService: NgbModal,
		private toastService: ToastService,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private ref: ChangeDetectorRef,
		private offerLetterService: OfferLetterService,
		private salaryScaleService: SalaryScaleService,
		private joiningDateFieldService: JoiningDateFieldService,
		private weightedFormService: WeightedFormService,
	) {}

	ngOnInit(): void {
		this.buildForm();
		this.loadWebsiteSettings();
		this.route.paramMap.subscribe(params => {
			this.id = params.get('id') || '';
			this.templateId = params.get('templateId') || '';
			this.backUrl = this.isStageTemplateEnabled
				? `/admin/stages-builder/templates/update/${this.templateId}`
				: `/admin/stages-builder`;

			// load stage data
			this.loadStageData();
		});
	}

	get selectedJoiningDates(): SelectedDate[] {
		return Object.values(this.joiningDates?.config?.selectedDates || []);
	}

	loadWebsiteSettings(): void {
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isManageNotificationsButtonEnabled = this.websiteSettings?.custom_email_enabled;
		this.isMultiPeriodJoiningDateCalendar = this.websiteSettings?.enable_multi_period_joining_date_calendar;
		this.isStageTemplateEnabled = this.websiteSettings?.stage_templates_enabled;
	}

	dateChanged({ date }: { date: NgbDate }) {
		if (!this.joiningDates) {
			return;
		}
		this.joiningDates = this.joiningDateFieldService.joiningDatesChanged({ date, input: this.joiningDates });
	}

	loadStageData(): void {
		combineLatest([this.loadStageInfo(this.id), this.loadActions(), this.loadSalaryScaleUnits()]).subscribe(
			([stageDetails, actions, salaryScaleLevels]) => {
				this.stageDetails = stageDetails;
				this.associatedActionsList = actions;
				this.salaryScaleLevels = salaryScaleLevels;
				this.fillStageData(stageDetails, actions);
			},
		);
	}

	loadCategories(): void {
		this.loadStageInfo(this.id).subscribe(stage => {
			if (this.stageDetails) {
				this.stageDetails.categories = stage.categories;
				this.fillCategories();
			}
		});
	}

	fillStageData(stageDetails: Stage, actions: StageAction[]): void {
		if (stageDetails.actions && stageDetails.actions[0]) {
			this.selectedAction =
				actions.find(action => action._id === (stageDetails.actions && stageDetails.actions[0]._id)) || null;
		}
		this.criteriaFields = this.weightedFormService.fillCriteriaFields({ stageDetails });
		this.customEmails = this.prepareCustomEmails(stageDetails.custom_emails || []);
		this.setactionDropdownsOptions(actions);
		this.form?.patchValue({
			name: stageDetails?.translations?.EN.name || stageDetails.name,
			translationName: stageDetails?.translations?.AR.name || stageDetails.name,
			action: stageDetails?.actions?.[0]?._id ?? null,
			skippable: stageDetails.skippable,
			inform_candidate_to_resign: stageDetails.inform_candidate_to_resign,
			final_stage: stageDetails.fixed ? stageDetails.final_stage : false,
			joining_date_required: stageDetails.joining_date_required,
			candidate_signature_required: stageDetails.candidate_signature_required,
			initial_signature: stageDetails.initial_signature,
			final_approver_signature_required: stageDetails.final_approver_signature_required,
			with_routing_doc: stageDetails.with_routing_doc,
			on_site_candidate_signature: stageDetails.on_site_candidate_signature,
			cc_stakeholders_on_reject: !!stageDetails.cc_stakeholders_on_reject,
		});
		if (this.selectedAction?.name === this.ACTIONS.OFFER_CYCLE) {
			this.loadofferLetters();
		}
		const numberOfLastApproversSignaturesRequiredValue = stageDetails.number_of_last_approvers_signature_required?.toString();
		this.numberOfLastApproversSignaturesRequired.answer = numberOfLastApproversSignaturesRequiredValue
			? [numberOfLastApproversSignaturesRequiredValue]
			: [];
		this.ref.detectChanges();
		this.offerLetters.config = {
			...this.offerLetters.config,
			currentOption: stageDetails.offer_letters?.map((offerLetter: OfferLetter) => {
				return {
					id: offerLetter._id,
					key: offerLetter._id,
					value: offerLetter.name,
				};
			}),
		};

		const {
			allowed_joining_days = [],
			selected_joining_dates = [],
			offer_letters,
			salary_scale_approvers,
			skip_candidate_action,
			all_approvers_signature_required,
			salary_to_be_offered,
			use_as_variable,
		} = stageDetails;

		this.joiningDates = this.joiningDateFieldService.generateJoiningDates({
			allowedJoiningDays: allowed_joining_days,
			selectedJoiningDates: selected_joining_dates,
			key: 'allowed_joining_days',
			label: '',
			isMultiPeriod: this.isMultiPeriodJoiningDateCalendar,
			hideTopLabel: true,
			minDate: generateDateObject(new Date()),
		});

		this.form?.patchValue({
			offer_letters: offer_letters?.map((offerLetter: OfferLetter) => offerLetter._id),
			salary_scale_approvers,
			skip_candidate_action,
			all_approvers_signature_required,
			salary_to_be_offered,
			use_as_variable,
		});
		// disable all inputs except name if fixed stage
		if (this.stageDetails?.fixed) {
			this.form?.get('action')?.disable();
			this.form?.get('skippable')?.disable();
			this.form?.get('inform_candidate_to_resign')?.disable();
		} else if (this.stageDetails?.actions?.[0]?.name === STAGE_ACTIONS.INVIEWS) {
			// disabled skippable and make it always selected
			this.form?.get('skippable')?.patchValue(true);
			this.form?.get('skippable')?.disable();
		}
		if (this.stageDetails?.skip_candidate_action) {
			this.form?.get(this.candidateSignatureRequired.key)?.disable();
		} else if (this.stageDetails?.candidate_signature_required) {
			this.form?.get(this.skipCandidateAction.key)?.disable();
		}

		if (this.stageDetails?.all_approvers_signature_required) {
			this.form?.get(this.finalApproverSignatureRequired.key)?.disable();
		} else if (this.stageDetails?.final_approver_signature_required) {
			this.form?.get(this.allApproversSignaturesRequired.key)?.disable();
		}
		if (this.stageDetails) {
			this.fillCategories();
		}
	}

	allApproversSignatureUpdated({ value }: { value: boolean }): void {
		if (!value) {
			this.numberOfLastApproversSignaturesRequired.answer = [];
		}
	}

	fillCategories(): void {
		this.categories = this.stageDetails
			? this.parseCategoriesFromAPIToFormModel({ stageDetails: this.stageDetails })
			: [];
	}

	loadStageInfo(id: string): Observable<Stage> {
		return this.stagesBuilderService.getStageDetails(id);
	}

	loadSalaryScaleUnits(): Observable<SalaryScaleLevel[]> {
		return this.salaryScaleService.getSalaryScaleLevels();
	}

	buildForm(): void {
		this.form = this.inputsGeneratorService.generateFormGroup([
			this.name,
			this.arabicName,
			this.canBeSkipped,
			this.informCandidateToResign,
			this.associatedAction,
			this.withRoutingDoc,
			this.joiningDateRequired,
			this.finalApproverSignatureRequired,
			this.candidateSignatureRequired,
			this.onSiteCandidateSignature,
			this.initialSigniture,
		]);
	}

	prepareCustomEmails(customEmails: CustomEmail[]): { email: string[]; action: string }[] {
		return customEmails.map(customEmail => {
			return {
				email: customEmail?.email_list?.[0]?.email || [],
				action: customEmail.action + (customEmail.send_to ? ` - ${customEmail.send_to}` : ''),
			};
		});
	}

	loadActions(): Observable<StageAction[]> {
		return this.stagesBuilderService.loadActions();
	}

	setactionDropdownsOptions(actions: StageAction[]): void {
		this.associatedAction.options?.splice(
			0,
			this.associatedAction.options.length,
			...actions.map((item: StageAction, index: number) => {
				return {
					id: index + 1,
					value: this.translateField(item),
					key: item._id,
				};
			}),
		);
	}

	translateField(item: StageAction): string {
		return item?.translations?.[this.lang]?.name || item?.name || '';
	}

	parseCategoriesFromAPIToFormModel({ stageDetails }: { stageDetails: Stage }): any[] {
		const currentLang = this.translate.currentLang?.toUpperCase();
		return (
			stageDetails.categories?.map(category => {
				return {
					_id: category._id,
					name: category.name,
					order: category.order,
					check_list: category.check_list
						?.map(
							({
								_id,
								project_locations,
								name,
								candidate_nationalities,
								countries_of_residence,
								document,
								exclude_project_locations,
								exclude_candidate_nationalities,
								exclude_countries_of_residence,
								two_way_upload,
								available_for_job_seeker,
								can_confirm,
								incharge,
								incharge_levels,
								required_field,
								input_definition,
								is_sensitive_data,
								incharge_officers,
								current_approver,
								document_upload,
								is_multi_levels_approvers,
								is_multi_levels_incharge,
								level1_incharge,
								level2_incharge,
								custom_emails,
								is_exportable,
								salary_scale_units,
								send_by_email,
								order,
								cc_stakeholders,
								cc_stakeholders_emails,
								cc_stakeholders_roles,
								bcc_stakeholders,
								bcc_stakeholders_emails,
								bcc_stakeholders_roles,
								request_on_demand,
								assign_incharge_during_hiring_process,
								additional_inputs,
								use_as_variable,
								allowed_first_level_approvers,
								accepted_upload_types,
							}) => {
								return {
									_id,
									name,
									selectedProjectLocations: project_locations?.map((projectLocation: any) => {
										return {
											key: projectLocation._id,
											value: projectLocation.translations?.[currentLang]?.job_seeker,
										};
									}),
									selectedCandidateNationalities: candidate_nationalities?.map(
										(candidateNationality: any) => {
											return {
												key: candidateNationality._id,
												value: candidateNationality.translations?.[currentLang]?.job_seeker,
											};
										},
									),
									selectedCountryOfResidence: countries_of_residence?.map(
										(countryOfResidence: DropdownListItem) => {
											return {
												key: countryOfResidence._id,
												value: countryOfResidence.translations?.[currentLang]?.job_seeker,
											};
										},
									),
									document,
									exclude_project_locations,
									exclude_candidate_nationalities,
									exclude_countries_of_residence,
									two_way_upload,
									available_for_job_seeker,
									can_confirm,
									incharge,
									required_field,
									input_definition: { ...input_definition, is_sensitive_data },
									additional_inputs,
									incharge_officers,
									officer_approvers: current_approver?.officer_approvers,
									document_upload,
									is_multi_levels_approvers,
									is_multi_levels_incharge,
									level1_incharge,
									level2_incharge,
									custom_emails,
									is_exportable,
									salary_scale_units,
									is_sensitive_data,
									send_by_email,
									incharge_levels,
									order,
									cc_stakeholders,
									cc_stakeholders_emails,
									cc_stakeholders_roles,
									bcc_stakeholders,
									bcc_stakeholders_emails,
									bcc_stakeholders_roles,
									request_on_demand,
									assign_incharge_during_hiring_process,
									use_as_variable,
									allowed_first_level_approvers,
									accepted_upload_types,
								};
							},
						)
						.sort((checklist1, checklist2) => {
							return checklist1.order > checklist2.order
								? 1
								: checklist1.order === checklist2.order
								? 0
								: -1;
						}),
				};
			}) || []
		);
	}

	redirectToTemplateDetails(): void {
		this.router.navigate([this.backUrl]);
	}

	createStage(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			const payload = {
				stage: this.stagesBuilderService.formatFormModelToAPIModel({
					form: this.form,
					customEmails: this.customEmails,
					templateId: this.templateId,
					joiningDates: this.selectedJoiningDates,
				}),
				categories: this.categories?.length
					? this.categories.map((category: ActionCategory) => this.getCategoryPayload(category, true))
					: undefined,
			};
			this.creatingNewStage = true;
			this.stagesBuilderService.createStage(payload).subscribe(
				_ => {
					this.toastService.show(this.translate.instant('settings.stages_builder.created_successfully'), {
						classname: 'bg-success text-light',
					});
					this.creatingNewStage = false;
					this.redirectToTemplateDetails();
				},
				() => {
					this.creatingNewStage = false;
				},
			);
		}
	}

	updateStage(): void {
		this.form?.markAllAsTouched();
		if (this.isWeightedFormStageAction) {
			const isCriteriaFieldsValid = this.weightedFormService.validateCriteriaFields({
				criteriaFields: this.criteriaFields,
				formGroup: this.form,
			});
			if (!isCriteriaFieldsValid) {
				return;
			}
		}
		if (this.form?.valid) {
			const payload = {
				stage: this.stagesBuilderService.formatFormModelToAPIModel({
					form: this.form,
					customEmails: this.customEmails,
					criteriaFields: this.criteriaFields,
					joiningDates: this.selectedJoiningDates,
					templateId: this.templateId,
				}),
			};
			this.stagesBuilderService.updateStage(this.id, payload as any).subscribe(
				_ => {
					this.toastService.show(this.translate.instant('settings.stages_builder.updated_successfully'), {
						classname: 'bg-success text-light',
					});
					this.redirectToTemplateDetails();
				},
				() => {},
			);
		}
	}

	associatedActionDropdownChanged(event: any): void {
		if (this.selectedAction && this.selectedAction.name === this.ACTIONS.OFFER_CYCLE) {
			this.form?.patchValue({
				joining_date_required: null,
				allowed_joining_days: null,
				with_routing_doc: null,
				candidate_signature_required: null,
				final_approver_signature_required: null,
				on_site_candidate_signature: null,
				initial_signature: null,
				[this.skipCandidateAction.key]: null,
				[this.salaryScaleApprovers.key]: null,
				[this.allApproversSignaturesRequired.key]: null,
				[this.salaryToBeOffered.key]: null,
			});

			this.form?.get(this.skipCandidateAction.key)?.enable();
			this.form?.get(this.salaryScaleApprovers.key)?.enable();
			this.form?.get(this.allApproversSignaturesRequired.key)?.enable();
			this.form?.get(this.salaryToBeOffered.key)?.enable();
			this.form?.get(this.candidateSignatureRequired.key)?.enable();
			this.form?.get(this.finalApproverSignatureRequired.key)?.enable();
			this.form?.get(this.initialSigniture.key)?.enable();
			this.form?.get(this.onSiteCandidateSignature.key)?.enable();
		}
		this.selectedAction = this.associatedActionsList.find(action => action._id === event.id) || null;

		if (this.selectedAction?.name !== this.ACTIONS.OFFER_CYCLE) {
			if (this.selectedAction?.name === STAGE_ACTIONS.INVIEWS) {
				this.form?.get('skippable')?.patchValue(true);
				this.form?.get('skippable')?.disable();
			} else {
				this.form?.get('skippable')?.enable();
			}
			this.form?.removeControl(this.offerLetters.key);
			this.form?.removeControl(this.salaryScaleApprovers.key);
		} else {
			this.loadofferLetters();
			this.form?.get('skippable')?.enable();
		}
	}

	openAddNewCategoryPopup(): void {
		const modalReference = this.modalService.open(StageActionCategoryFormComponent, { centered: true });
		modalReference.result.then(
			category => {
				if (this.stageDetails?._id) {
					const categoryPayload = this.getCategoryPayload(category);
					this.stagesBuilderService
						.createStageCategory(this.stageDetails._id, categoryPayload)
						.subscribe(response => {
							category._id = response._id;
							this.categories.push(category);
							this.toastService.show(
								this.translate.instant('settings.stages_builder.created_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
						});
				} else {
					this.categories.push(category);
				}
			},
			() => {},
		);
	}

	editCategory(categoryIndex: number): void {
		const modalReference = this.modalService.open(StageActionCategoryFormComponent, { centered: true });
		modalReference.componentInstance.categoryObject = this.categories[categoryIndex];
		modalReference.componentInstance.editMode = true;
		modalReference.result.then(
			category => {
				if (this.stageDetails?._id) {
					const categoryPayload = this.getCategoryPayload(category);
					this.stagesBuilderService
						.updateStageCategory(this.stageDetails._id, this.categories[categoryIndex]._id, categoryPayload)
						.subscribe(() => {
							const index = this.categories.findIndex(cat => {
								return cat._id === this.categories[categoryIndex]._id;
							});
							if (index > -1) {
								this.categories.splice(index, 1, category);
							}
							this.toastService.show(
								this.translate.instant('settings.stages_builder.updated_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
						});
				} else {
					this.categories.splice(categoryIndex, 1, category);
				}
			},
			() => {},
		);
	}
	deleteCategory(index: number): void {
		this.openDeleteConfirmation(
			this.translate.instant('others.delete'),

			this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_delete'),
		).result.then(
			() => {
				if (this.stageDetails?._id) {
					// live delete category
					this.stagesBuilderService
						.deleteStageCategory(this.stageDetails._id, this.categories[index]._id)
						.subscribe(() => {
							this.categories.splice(index, 1);

							this.toastService.show(
								this.translate.instant('settings.stages_builder.category_deleted_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
						});
				} else {
					this.categories.splice(index, 1);
				}
			},
			() => {},
		);
	}

	moveCategory({ index, direction }: { index: number; direction: 'up' | 'down' | 'first' | 'last' }): void {
		if (this.isReorderingCategory) {
			return;
		}

		let newIndex = index;
		if (direction === 'up') {
			newIndex = index - 1;
		} else if (direction === 'down') {
			newIndex = index + 1;
		} else if (direction === 'first') {
			newIndex = 0;
		} else if (direction === 'last') {
			newIndex = this.categories.length - 1;
		}

		if (newIndex < 0 || newIndex >= this.categories.length || newIndex === index) {
			return;
		}

		const category = this.categories[index];
		this.categories.splice(index, 1);
		this.categories.splice(newIndex, 0, category);

		if (this.stageDetails?._id) {
			this.isReorderingCategory = true;
			this.stagesBuilderService
				.reOrderStageCategory({ id: this.stageDetails._id, categoryId: category._id, order: newIndex })
				.subscribe(
					() => {
						this.loadCategories();
						this.isReorderingCategory = false;
						this.toastService.show(this.translate.instant('settings.stages_builder.updated_successfully'), {
							classname: 'bg-success text-light',
						});
					},
					() => {
						this.isReorderingCategory = false;
					},
				);
		}
	}

	getCategoryPayload(category: any, removeId = false): any {
		return {
			name: category.name,
			check_list:
				category.check_list && category.check_list.length
					? category.check_list.map((checkList: any, index: number) => {
							return {
								...this.getCheckListItemPayload(checkList),
								order: index,
								...(removeId && { _id: undefined }),
							};
					  })
					: undefined,
		};
	}

	openAddNewCheckListItem({ category }: { category: ActionCategory }): void {
		const modalReference = this.modalService.open(StageChecklistItemFormComponent, {
			size: 'xl',
			centered: true,
		});
		modalReference.componentInstance.category = category;
		modalReference.componentInstance.salaryScaleLevels = this.salaryScaleLevels;
		modalReference.componentInstance.formSubmitted.subscribe(
			({ checkListItem }: { checkListItem: CheckListItem }) => {
				checkListItem.order = category.check_list?.length || 0;
				if (this.stageDetails?._id) {
					this.stagesBuilderService
						.createStageCategoryItem(
							this.stageDetails._id,
							category._id,
							this.getCheckListItemPayload(checkListItem),
						)
						.subscribe(() => {
							this.loadCategories();
							this.toastService.show(
								this.translate.instant('settings.stages_builder.created_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
							this.modalService.dismissAll();
						});
				} else {
					checkListItem._id = Date.now().toString(36);
					category.check_list
						? category.check_list.push(checkListItem)
						: (category.check_list = [checkListItem]);
					this.modalService.dismissAll();
				}
			},
			() => {},
		);
	}

	getCheckListItemPayload(checkListItem: any): any {
		return {
			...checkListItem,
			project_locations: checkListItem.selectedProjectLocations?.length
				? checkListItem.selectedProjectLocations?.map((projectLocation: any) => projectLocation.key)
				: undefined,
			candidate_nationalities: checkListItem.selectedCandidateNationalities?.length
				? checkListItem.selectedCandidateNationalities?.map((nationality: any) => nationality.key)
				: undefined,
			countries_of_residence: checkListItem.selectedCountryOfResidence?.length
				? checkListItem.selectedCountryOfResidence?.map((nationality: any) => nationality.key)
				: undefined,

			cc_stakeholders: !!(
				checkListItem.cc_stakeholders_roles?.length || checkListItem.cc_stakeholders_emails?.length
			),
			custom_emails: checkListItem.custom_emails?.map((customEmail: CustomEmail) => ({
				...customEmail,
				email_list: customEmail.email_list?.map((emailItem: any) => ({
					...emailItem,
					email: emailItem.email?._id || emailItem.email,
				})),
			})),
			bcc_stakeholders: !!(
				checkListItem.bcc_stakeholders_roles?.length || checkListItem.bcc_stakeholders_emails?.length
			),
			...(this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE_APPROVERS_ON_ONBOARDING_STAGE) && {
				send_by_email: {
					send_attachment: !!checkListItem?.send_by_email?.send_attachment,
					roles: checkListItem?.send_by_email?.roles || [],
					emails: checkListItem?.send_by_email?.emails || [],
					custom_email: checkListItem?.send_by_email?.custom_email || null,
					officer_ids: checkListItem?.send_by_email?.officer_ids || [],
				},
			}),
		};
	}

	editCheckListItem(category: ActionCategory, checkListToEdit: CheckListItem, index: number): void {
		const modalReference = this.modalService.open(StageChecklistItemFormComponent, { size: 'xl', centered: true });
		modalReference.componentInstance.itemObject = objectDeepCopy(checkListToEdit);
		modalReference.componentInstance.editMode = true;
		modalReference.componentInstance.salaryScaleLevels = this.salaryScaleLevels;
		modalReference.componentInstance.formSubmitted.subscribe(
			({ checkListItem }: { checkListItem: CheckListItem }) => {
				if (this.stageDetails?._id) {
					this.stagesBuilderService
						.updateStageCategoryItem(
							this.stageDetails._id,
							category._id,
							checkListItem._id,
							this.getCheckListItemPayload(checkListItem),
						)
						.subscribe(() => {
							this.loadCategories();
							this.toastService.show(
								this.translate.instant('settings.stages_builder.updated_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
							this.modalService.dismissAll();
						});
				} else {
					category.check_list?.splice(index, 1, checkListItem);
					this.modalService.dismissAll();
				}
			},
			() => {},
		);
	}
	deleteCheckListItem(category: ActionCategory, index: number): void {
		if (category.check_list) {
			this.openDeleteConfirmation(
				this.translate.instant('others.delete'),

				this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_delete'),
			).result.then(
				() => {
					if (this.stageDetails?._id && category.check_list) {
						// live delete category
						this.stagesBuilderService
							.deleteStageCategoryItem(
								this.stageDetails._id,
								category._id,
								category.check_list[index]._id,
							)
							.subscribe(() => {
								category.check_list?.splice(index, 1);
								this.toastService.show(
									this.translate.instant(
										'settings.stages_builder.category_item_deleted_successfully',
									),
									{
										classname: 'bg-success text-light',
									},
								);
							});
					} else {
						category.check_list?.splice(index, 1);
					}
				},
				() => {},
			);
		}
	}

	openDeleteConfirmation(header: string, message: string): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent, { centered: true });
		modalReference.componentInstance.header = header;
		modalReference.componentInstance.body = message;
		return modalReference;
	}

	offerLettersSearch($event?: SearchEvent): void {
		this.loadofferLetters($event?.data?.term);
	}

	loadofferLetters(term?: string): void {
		this.offerLetterService
			.getAll({ name: term || '', status: FilterStatusOptions.ACTIVE })
			.subscribe(offerLettersList => {
				this.offerLetters.options = offerLettersList.docs.map((offerLetter: OfferLetter) => {
					return {
						_id: offerLetter._id,
						option: offerLetter.name,
					};
				});
				this.offerLettersInputKeyRef = Math.random();
			});
	}

	toggleSkipCandidateAction(): void {
		if (!!this.form?.value[this.candidateSignatureRequired.key]) {
			this.form?.get(this.skipCandidateAction.key)?.disable();
		} else {
			this.form?.get(this.skipCandidateAction.key)?.enable();
		}
	}

	/**
	 * This function checks the source input value and disabled the targeted inputs based on it
	 * if the source input value is true the target input is disabled
	 * if the target input value is false the target input is enabled
	 *
	 * @param sourceInputKey Source input key (the key of the changed input)
	 * @param targetInputKey Target input key (the key of the targeted input to enable/disable)
	 */
	stageFlagValueChanged(sourceInputKey: string, ...targetInputKey: string[]): void {
		if (!!this.form?.value[sourceInputKey]) {
			targetInputKey.forEach((key: string) => {
				this.form?.get(key)?.disable();
			});
		} else {
			targetInputKey.forEach((key: string) => {
				this.form?.get(key)?.enable();
			});
		}
	}

	openNotificationsModal(): void {
		const modalReference = this.modalService.open(NotificationsStageModalComponent, {
			size: 'md',
			backdrop: 'static',
			keyboard: false,
		});
		modalReference.componentInstance.customEmails = this.customEmails;
		modalReference.result.then((customEmails: { email: string[]; action: string; name: string }[]) => {
			this.customEmails = customEmails;
		});
	}

	translateUsers(users: string[]): string {
		return users
			.map(user => {
				return this.translate.instant(`settings.stages_builder.${user.toLowerCase()}`);
			})
			.join(this.translate.instant('others.comma_v4'));
	}

	onDrop(event: DndDropEvent, category: ActionCategory): void {
		const checkLists = category.check_list || [];

		if (!checkLists.length || !(event.dropEffect === 'copy' || event.dropEffect === 'move')) {
			return;
		}

		const checklistToRemove = checkLists.find(checklist => checklist._id === event.data._id);
		if (!checklistToRemove) {
			return;
		}
		if (typeof event.index === 'undefined') {
			event.index = checkLists.length;
		}
		checkLists.splice(event.index - 1, 0, event.data);
		checkLists.splice(
			checkLists.findIndex(checklist => checklist === checklistToRemove),
			1,
		);
		if (this.stageDetails?._id) {
			this.stagesBuilderService
				.reOrderChecklistItem({
					stageId: this.stageDetails._id,
					categoryId: category._id,
					checklistItemId: event.data._id,
					order: checkLists.findIndex(item => item === event.data),
				})
				.subscribe(() => {
					this.loadCategories();
				});
		}
	}

	get iHrAvatarStageAction(): boolean {
		return this.selectedAction?.name === this.ACTIONS.HR_AVATAR_INTEGRATION;
	}

	get isWeightedFormStageAction(): boolean {
		return this.selectedAction?.name === this.ACTIONS.WEIGHTED_FORM;
	}

	get isOfferCycleStageAction(): boolean {
		return this.selectedAction?.name === this.ACTIONS.OFFER_CYCLE;
	}

	get isChecklistWithUploadStageAction(): boolean {
		return this.selectedAction?.name === this.ACTIONS.CHECKLIST_WITH_UPLOAD;
	}
}
