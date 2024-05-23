import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ActionCategory, CustomEmail, Stage, StageAction } from '@shared/models/stages.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { combineLatest, Observable } from 'rxjs';
import { StagesBuilderService } from '../stages-builder.service';
import { StageActionCategoryFormComponent } from './stage-action-category-form/stage-action-category-form.component';
import { StageChecklistItemFormComponent } from './stage-checklist-item-form/stage-checklist-item-form.component';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { DynamicInput, SearchEvent } from '@shared/models/dynamic-input.model';
import { Location } from '@angular/common';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { DYNAMIC_DOCUMENT, INPUT_BUILDER_TYPES, IS_EXPORTABLE_ALLOW_LIST } from '@shared/constants/inputs';
import { STAGE_ACTIONS } from '@shared/constants/stages';
import { OfferLetterService } from '../../offer-settings/offer-letter/service/offer-letter.service';
import { OfferLetter } from '@shared/models/hiring-offer.model';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { NotificationsStageModalComponent } from '../notifications-stage-modal/notifications-stage-modal.component';
import { AlertTemplate } from '@shared/models/templates';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryScaleService } from '../../offer-settings/salary-scale/service/salary-scale.service';

@Component({
	selector: 'hyr-stage-form',
	templateUrl: './stage-form.component.html',
	styleUrls: ['./stage-form.component.scss'],
})
export class StageFormComponent implements OnInit {
	id = '';
	form: FormGroup | null = null;
	IS_EXPORTABLE_ALLOW_LIST = IS_EXPORTABLE_ALLOW_LIST;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.stages_builder.en_stage_name',
		placeholder: 'settings.stages_builder.enter_stage_name',
		validation: {
			required: true,
		},
	});
	arabicName: InputBase<string> = new TextBox({
		key: 'translationName',
		label: 'settings.stages_builder.ar_stage_name',
		placeholder: 'settings.stages_builder.enter_stage_name',
		validation: {
			required: true,
		},
	});
	canBeSkipped: InputBase<boolean> = new Checkbox({
		key: 'skippable',
		label: 'settings.stages_builder.can_be_skipped',
		placeholder: '',
		config: {
			hideTopLabel: true,
		},
	});
	informCandidateToResign: InputBase<boolean> = new Checkbox({
		key: 'inform_candidate_to_resign',
		label: 'settings.stages_builder.inform_candidate_to_resign',
		placeholder: 'settings.stages_builder.inform_candidate_to_resign',
		config: {
			hideTopLabel: true,
		},
	});
	initialSigniture: InputBase<boolean> = new Checkbox({
		key: 'initial_signature',
		label: 'settings.stages_builder.initial_signature',
		config: {
			hideTopLabel: true,
		},
	});
	associatedAction: InputBase<string> = new Dropdown({
		key: 'action',
		label: 'associated_action',
		options: [],
		config: { translationsPrefix: 'settings.stages_builder' },
	});
	withRoutingDoc: InputBase<boolean> = new Checkbox({
		key: 'with_routing_doc',
		label: 'settings.stages_builder.with_routing_doc',
		config: {
			hideTopLabel: true,
		},
	});
	joiningDateRequired: InputBase<boolean> = new Checkbox({
		key: 'joining_date_required',
		label: 'settings.stages_builder.joining_date_required',
		config: {
			hideTopLabel: true,
		},
	});
	candidateSignatureRequired: InputBase<boolean> = new Checkbox({
		key: 'candidate_signature_required',
		label: 'settings.stages_builder.candidate_signature_required',
		config: {
			hideTopLabel: true,
		},
	});
	finalApproverSignatureRequired: InputBase<boolean> = new Checkbox({
		key: 'final_approver_signature_required',
		label: 'settings.stages_builder.final_approver_signature_required',
		config: {
			hideTopLabel: true,
		},
	});
	ccStakeholders: InputBase<boolean> = new Checkbox({
		key: 'cc_stakeholders_on_reject',
		label: 'settings.stages_builder.cc_stakeholders_on_reject',
		config: {
			hideTopLabel: true,
		},
	});
	onSiteCandidateSignature: InputBase<boolean> = new Checkbox({
		key: 'on_site_candidate_signature',
		label: 'settings.stages_builder.on_site_candidate_signature',
		config: {
			hideTopLabel: true,
		},
	});
	allowedJoiningDates: DynamicInput = {
		key: 'allowed_joining_days',
		label: 'settings.stages_builder.allowed_joining_days',
		type: INPUT_BUILDER_TYPES.DATE,
		config: {
			days: true,
		},
	};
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
		label: 'settings.stages_builder.salary_scale_approvers',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	skipCandidateAction: DynamicInput = {
		key: 'skip_candidate_action',
		label: 'settings.stages_builder.skip_candidate_action',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	allApproversSignaturesRequired: DynamicInput = {
		key: 'all_approvers_signature_required',
		label: 'settings.stages_builder.all_approvers_signature_required',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};
	salaryToBeOffered: DynamicInput = {
		key: 'salary_to_be_offered',
		label: 'settings.stages_builder.salary_to_be_offered',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
		},
	};

	isManageNotificationsButtonEnabled = false;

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
	stageDetails: Stage | null = null;
	DYNAMIC_DOCUMENT = DYNAMIC_DOCUMENT;
	websiteSettings!: WebsiteSettings;
	templateId?: string;
	lang = this.currentUserService.getCurrentLanguage().toUpperCase();
	customEmails: { email: string; action: string; name: string }[] = [];
	salaryScaleLevels: SalaryScaleLevel[] = [];

	constructor(
		private route: ActivatedRoute,
		private location: Location,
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
	) {}

	ngOnInit(): void {
		this.buildForm();
		this.websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.route.paramMap.subscribe(params => {
			this.id = params.get('id') || '';
			this.templateId = params.get('templateId') || '';
			// load stage data
			this.loadStageData();
		});
		this.isManageNotificationsButtonEnabled = this.websiteSettings?.custom_email_enabled;
	}

	loadStageData(): void {
		combineLatest([this.loadStageInfo(this.id), this.loadActions(), this.loadSalaryScaleUnits()]).subscribe(
			([stageDetails, actions, salaryScaleLevels]) => {
				this.stageDetails = stageDetails;
				this.associatedActionsList = actions;
				this.salaryScaleLevels = salaryScaleLevels;
				this.fillStageData(stageDetails, actions);
				if (!this.websiteSettings?.inviews_settings?.enabled) {
					this.disableInviewsOption(actions);
				}
			},
		);
	}

	loadSalaryScaleUnits(): Observable<SalaryScaleLevel[]> {
		return this.salaryScaleService.getSalaryScaleLevels();
	}

	disableInviewsOption(actions: StageAction[]): void {
		const inviewsStage = actions.find(action => action.name === STAGE_ACTIONS.INVIEWS);
		if (inviewsStage) {
			const inviewsOption = this.associatedAction.options?.find(action => action.key === inviewsStage._id);
			if (inviewsOption) {
				inviewsOption.disabled = true;
			}
		}
	}

	fillStageData(stageDetails: Stage, actions: StageAction[]): void {
		if (stageDetails.actions && stageDetails.actions[0]) {
			this.selectedAction =
				actions.find(action => action._id === (stageDetails.actions && stageDetails.actions[0]._id)) || null;
		}
		this.customEmails = this.prepareCustomEmails(stageDetails.custom_emails || []);
		this.setactionDropdownsOptions(actions);
		this.form?.patchValue({
			name: stageDetails?.translations?.EN.name || stageDetails.name,
			translationName: stageDetails?.translations?.AR.name || stageDetails.name,
			action: stageDetails.actions && stageDetails.actions[0] ? stageDetails.actions[0]._id : '',
			skippable: stageDetails.skippable,
			inform_candidate_to_resign: stageDetails.inform_candidate_to_resign,
			final_stage: stageDetails.fixed ? stageDetails.final_stage : false,
			joining_date_required: stageDetails.joining_date_required,
			candidate_signature_required: stageDetails.candidate_signature_required,
			initial_signature: stageDetails.initial_signature,
			final_approver_signature_required: stageDetails.final_approver_signature_required,
			with_routing_doc: stageDetails.with_routing_doc,
			cc_stakeholders_on_reject: stageDetails.cc_stakeholders_on_reject,
			on_site_candidate_signature: stageDetails.on_site_candidate_signature,
		});
		if (this.selectedAction?.name === this.ACTIONS.OFFER_CYCLE) {
			this.loadofferLetters();
		}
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
		this.form?.patchValue({
			allowed_joining_days: stageDetails.allowed_joining_days,
			offer_letters: stageDetails.offer_letters?.map((offerLetter: OfferLetter) => offerLetter._id),
			salary_scale_approvers: stageDetails.salary_scale_approvers,
			skip_candidate_action: stageDetails.skip_candidate_action,
			all_approvers_signature_required: stageDetails.all_approvers_signature_required,
			salary_to_be_offered: stageDetails.salary_to_be_offered,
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
		} else if (this.stageDetails?.initial_signature || this.stageDetails?.candidate_signature_required) {
			this.form?.get(this.skipCandidateAction.key)?.disable();
		}

		if (this.stageDetails?.all_approvers_signature_required) {
			this.form?.get(this.finalApproverSignatureRequired.key)?.disable();
		} else if (this.stageDetails?.final_approver_signature_required) {
			this.form?.get(this.allApproversSignaturesRequired.key)?.disable();
		}
		this.categories = this.stageDetails ? this.parseCategoriesFromAPIToFormModel(this.stageDetails) : [];
	}

	loadStageInfo(id: string): Observable<Stage> {
		return this.stagesBuilderService.getStageDetails(id);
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
			this.ccStakeholders,
			this.onSiteCandidateSignature,
			this.initialSigniture,
		]);
	}

	prepareCustomEmails(customEmails: CustomEmail[]): { email: string; action: string; name: string }[] {
		return customEmails.map(customEmail => {
			return {
				email: (customEmail?.email_list?.[0].email as AlertTemplate)?._id || '',
				action: customEmail.action + (customEmail.send_to ? ` - ${customEmail.send_to}` : ''),
				name: (customEmail?.email_list?.[0].email as AlertTemplate)?.name,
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

	parseCategoriesFromAPIToFormModel(stageDetails: Stage): any[] {
		const currentLang = this.translate.currentLang?.toUpperCase();
		return (
			stageDetails.categories?.map(category => {
				return {
					_id: category._id,
					name: category.name,
					check_list: category.check_list?.map(item => {
						return {
							_id: item._id,
							name: item.name,
							selectedProjectLocations: item.project_locations?.map((projectLocation: any) => {
								return {
									key: projectLocation._id,
									value: projectLocation.translations?.[currentLang]?.job_seeker,
								};
							}),
							selectedCandidateNationalities: item.candidate_nationalities?.map(
								(candidateNationality: any) => {
									return {
										key: candidateNationality._id,
										value: candidateNationality.translations?.[currentLang]?.job_seeker,
									};
								},
							),
							selectedCountryOfResidence: item.countries_of_residence?.map((countryOfResidence: any) => {
								return {
									key: countryOfResidence._id,
									value: countryOfResidence.translations?.[currentLang]?.job_seeker,
								};
							}),
							document: item.document,
							exclude_project_locations: item.exclude_project_locations,
							exclude_candidate_nationalities: item.exclude_candidate_nationalities,
							exclude_countries_of_residence: item.exclude_countries_of_residence,
							two_way_upload: item.two_way_upload,
							available_for_job_seeker: item.available_for_job_seeker,
							can_confirm: item.can_confirm,
							incharge: item.incharge,
							required_field: item.required_field,
							input_definition: { ...item.input_definition, is_sensitive_data: item.is_sensitive_data },
							incharge_officers: item.incharge_officers,
							officer_approvers: item.current_approver?.officer_approvers,
							document_upload: item.document_upload,
							is_multi_levels_approvers: item.is_multi_levels_approvers,
							level1_incharge: item.level1_incharge,
							level2_incharge: item.level2_incharge,
							custom_emails: item.custom_emails,
							is_exportable: item.is_exportable,
							salary_scale_units: item.salary_scale_units,
							is_sensitive_data: item.is_sensitive_data,
						};
					}),
				};
			}) || []
		);
	}

	createStage(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			const payload = {
				stage: this.stagesBuilderService.formatFormModelToAPIModel(
					this.form,
					this.customEmails,
					this.templateId,
				),
				categories: this.categories?.length
					? this.categories.map((category: any) => this.getCategoryPayload(category))
					: undefined,
			};
			this.creatingNewStage = true;
			this.stagesBuilderService.createStage(payload).subscribe(
				_ => {
					this.toastService.show(this.translate.instant('settings.stages_builder.created_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.creatingNewStage = false;
					this.location.back();
				},
				() => {
					this.creatingNewStage = false;
				},
			);
		}
	}

	updateStage(): void {
		this.form?.markAllAsTouched();
		if (this.form?.valid) {
			const payload = {
				stage: this.stagesBuilderService.formatFormModelToAPIModel(this.form, this.customEmails),
			};
			this.stagesBuilderService.updateStage(this.id, payload as any).subscribe(
				_ => {
					this.toastService.show(this.translate.instant('settings.stages_builder.updated_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.location.back();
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
		const modalReference = this.modalService.open(StageActionCategoryFormComponent, {
			size: 'lg',
		});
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
									delay: TOAST_DEFAULT_DELAY,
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
		const modalReference = this.modalService.open(StageActionCategoryFormComponent, {
			size: 'lg',
		});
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
									delay: TOAST_DEFAULT_DELAY,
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
			this.categories[index].deleted ? this.translate.instant('Restore') : this.translate.instant('Delete'),
			this.categories[index].deleted
				? this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_restore')
				: this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_delete'),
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
									delay: TOAST_DEFAULT_DELAY,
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

	getCategoryPayload(category: any): any {
		return {
			name: category.name,
			check_list:
				category.check_list && category.check_list.length
					? category.check_list.map((checkList: any) => this.getCheckListItemPayload(checkList))
					: undefined,
		};
	}

	openAddNewCheckListItem(category: any, categoryIndex: number): void {
		const modalReference = this.modalService.open(StageChecklistItemFormComponent, {
			size: 'xl',
			backdrop: 'static',
		});
		modalReference.componentInstance.category = category;
		modalReference.componentInstance.salaryScaleLevels = this.salaryScaleLevels;
		modalReference.result.then(
			cheListItem => {
				if (this.stageDetails?._id) {
					this.stagesBuilderService
						.createStageCategoryItem(
							this.stageDetails._id,
							category._id,
							this.getCheckListItemPayload(cheListItem),
						)
						.subscribe(response => {
							this.stageDetails?.categories?.splice(categoryIndex, 1, response);
							if (this.stageDetails) {
								this.categories = this.parseCategoriesFromAPIToFormModel(this.stageDetails);
							}
							this.toastService.show(
								this.translate.instant('settings.stages_builder.created_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
						});
				} else {
					category.check_list ? category.check_list.push(cheListItem) : (category.check_list = [cheListItem]);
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
		};
	}

	editCheckListItem(category: ActionCategory, checkListToEdit: any, index: number): void {
		const modalReference = this.modalService.open(StageChecklistItemFormComponent, {
			size: 'xl',
		});
		modalReference.componentInstance.itemObject = checkListToEdit;
		modalReference.componentInstance.editMode = true;
		modalReference.componentInstance.salaryScaleLevels = this.salaryScaleLevels;
		modalReference.result.then(
			item => {
				if (this.stageDetails?._id) {
					this.stagesBuilderService
						.updateStageCategoryItem(
							this.stageDetails._id,
							category._id,
							item._id,
							this.getCheckListItemPayload(item),
						)
						.subscribe(() => {
							this.loadStageData();
							this.toastService.show(
								this.translate.instant('settings.stages_builder.updated_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
						});
				} else {
					category.check_list?.splice(index, 1, item);
				}
			},
			() => {},
		);
	}
	deleteCheckListItem(category: ActionCategory, index: number): void {
		if (category.check_list) {
			this.openDeleteConfirmation(
				category.check_list[index].deleted
					? this.translate.instant('Restore')
					: this.translate.instant('Delete'),
				category.check_list[index].deleted
					? this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_restore')
					: this.translate.instant('settings.stages_builder.are_you_sure_you_want_to_delete'),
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
										delay: TOAST_DEFAULT_DELAY,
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
		const modalReference = this.modalService.open(ModalComponent);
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
			size: 'lg',
			backdrop: 'static',
			keyboard: false,
		});
		modalReference.componentInstance.customEmails = this.customEmails;
		modalReference.result.then((customEmails: { email: string; action: string; name: string }[]) => {
			this.customEmails = customEmails;
		});
	}
}
