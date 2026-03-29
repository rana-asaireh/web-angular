import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import {
	ActionCategory,
	BulkFeedbackFileUploadCandidatesEmailListCheck,
	Stage,
	StageAction,
} from '@shared/models/stages.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MoveToUnsuccessfulModalComponent } from '../../application-page/application-sub-stages/application-hiring-process/move-to-unsuccessful-modal/move-to-unsuccessful-modal.component';
import { ADMIN_ROLES } from '@shared/constants/roles';
import {
	BULK_FEEDBACK_FILTER_BY,
	BULK_FEEDBACK_SELECTION_CRITERIA,
	BULK_FEEDBACK_UPLOAD_SHEET_NAME,
} from '@shared/constants/general';
import { EXCEL_EXTENSIONS, FILE_UPLOAD_EXCEL_ACCEPT_VALUES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CC_STAKEHOLDERS_KEY, BCC_STAKEHOLDERS_KEY, STAGE_ACTIONS, STAGE_ORDER } from '@shared/constants/stages';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { MODAL_TYPES } from '@shared/components/modal/modal.component';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { ToastService } from '@shared/services/toast/toast.service';
import { Observable, Subject } from 'rxjs';
import * as Excel from 'exceljs';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { BulkFeedbackFileUploadCheckModalComponent } from '../bulk-feedback-file-upload-check-modal/bulk-feedback-file-upload-check-modal.component';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { EditApprovalsModalResultData } from '@modules/v2/applicant-v2/applicant-actions/components/action-modals/edit-approvers-modal/edit-approvers-modal.model';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ChecklistItemService } from '../../application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-item.service';

@Component({
	selector: 'hyr-bulk-feedback-modal',
	templateUrl: './bulk-feedback-modal.component.html',
	styleUrls: ['./bulk-feedback-modal.component.scss'],
})
export class BulkFeedbackModalComponent implements OnInit, OnChanges, AfterViewInit {
	@Input() stagesList: Stage[] = [];
	@Input() activeStage: Stage = {
		_id: '',
		name: '',
		order: 0,
		total_job_applications: 0,
		actions: [],
		fixed_name: '',
		fixed: false,
		skippable: false,
		deletable: false,
		applications_count: 0,
		deleted: false,
		final_stage: false,
		count: 0,
	};
	@Input() jobPostId = '';
	@Input() isCourse = false;
	@Input() jobDetails?: JobPost | JobPostGETModel;
	@Input() selectedApplicantsIds: string[] = [];
	@Input() bulkFeedbackSubmitting = false;
	@Output() formSubmitted = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.bulk_feedback',
		isSubmitButtonShown: false,
		isCloseButtonShown: false,
	};
	showNotifyCandidateInput = true;
	showPreviousStage = false;
	nextStage!: Stage;
	previousStage!: Stage;
	formGroup: FormGroup = new FormGroup({});
	sliderRange = { from: 0, to: 100 };
	sliderRangeMax = 100;
	notifyCandidateOnceMoved = false;
	shareRejectionReasonEnabled = false;
	stage: InputBase<string> = new Dropdown({
		key: 'stage',
		label: 'talent_acquisition.move_to',
		config: {
			hideTopLabel: false,
			isSearchable: true,
			appendToRelativeWrapper: true,
			dropdownPosition: 'auto',
		},
		validation: {
			required: true,
		},
	});
	selectionCriteria: DynamicInput = {
		key: 'selectionCriteria',
		label: '',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		validations: {
			exists: true,
		},
		config: {
			vertical: true,
		},
		options: [
			{
				_id: BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES,
				option: BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES,
				label: 'talent_acquisition.' + BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES,
			},
			{
				_id: BULK_FEEDBACK_SELECTION_CRITERIA.FILTER_BY,
				option: BULK_FEEDBACK_SELECTION_CRITERIA.FILTER_BY,
				label: 'talent_acquisition.' + BULK_FEEDBACK_SELECTION_CRITERIA.FILTER_BY,
			},
			{
				_id: BULK_FEEDBACK_SELECTION_CRITERIA.FILE_UPLOAD,
				option: BULK_FEEDBACK_SELECTION_CRITERIA.FILE_UPLOAD,
				label: 'talent_acquisition.' + BULK_FEEDBACK_SELECTION_CRITERIA.FILE_UPLOAD,
			},
		],
		answer: [BULK_FEEDBACK_SELECTION_CRITERIA.SELECTED_CANDIDATES],
	};
	filter: DynamicInput = {
		key: 'filter',
		label: '',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		validations: {
			exists: true,
		},
		config: {
			vertical: true,
			hideTopLabel: true,
		},
		options: [
			{
				_id: 'age',
				option: 'age',
				label: 'talent_acquisition.age',
			},
			{
				_id: 'years_of_experience',
				option: 'years_of_experience',
				label: 'talent_acquisition.years_of_experience',
			},
			{
				_id: 'expected_salary',
				option: 'expected_salary',
				label: 'talent_acquisition.expected_monthly_salary',
			},
		],
	};
	limitedAlignmentCheckbox: DynamicInput = {
		key: 'limited_alignment',
		label: 'talent_acquisition.limited_alignment',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: { hideTopLabel: true, removeControllerOnDestroy: true },
	};

	notifyCandidate: DynamicInput | undefined;
	ccStakeholders: DynamicInput | undefined;
	language = '';
	BULK_FEEDBACK_SELECTION_CRITERIA = BULK_FEEDBACK_SELECTION_CRITERIA;
	BULK_FEEDBACK_FILTER_BY = BULK_FEEDBACK_FILTER_BY;
	bulkFileUpload!: FileUpload;
	isLoading = false;
	progress = 0;
	uploadedCandidatesEmailsList: string[] = [];
	isFileUploadedSuccessfully = false;
	fileUploadCandidatesEmailListCheck: BulkFeedbackFileUploadCandidatesEmailListCheck | undefined;
	canShowNotifyCcStakeHolder: undefined | boolean = false;
	bccStakeholders: DynamicInput | undefined;
	canShowNotifyBccStakeholders = false;
	canShowNotAllignedCheckbox = false;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private webSiteSettingsServise: WebsiteSettingsService,
		private toastService: ToastService,
		private talentAcquisitionService: TalentAcquisitionService,
		private stageBuilderService: StagesBuilderService,
		private checklistItemService: ChecklistItemService,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('stage', this.inputsGenerator.generateFormControl(this.stage));
		this.language = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.loadWebsiteSettings();
		this.setBulkJobPostsInput();
		this.canShowBccStakeholders();
		this.canShowNotifyCcStakeHolder = !!this.nextStage?.cc_stakeholders;
	}

	ngOnChanges(): void {
		this.canShowNotifyCcStakeHolder = !!this.nextStage?.cc_stakeholders;
		this.canShowBccStakeholders();
	}
	ngAfterViewInit(): void {
		this.selectionCriteriaChanged();
	}

	loadWebsiteSettings(): void {
		const websiteSettings = this.webSiteSettingsServise.getWebsiteSettings();
		this.showPreviousStage = websiteSettings.allow_move_to_previous_stage;
		this.notifyCandidateOnceMoved = websiteSettings?.notify_candidate_once_moved;
		this.canShowNotAllignedCheckbox = !this.isCourse && websiteSettings?.enable_advanced_ai_matching;
		this.shareRejectionReasonEnabled = websiteSettings?.share_rejection_reason_enabled;
		this.initNotifyCandidateInput(!!!websiteSettings.notify_candidate);
		if (!this.isCourse && websiteSettings.matching_score_enabled) {
			this.filter = {
				...this.filter,
				options: [
					...(this.filter.options || []),
					{
						_id: 'matching_score',
						option: 'matching_score',
						label: 'talent_acquisition.matching_score',
					},
				],
			};
		}
		this.getDestinationStages();
		this.ref.detectChanges();
	}

	setBulkJobPostsInput(): void {
		this.bulkFileUpload = new FileUpload({
			key: 'bulkJobPosts',
			label: 'talent_acquisition.import_bulk_feedback_v2',
			config: {
				accept: FILE_UPLOAD_EXCEL_ACCEPT_VALUES,
				extensions: EXCEL_EXTENSIONS,
				hideTopLabel: true,
				fileUploadType: 'as-button',
				showPreviewContainer: false,
				showValidationMsg: false,
				fileUploadBtnSize: 'btn-md',
				withoutUploadPrefix: true,
				block: true,
				blockOn: 'lg',
				fileUploadBtnIcon: 'ri-upload-fill',
				customValidator: (file: File): Observable<boolean> => {
					return this.validateBulkUploadFile(file);
				},
				classes: 'w-100',
			},
		});
	}

	initNotifyCandidateInput(notifyCandidateValue: boolean): void {
		this.notifyCandidate = {
			key: 'notify_candidate',
			label: 'talent_acquisition.notify_candidate',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			value: notifyCandidateValue,
			config: {
				hideTopLabel: true,
			},
		};
	}

	initCcStakeholdersInput({ ccStakeholderValue }: { ccStakeholderValue: boolean }): void {
		this.ccStakeholders = {
			key: CC_STAKEHOLDERS_KEY,
			value: ccStakeholderValue,
			label: 'settings.stages_builder.cc_stakeholders',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
			},
		};
	}

	hideNotifyCandidate(): boolean {
		const actionName = this.nextStage?.actions?.[0]?.name || '';
		const unAllowedActionNames = [STAGE_ACTIONS.INTERVIEW, STAGE_ACTIONS.OFFER_CYCLE];
		return (
			(!this.notifyCandidateOnceMoved && unAllowedActionNames?.some(action => action === actionName)) ||
			this.nextStage?.name === STAGE_ACTIONS.JUNK
		);
	}

	stageChanged(event: { id: string; input: InputBase<string> }): void {
		//hide or show Notify Candidate checkbox depending of the chosen stage
		this.initCcStakeholdersForOfferStage({ id: event.id });
		this.showNotifyCandidateInput = !!(
			(this.nextStage && event.id === this.nextStage?._id && !this.hideNotifyCandidate()) ||
			(event.id !== this.nextStage?._id && event.id !== this.previousStage._id)
		);
	}

	initCcStakeholdersForOfferStage(event: { id: string }): void {
		const selectedStage = this.stagesList.find(stage => stage._id === event.id);
		const isOfferStage = selectedStage?.actions?.some(
			(action: StageAction) => action.name === STAGE_ACTIONS.OFFER_CYCLE,
		);
		this.canShowNotifyCcStakeHolder = isOfferStage && !!selectedStage?.cc_stakeholders;
		if (this.canShowNotifyCcStakeHolder) {
			this.initCcStakeholdersInput({ ccStakeholderValue: false });
		}
	}
	// get destination stages to move to
	getDestinationStages(): void {
		const options = [];
		const currentStageIndex = this.stagesList.findIndex(stage => stage._id === this.activeStage._id);
		if (
			!this.activeStage.actions?.length ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_SKIP_BULK_FEEDBACK_STAGE) ||
			this.currentUserService.isSuperAdmin() ||
			this.stagesList[currentStageIndex]?.skippable
		) {
			// add next stage as an option
			this.nextStage = this.stagesList[currentStageIndex + 1];
			if (this.nextStage && !this.activeStage?.final_stage) {
				options.push(this.nextStage);
			}
		}
		this.previousStage = this.stagesList?.[currentStageIndex - 1];
		// unsuccessful should always be an option
		const unsuccessfulStage = this.stagesList.find(stage => stage.order === STAGE_ORDER.UNSUCCESSFUL);
		if (unsuccessfulStage && !this.activeStage?.final_stage) {
			options.push(unsuccessfulStage);
		}
		if (
			this.showPreviousStage &&
			!this.previousStage?.fixed_name &&
			this.previousStage.order !== STAGE_ORDER.APPLIED
		) {
			switch (this.activeStage.order) {
				case STAGE_ORDER.JUNK:
					this.previousStage = this.stagesList.find(stage => stage.order === STAGE_ORDER.REVIEWED) as Stage;
					break;
				case STAGE_ORDER.UNSUCCESSFUL:
					this.previousStage = {
						_id: '-1',
						name: this.translateService.instant('man_power_plan.previous_stage'),
					} as Stage;
					break;
			}
			options.push(this.previousStage);
		}
		this.stage.options = options.map((item, index) => {
			const stageName = item.translations?.[this.language]?.name || item.name;
			return {
				id: index,
				key: item._id,
				value:
					item._id === this.previousStage._id ? `<span class="text-danger">${stageName}</span>` : stageName,
				html: item.name,
			};
		});
		// this.ref.detectChanges();
		// this.formGroup.patchValue({ stage: options[0]._id });
	}

	sliderRangeChanged($event: any): void {
		this.sliderRange = $event;
	}

	private getChecklistWithUploadStage({ selectedStage }: { selectedStage: string }): Stage | undefined {
		return this.stagesList.find(
			({ _id, actions }) => _id === selectedStage && actions?.[0]?.name === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD,
		);
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();

		if (this.formGroup.valid) {
			const selectedStage = this.formGroup.value.stage;
			const unsuccessfulStage = this.stagesList.find(stage => stage.order === STAGE_ORDER.UNSUCCESSFUL);
			const checklistWithUploadStage = this.getChecklistWithUploadStage({ selectedStage });
			let categoriesWithChecklist: ActionCategory[] = [];
			if (checklistWithUploadStage) {
				categoriesWithChecklist = this.checklistItemService.filterStageCategories({
					stage: checklistWithUploadStage,
					jobPost: this.jobDetails as JobPostGETModel,
				});
			}

			let modalReference: NgbModalRef;
			if (unsuccessfulStage?._id === selectedStage) {
				modalReference = this.modalService.open(MoveToUnsuccessfulModalComponent);
				modalReference.componentInstance.stage = unsuccessfulStage;
				modalReference.componentInstance.shareRejectionReasonEnabled = this.shareRejectionReasonEnabled;
				modalReference.result.then(
					(rejectionReason: {
						reason?: string;
						caused_by: string;
						rejection_reason: string;
						share_rejection_reason?: boolean;
					}) => {
						this.submitForm({ rejectionReason });
					},
					() => {},
				);
			} else if (this.previousStage._id === selectedStage) {
				modalReference = this.modalService.open(ModalComponent);
				modalReference.componentInstance.header = this.translateService.instant(
					'man_power_plan.move_back_header',
				);
				modalReference.componentInstance.body = this.translateService.instant('man_power_plan.move_back_body', {
					stage: this.previousStage.translations?.[this.language]?.name || this.previousStage.name,
				});
				modalReference.componentInstance.confirmationType = 'submit';
				modalReference.componentInstance.type = MODAL_TYPES.CONFIRMATION;
				modalReference.result.then(() => {
					this.submitForm();
				});
			} else if (
				checklistWithUploadStage &&
				categoriesWithChecklist?.length &&
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_UPDATE_APPROVERS_ON_ONBOARDING_STAGE)
			) {
				this.openEditApprovalModal({
					stage: {
						...checklistWithUploadStage,
						categories: categoriesWithChecklist,
					},
				});
			} else {
				this.submitForm();
			}
		}
	}

	openEditApprovalModal({ stage }: { stage: Stage }) {
		const modalRef = this.talentAcquisitionService.openEditApproversModal({
			stage,
			applicantIds: this.selectedApplicantsIds,
		});

		modalRef.componentInstance.formSubmitted.subscribe((checkListItemsApprovers: EditApprovalsModalResultData) => {
			this.submitForm({ checkListItemsApprovers, modalRef });
		});
	}

	submitForm({
		rejectionReason,
		checkListItemsApprovers,
		modalRef,
	}: {
		rejectionReason?: {
			reason?: string;
			caused_by?: string;
			rejection_reason?: string;
			notify_candidate?: boolean;
			share_rejection_reason?: boolean;
		};
		checkListItemsApprovers?: EditApprovalsModalResultData;
		modalRef?: NgbModalRef;
	} = {}): void {
		const formValue = this.formGroup.value;
		const {
			notify_candidate,
			bcc_stakeholders,
			cc_stakeholders,
			stage,
			filter,
			selectionCriteria,
			limited_alignment,
		} = formValue;
		const stakeholderData = notify_candidate
			? this.stageBuilderService.splitStakeholdersEmailsAndRoles(formValue)
			: null;

		this.formSubmitted.emit({
			selected_stage: stage,
			filter,
			range: this.sliderRange,
			limited_alignment,
			selection_criteria: selectionCriteria,
			...(checkListItemsApprovers && { check_list_items_approvers: checkListItemsApprovers }),
			notify_candidate: this.showNotifyCandidateInput ? notify_candidate : false,
			bulk_back_to_stage: stage === this.previousStage?._id,
			cc_stakeholders: cc_stakeholders ?? false,
			...(cc_stakeholders && {
				cc_stakeholders_emails: stakeholderData ? stakeholderData?.cc_stakeholders_emails : [],
				cc_stakeholders_roles: stakeholderData ? stakeholderData?.cc_stakeholders_roles : [],
			}),
			bcc_stakeholders: bcc_stakeholders ?? false,
			...(bcc_stakeholders && {
				bcc_stakeholders_emails: stakeholderData ? stakeholderData?.bcc_stakeholders_emails : [],
				bcc_stakeholders_roles: stakeholderData ? stakeholderData?.bcc_stakeholders_roles : [],
			}),
			file_upload_selected_applicants_ids: this.fileUploadCandidatesEmailListCheck?.success.map(
				item => item.job_application,
			),
			modal_ref: modalRef,
			...rejectionReason,
		});
	}

	selectionCriteriaChanged(): void {
		if (this.formGroup.value.selectionCriteria === BULK_FEEDBACK_SELECTION_CRITERIA.FILTER_BY) {
			this.formGroup.get(this.filter.key)?.enable();
		} else {
			this.formGroup.get(this.filter.key)?.disable();
		}
	}

	filterChanged(): void {
		const filterValue = this.formGroup.value.filter;
		if (this.formGroup.value.filter === 'expected_salary') {
			this.sliderRangeMax = 50000;
			this.sliderRange.to = 50000;
		} else {
			this.sliderRangeMax = 100;
			this.sliderRange.to = 100;
		}

		if (filterValue !== BULK_FEEDBACK_FILTER_BY.MATCHING_SCORE) {
			this.formGroup.get('limited_alignment')?.setValue(false);
		}
	}

	isSharedStage(): boolean {
		return !!(this.activeStage?.actions?.length && this.activeStage?.actions?.[0].name === 'profile_approval');
	}

	downloadBulkFeedBackTemplate(): void {
		this.talentAcquisitionService.bulkFeedBackDownloadFile().subscribe(({ file_key }) => {
			downloadFile(apiPaths.files.getFile.replace('{file_key}', file_key), file_key);
		});
	}

	validateBulkUploadFile(file: File): Observable<boolean> {
		this.isLoading = true;
		const wb = new Excel.Workbook();
		const reader = new FileReader();
		const subject = new Subject<boolean>();
		reader.readAsArrayBuffer(file);
		reader.onload = () => {
			const buffer = reader.result;
			if (buffer) {
				const emalisList: string[] = [];
				wb.xlsx.load(buffer as any).then(workbook => {
					const sheet = workbook.getWorksheet(BULK_FEEDBACK_UPLOAD_SHEET_NAME);
					const firstRow = sheet?.findRow(1);
					if (
						!firstRow ||
						!['email', 'البريد الإلكتروني', 'البريد الالكتروني'].includes(
							firstRow.getCell(1).text?.toString()?.toLowerCase(),
						)
					) {
						this.errorToastMessage();
						this.isLoading = false;
						return;
					}

					sheet?.eachRow((row, index) => {
						if (index > 1) {
							emalisList.push(row.getCell(1).text?.toString() || '');
							this.progress = index;
						}
					});

					this.uploadedCandidatesEmailsList = [...emalisList];
					if (this.progress === sheet?.rowCount) {
						setTimeout(() => {
							this.bulkFeedbackCheckExcelPayload();
						}, 1000);
						return;
					}

					this.errorToastMessage();
					this.isLoading = false;
				});
			}
		};
		return subject.asObservable();
	}

	bulkFeedbackCheckExcelPayload(): void {
		const payload = {
			bulk_back_to_stage: this.formGroup.value?.stage === this.previousStage?._id,
			new_application_stage: this.formGroup.value.stage,
			current_application_stage: this.activeStage._id,
			job_post: this.jobPostId,
			emails: [...this.uploadedCandidatesEmailsList],
		};

		this.talentAcquisitionService.bulkFeedBackUploadTemplateFile({ payload }).subscribe(
			fileUploadCandidatesEmailListCheck => {
				const modalReference = this.modalService.open(BulkFeedbackFileUploadCheckModalComponent, {
					size: 'lg',
					scrollable: true,
				});
				this.fileUploadCandidatesEmailListCheck = fileUploadCandidatesEmailListCheck;
				modalReference.componentInstance.candidatesEmailListCheck = fileUploadCandidatesEmailListCheck;
				modalReference.result.then(result => {
					this.isFileUploadedSuccessfully = result;
					if (fileUploadCandidatesEmailListCheck?.success?.length && result) {
						this.toastService.show('talent_acquisition.bulk_file_upload_validated_candidates_msg', {
							classname: 'bg-success text-light',
						});
					}
				});
				this.isLoading = false;
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	errorToastMessage(): void {
		this.toastService.show(this.translateService.instant('talent_acquisition.wrong_bulk_feedback_template'), {
			classname: 'bg-danger text-light',
		});
	}

	initBccStakeholdersInput(ccStakeholderValue: boolean): void {
		this.bccStakeholders = {
			key: BCC_STAKEHOLDERS_KEY,
			value: ccStakeholderValue,
			label: 'settings.stages_builder.bcc_stakeholders',
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
			},
		};
	}

	get isNextStageOnboardingStage(): boolean {
		const actionName = this.nextStage?.actions?.[0]?.name || '';
		return actionName === STAGE_ACTIONS.CHECKLIST_WITH_UPLOAD;
	}

	canShowBccStakeholders(): void {
		this.canShowNotifyBccStakeholders = !!this.nextStage?.bcc_stakeholders;
	}
}
