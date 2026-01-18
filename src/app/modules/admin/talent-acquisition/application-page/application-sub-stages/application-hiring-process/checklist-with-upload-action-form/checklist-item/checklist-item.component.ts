import { ChecklistAction, ChecklistResponse } from '@shared/models/checklist.mode';
import { ChecklistActionService } from '../checklist-action.service';
import { ActionCategory, CheckListItem, Stage } from '@shared/models/stages.model';
import { ChecklistItemService } from './checklist-item.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
} from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbDate, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { User } from '@shared/models/user.model';
import { Applicant, JobOffer } from '@shared/models/applicant';
import { VisaManagementItemGetModel } from '@shared/models/visa-management.model';
import { VisaManagementService } from 'src/app/modules/admin/visa-management/service/visa-management.service';
import { VisaDetailsComponent } from 'src/app/modules/admin/visa-management/visa-management-list/visa-management-item/visa-details/visa-details.component';
import { DynamicDocumentModalComponent } from 'src/app/modules/admin/dynamic-document/dynamic-document-modal/dynamic-document-modal.component';
import { JobTemplateService } from 'src/app/modules/admin/job-templates/services/job-template.service';
import { JobDegree, JobTemplate } from '@shared/models/job-template.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { IntegrationsService } from '@shared/services/integrations/integrations.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ADMIN_ROLES, FIXED_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { IN_CHARGE, USER_TYPES } from '@shared/constants/users';
import {
	BAYANATI_GRADE,
	COMPOSITE,
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	DYNAMIC_DOCUMENT,
	EMPLOYEE_EMAIL,
	INPUT_BUILDER_TYPES,
	REFERENCE_CHECK,
	VISA_MANAGEMENT,
} from '@shared/constants/inputs';
import {
	CHECKLIST_INCHARGE_STATUS,
	CHECKLIST_STATUS,
	CHECKLIST_STATUS_CODE,
	STAGE_ACTIONS,
} from '@shared/constants/stages';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ChecklistItemApproversModalComponent } from './checklist-item-approvers-modal/checklist-item-approvers-modal.component';
import { APPROVAL_STATUS, DEFAULT_DATE_TIME_FORMAT } from '@shared/constants/general';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import { isNotNullable } from '@shared/utilities/object';
import { ApplicationDetailService } from '@modules/admin/talent-acquisition/application-page/application-detail.service';
import { JoiningDateFieldService } from '@shared/services/joining-date-field.service';
import { generateDateObject } from '@shared/utilities/dates';
import { ProfileSchemaService } from '@modules/v2/profile-v2/schemas/profile-schema.service';
import { SignatureData } from '@shared/models/dynamic-document.model';
import { JobPostListService } from '@modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { Admin } from '@shared/models/admin.model';
import { ChecklistModalComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-modal/checklist-modal.component';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-checklist-item',
	templateUrl: './checklist-item.component.html',
	styleUrls: ['./checklist-item.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChecklistItemComponent implements OnInit, OnChanges {
	@Input() editableMode = true;
	@Input() canDoActionOnJobApplication = true;
	@Input() item!: CheckListItem;
	@Input() currentStage!: Stage;
	@Input() currentCategory!: ActionCategory;
	@Input() itemValue: ChecklistResponse | undefined;
	@Input() application!: Applicant;
	@Input() fullWidth = false;
	@Input() withFilteration = false;
	@Input() jobPost: JobPostGETModel | null = null;
	@Output() checklistItemUpdated = new EventEmitter();
	@Output() documentUpdated = new EventEmitter();
	CHECKLIST_STATUS = CHECKLIST_STATUS;
	formGroup: FormGroup | undefined;
	inputField!: InputBase;
	enabledChecklistItem = false;
	currentUserObject: User | undefined;
	lastAction: ChecklistAction | undefined;
	USER_TYPES = USER_TYPES;
	isVisaDropdown = false;
	needsVisa = false;
	visa: VisaManagementItemGetModel | undefined;
	isCandidate = false;
	isAdmin = false;
	checklistItemInputDefinition: any = undefined;
	DYNAMIC_DOCUMENT = DYNAMIC_DOCUMENT;
	isOfficerAndCanApprove = false;
	isOfficerAndInCharge = false;
	waitingMessage = '';
	isBayanatiGrade = false;
	bayanatiGradeAvailable = false;
	jobTemplateGrads: JobDegree[] = [];
	hospitalsInput: DynamicInput = {
		key: 'hospital',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		label: 'talent_acquisition.select_hospital',
		dropdown_values_key: DROPDOWN_VALUES.HOSPITAL,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		validations: {
			exists: true,
		},
		config: {
			withDeleted: true,
			appendToRelativeWrapper: true,
		},
	};
	time: DynamicInput = {
		key: 'time',
		label: 'talent_acquisition.time',
		type: INPUT_BUILDER_TYPES.TIME_PICKER,
		config: {
			meridian: true,
			spinners: false,
		},
		validations: {
			exists: true,
		},
	};
	isLoading = false;
	haveApprovers = false;
	DEFAULT_DATE_TIME_FORMAT = DEFAULT_DATE_TIME_FORMAT;
	isSuperAdmin = false;
	isSiteEmployer = false;
	APPROVAL_STATUS = APPROVAL_STATUS;
	canShareChecklistWithIncharge = false;
	isReferenceCheckType = false;
	isCompositeType = false;
	showRecTeamMessage = false;
	showHandledByRecTeamMessage = false;
	currentUserId = '';

	constructor(
		public checklistItemService: ChecklistItemService,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private checklistAction: ChecklistActionService,
		private modalService: NgbModal,
		private ref: ChangeDetectorRef,
		private visaManagementService: VisaManagementService,
		private templateService: JobTemplateService,
		private integrationsService: IntegrationsService,
		private applicationDetailService: ApplicationDetailService,
		private joiningDateInputService: JoiningDateFieldService,
		private profileSchemaService: ProfileSchemaService,
		private jobPostListService: JobPostListService,
		private filesService: FilesService,
	) {}

	ngOnInit(): void {
		this.currentUserId = this.currentUserService.getUserId();
		setTimeout(() => {
			this.initializeUserData();
			this.processInputDefinition();
			this.prepareForm();
			this.loadWaitingMessage();
			this.setRecTeamMessageVisibility();
			this.ref.detectChanges();
		}, 1000);
		this.initPermissions();
	}

	private setRecTeamMessageVisibility(): void {
		this.showRecTeamMessage =
			this.isCandidate && !this.checklistItemService.isCurrentUserIncharge({ checklistItem: this.item });
		this.showHandledByRecTeamMessage =
			this.isCandidate && this.lastAction?.created_by?._id?._id !== this.currentUserObject?._id;
	}

	initPermissions(): void {
		this.canShareChecklistWithIncharge =
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			this.currentUserService.hasFixedRole(FIXED_ROLES.recruiter.key);
	}

	initializeUserData(): void {
		const userService = this.currentUserService;
		this.currentUserObject = userService.getUserData().user;
		this.isSuperAdmin = userService.isSuperAdmin();
		this.isSiteEmployer = userService.isSiteEmployer();
		this.isCandidate = userService.getUserType() === USER_TYPES.JOB_SEEKER;
		this.checkOfficersActions();
	}

	checkOfficersActions(): void {
		const { current_approver, incharge_officers } = this.item || {};
		this.isOfficerAndCanApprove = this.checkOfficersCanDoActions(current_approver?.officer_approvers || []);
		this.isOfficerAndInCharge = this.checkOfficersCanDoActions(incharge_officers || []);
	}

	processInputDefinition(): void {
		const { type } = this.item.input_definition || {};
		switch (type) {
			case VISA_MANAGEMENT:
				this.isVisaDropdown = true;
				this.prepareVisaConditions();
				break;
			case BAYANATI_GRADE:
				this.isBayanatiGrade = true;
				this.loadBayanatiGradOptions();
				break;
			case REFERENCE_CHECK:
				this.isReferenceCheckType = true;
				break;
			case COMPOSITE:
				this.isCompositeType = true;
				break;
			case EMPLOYEE_EMAIL:
				this.handleEmploymentEmailInput();
				break;
			default:
				this.handleStandardInputDefinition();
		}
	}

	handleEmploymentEmailInput(): void {
		const inputDefinition = this.item.input_definition;
		if (inputDefinition?.type === INPUT_BUILDER_TYPES.DATE && inputDefinition?.is_joining_date) {
			this.handleJoiningDate();
		} else {
			this.setupChecklistItemInputDefinition();
		}
		this.checkIfChecklistRequired();
	}
	handleStandardInputDefinition(): void {
		const inputDefinition = this.item.input_definition;
		const { type, is_joining_date, is_joining_date_time } = inputDefinition || {};
		if (type === INPUT_BUILDER_TYPES.DATE && (is_joining_date || is_joining_date_time)) {
			this.handleJoiningDate();
		} else {
			this.setupChecklistItemInputDefinition();
		}
		this.checkIfChecklistRequired();
	}

	handleJoiningDate(): void {
		const lastOfferStage = this.getLastOfferStage();
		if (lastOfferStage?.joining_date_required && !this.item.input_definition?.answer) {
			this.getLastOfferStageHistory({ lastOfferStageId: lastOfferStage._id });
		} else {
			this.initializeDateInput();
		}
	}

	setupChecklistItemInputDefinition(): void {
		const inputDefinition = this.item.input_definition;
		const isEmploymentEmail = inputDefinition?.type === EMPLOYEE_EMAIL;
		this.checklistItemInputDefinition = {
			...inputDefinition,
			type: isEmploymentEmail ? INPUT_BUILDER_TYPES.TEXT_INPUT : inputDefinition?.type,
			dropdown_values_type:
				inputDefinition?.dropdown_values_key === DROPDOWN_VALUES.HOSPITAL
					? DROPDOWN_VALUES_SECTION_TYPES.JOB_POST
					: inputDefinition?.dropdown_values_type,
			answer: this.currentCategory.check_list?.find(clItem => clItem._id === this.item._id)?.input_definition
				?.answer,
			config: {
				...(inputDefinition?.config || {}),
				hideTopLabel: false,
				markForCheck: true,
				enum: true,
				appendToRelativeWrapper: true,
			},
			validations: {
				...inputDefinition?.validations,
				isEmail: isEmploymentEmail || !!inputDefinition?.validations?.isEmail,
			},
		};
	}

	getLastOfferStageHistory({ lastOfferStageId }: { lastOfferStageId: string }): void {
		this.applicationDetailService
			.getApplicationOffersHistory(this.application?._id, lastOfferStageId, false, false, 'created_at:desc')
			.subscribe((offersList: JobOffer[]) => {
				this.initializeDateInput({ selectedDate: offersList?.[0]?.approved_by_jobseeker?.joining_date });
				this.ref.markForCheck();
			});
	}

	getLastOfferStage(): Stage | undefined {
		const stagesClone = this.application.job_post.stages_clone;
		const currentStageIndex = stagesClone?.findIndex(
			(stageClone: Stage) => stageClone._id === this.application.current_stage?.stage?._id,
		);
		for (let i = currentStageIndex - 1; i >= 0; i--) {
			if (stagesClone[i].actions?.[0]?.name === STAGE_ACTIONS.OFFER_CYCLE) {
				return stagesClone[i];
			}
		}
		return;
	}

	initializeDateInput({ selectedDate }: { selectedDate?: Date } = {}): void {
		const inputDefinition = this.item.input_definition;
		const { answer = [] } = inputDefinition || {};
		const { allowed_joining_days = [], selected_joining_dates = [] } = inputDefinition || {};
		this.checklistItemInputDefinition = {
			...inputDefinition,
			answer: selectedDate || answer,
			validations: {
				...inputDefinition?.validations,
				exists: this.item.required_field,
				min: generateDateObject(new Date()),
			},
			config: {
				...inputDefinition?.config,
				...((inputDefinition?.is_joining_date || inputDefinition?.is_joining_date_time) && {
					markDisabled: (date: NgbDate): boolean => {
						return this.joiningDateInputService.checkDisabledDates({
							dateValue: date,
							joiningDates: selected_joining_dates,
							joiningDays: allowed_joining_days,
						});
					},
				}),
			},
		};
	}

	loadWaitingMessage(): void {
		this.waitingMessage = this.item.two_way_upload
			? this.getTwoWayUploadCurrentIncharge()
			: this.getInchargePendingMessage();
	}

	checkIfChecklistRequired(): void {
		if (this.checklistItemInputDefinition?.validations) {
			this.checklistItemInputDefinition.validations.exists = this.item.required_field;
		}
	}

	getInchargePendingMessage(): string {
		const separator = ` ${this.translateService.instant('talent_acquisition.or')} `;
		if (this.isCandidate) {
			return this.getCandidateHandleMessage({ incharge: this.item.incharge || [] });
		}

		const inchargeTranslation = this.item.incharge.map(incharge =>
			this.translateService.instant(`settings.stages_builder.${incharge.toLowerCase()}`),
		);
		const inchargeOfficers =
			this.currentCategory?.check_list?.find(list => list?._id === this.item?._id)?.incharge_officers || [];
		let message = inchargeOfficers?.map((admin: any) => admin?.full_name)?.join(separator) || '';
		if (message) {
			message += ', ' + this.translateService.instant('talent_acquisition.with_roles');
		}
		message += ': ' + inchargeTranslation.join(separator);
		return message;
	}

	checkOfficersCanDoActions(officers: Admin[]): boolean {
		return !!officers.some((officer: Admin) => (officer?._id || officer) === this.currentUserObject?._id);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (!!changes.itemValue?.currentValue) {
			this.lastAction = this.getLastItem(this.itemValue?.actions || []) as ChecklistAction;
			if (this.item?.input_definition) {
				// update item answer
				this.item.input_definition.answer = this.lastAction?.input_definition.answer;
				this.item.input_definition.comment = this.lastAction?.input_definition.comment;
				setTimeout(() => {
					if (this.item?.input_definition?.answer?.[0] && this.isVisaDropdown && this.needsVisa) {
						// reload visa after answer change
						this.getSelectedVisa(this.item.input_definition?.answer?.[0] || '');
						this.formGroup?.get(this.item.input_definition?.label)?.reset();
						this.checklistItemInputDefinition = undefined;
						if (!this.isCandidate) {
							// reload visa dropdown options
							this.getSuitableVisas(this.application.jobseeker._id, this.application.job_post._id);
						}
					}
				}, 1100);
			}
			this.loadWaitingMessage();
			this.enabledChecklistItem = this.isEnabledChecklistItem();
			this.enableDisableUploadFormControl();
			this.setRecTeamMessageVisibility();
		}
		if (!!changes.item?.currentValue) {
			this.haveApprovers = this.item?.can_confirm?.some(approvers => {
				return !!approvers?.approvers?.length;
			});
			this.checkOfficersActions();
		}
		this.isLoading = false;
	}

	enableDisableUploadFormControl(): void {
		if (!this.item?.input_definition?.type) {
			const control = this.formGroup?.get(this.inputField.key);
			this.enabledChecklistItem ? control?.enable() : control?.disable();
		}
	}

	prepareVisaConditions(): void {
		this.needsVisa = this.checklistAction.isVisaNeeded(this.application, this.item);
		if (this.needsVisa) {
			if (this.isCandidate) {
				this.prepareInputPainterDataForVisaItem(true);
			} else {
				this.getSuitableVisas(this.application.jobseeker._id, this.application.job_post._id);
			}
		}
	}

	prepareInputPainterDataForVisaItem(disableForm: boolean): void {
		const { input_definition } = this.item;
		if (this.isVisaDropdownAndFilled) {
			this.checklistItemInputDefinition = undefined;
			return;
		}

		if (!input_definition) {
			return;
		}

		this.checklistItemInputDefinition = {
			...input_definition,
			config: { ...input_definition.config, markForCheck: true, appendToRelativeWrapper: true },
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			answer: undefined,
		};

		this.checkIfChecklistRequired();
		this.ref.detectChanges();
		if (disableForm) {
			this.formGroup?.disable();
		}
	}

	getSuitableVisas(jobSeekerId: string, jobPostId: string): void {
		this.checklistAction.getSuitableVisas(jobSeekerId, jobPostId).subscribe(visaList => {
			if (this.item.input_definition) {
				this.item.input_definition.options = visaList.map(visa => {
					return {
						_id: visa._id,
						option: visa.visa_number.toString(),
						with_comment: false,
					};
				});
			}
			this.prepareInputPainterDataForVisaItem(false);
		});
	}

	getSelectedVisa(id: string): void {
		this.visaManagementService.getVisa(id, true).subscribe(visa => {
			this.visa = visa;
			this.ref.detectChanges();
		});
	}

	prepareForm(): void {
		this.lastAction = this.getLastItem(this.itemValue?.actions || []) as ChecklistAction;
		const inputsArray: InputBase[] = [];
		if (this.item) {
			if (
				this.item.input_definition?.type === DYNAMIC_DOCUMENT &&
				this.item.input_definition.is_hospital &&
				this.itemValue?.hospital
			) {
				this.hospitalsInput = {
					...this.hospitalsInput,
					answer: [this.itemValue.hospital],
				};
			}

			if (
				this.item.input_definition?.type !== DYNAMIC_DOCUMENT &&
				this.item.input_definition?.is_joining_date_time
			) {
				this.time = {
					...this.time,
					key: `${this.item?.input_definition?.label}_time`,
					answer: this.item?.input_definition?.answer,
				};
			}

			if (this.item.document && this.item.input_definition) {
				// this is necessary because old document items were stored with input_definition
				this.item.input_definition = undefined;
			}
			if (!this.formGroup) {
				if (!this.item.input_definition?.type) {
					this.inputField = this.checklistItemService.getItemInput(this.item);
					inputsArray.push(this.inputField);
				}
				this.formGroup = this.inputsGeneratorService.generateFormGroup(inputsArray);
			}
			this.enabledChecklistItem = this.isEnabledChecklistItem();
			this.enableDisableUploadFormControl();
			if (this.item.input_definition?.type) {
				this.item.input_definition.answer = this.lastAction?.input_definition.answer;
				this.item.input_definition.comment = this.lastAction?.input_definition.comment;
			}
			// special case for checkboxes that was built in the old way
			if (this.itemValue && this.formGroup && !this.item?.document && !this.item.input_definition?.type) {
				Promise.resolve().then(() => {
					this.formGroup?.patchValue({
						[this.inputField.key]: this.lastAction?.checked,
					});
				});
			}
		}
	}

	checkboxUpdated(event: any): void {
		const updateChecklistItemPayload = {
			stage_id: this.currentStage._id,
			category_id: this.currentCategory._id,
			checklist_id: this.item._id,
			checked: false,
			file: '',
		};
		if (this.item.document) {
			updateChecklistItemPayload.file = event?.uploadResponse?.file_key || '';
		} else {
			updateChecklistItemPayload.checked = event?.control?.value || false;
		}
		this.checklistAction
			.updateChecklistItemValue(this.application._id, updateChecklistItemPayload)
			.subscribe(() => {
				this.toastService.show(this.translateService.instant('talent_acquisition.action_done_successfully'), {
					classname: 'bg-success text-light',
				});
				this.checklistItemUpdated.emit();
				this.documentUpdated.emit({ count: 1, type: 'updateCounter' });
				if (this.item?.document) {
					this.formGroup?.patchValue({
						[this.inputField.key]: undefined,
					});
					this.inputField = { ...this.inputField };
					this.ref.detectChanges();
				}
			});
	}

	showChecklistItemApprovalModal({ isAccept }: { isAccept: boolean }): void {
		const modal = this.modalService.open(ChecklistModalComponent, { centered: true });
		modal.componentInstance.isAccept = isAccept;
		modal.componentInstance.checklistItem = this.item;
		modal.result.then(
			(result: any) => {
				this.checklistItemApproval({ accepted: isAccept, result });
			},
			() => {},
		);
	}

	checklistItemApproval({
		accepted,
		result,
	}: {
		accepted: boolean;
		result: {
			reason: string;
			cc_stakeholders: boolean;
			cc_stakeholders_emails: string[];
			cc_stakeholders_roles: string[];
			bcc_stakeholders: boolean;
			bcc_stakeholders_emails: string[];
			bcc_stakeholders_roles: string[];
		};
	}): void {
		const checklistApprovalPayload = {
			stage_id: this.currentStage._id,
			category_id: this.currentCategory._id,
			checklist_id: this.item._id,
			status: accepted ? CHECKLIST_STATUS_CODE.ACCEPTED : CHECKLIST_STATUS_CODE.REJECTED,
			...(isNotNullable(result) && result),
		};

		const { input_definition } = this.item || {};
		const { is_joining_date, is_joining_date_time } = input_definition || {};
		this.isLoading = true;
		this.ref.detectChanges();
		this.checklistAction.checklistDocumentApproval(this.application._id, checklistApprovalPayload).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant(
						`talent_acquisition.${accepted ? 'approved_done_successfully' : 'rejection_done_successfully'}`,
					),
					{
						classname: 'bg-success text-light',
					},
				);
				this.checklistItemUpdated.emit();
				if (is_joining_date || is_joining_date_time) {
					this.initializeDateInput();
				}
			},
			() => {
				this.isLoading = false;
			},
		);
	}

	isFileUploaded(): boolean {
		return !!(this.item.document && this.itemValue?.actions?.length);
	}

	isEnabledChecklistItem(): boolean {
		const { on_demand, defined_incharge } = this.itemValue?.checklist || {};
		const { request_on_demand, assign_incharge_during_hiring_process } = this.item;
		const isCurrentUserIncharge = this.checklistItemService.isCurrentUserIncharge({ checklistItem: this.item });
		const { created_by: lastActionCreatedBy, response: lastActionResponse, file: fileByLastAction } =
			this.lastAction ?? {};
		const isLastActionResponseRejected = lastActionResponse?.status === CHECKLIST_STATUS_CODE.REJECTED;
		const isDynamicDocument = this.item?.input_definition?.type === DYNAMIC_DOCUMENT;
		const canUploadDocument = (isDynamicDocument && isCurrentUserIncharge) || isLastActionResponseRejected;
		const isLastActionByCurrentUser = lastActionCreatedBy?._id?._id === this.currentUserObject?._id;

		if (this.isVisaDropdownAndFilled) {
			return false;
		}
		if (
			(request_on_demand && !on_demand?.shared) ||
			(assign_incharge_during_hiring_process && !defined_incharge?.defined)
		) {
			return false;
		}
		if (this.item.two_way_upload) {
			if (this.lastAction) {
				if (
					lastActionResponse?.status === CHECKLIST_STATUS_CODE.ACCEPTED &&
					this.item.can_confirm.some(approver => approver?.approvers?.length)
				) {
					return false;
				}
				if (
					isLastActionByCurrentUser ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS)
				) {
					return true;
				}
			}

			if (this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS)) {
				return true;
			}

			const uploader = this.lastAction ? this.item.level2_incharge : this.item.level1_incharge;

			if (uploader?.includes(IN_CHARGE.RECRUITER) && this.currentUserService.isRecruiter()) {
				return true;
			}

			if (uploader?.includes(IN_CHARGE.HIRING_MANAGER) && this.currentUserService.isHiringManager()) {
				return true;
			}
			if (uploader?.includes(IN_CHARGE.AGENCY) && this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
				return true;
			}
			if (
				uploader?.includes(IN_CHARGE.CANDIDATE) &&
				this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER
			) {
				return true;
			}

			if (uploader?.includes(IN_CHARGE.OFFICER) && this.currentUserService.isOnBoarding()) {
				// make sure that current user is the same user that can do upload
				return !!this.item.incharge_officers?.some(officer => officer._id === this.currentUserObject?._id);
			}
			return false;
		}
		if (
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS)
		) {
			if (this.lastAction) {
				if (
					[CHECKLIST_STATUS_CODE.ACCEPTED, CHECKLIST_STATUS_CODE.CONFIRMED].includes(
						lastActionResponse?.status || CHECKLIST_STATUS_CODE.UNDEFINED,
					)
				) {
					return false;
				}
				if (isDynamicDocument && this.item.incharge.length) {
					return true;
				}
				// if document upload, check if it not accepted yet, then the user who uploaded the file, can upload another one, if rejected any user can upload new file
				if (this.item.document || isDynamicDocument) {
					if (this.item.can_confirm?.length) {
						return isLastActionByCurrentUser || canUploadDocument;
					} else {
						return isLastActionByCurrentUser || canUploadDocument;
					}
				}
				if (
					this.item.input_definition?.type === REFERENCE_CHECK &&
					this.itemValue?.checklist.incharge_levels.every(({ status }) => status === 'COMPLETED')
				) {
					return false;
				}
			}
			return true;
		}

		if (this.isCompositeType) {
			return isCurrentUserIncharge && (!this.lastAction || isLastActionResponseRejected);
		}

		// if there is an action, that mean one of the incharge uploaded or checked the item
		if (this.lastAction) {
			const userRoles: string[] = this?.currentUserObject?.roles?.map(role => role?.key || role.name) || [];
			const userInCharge = this.item.incharge.some((incharegRole: string) =>
				userRoles.includes(incharegRole.toLowerCase()),
			);

			if (
				[CHECKLIST_STATUS_CODE.ACCEPTED, CHECKLIST_STATUS_CODE.CONFIRMED].includes(
					lastActionResponse?.status || CHECKLIST_STATUS_CODE.UNDEFINED,
				)
			) {
				return false;
			}
			// if document upload, check if it not accepted yet, then the user who uploaded the file, can upload another one, if rejected any user can upload new file
			if (this.item.document || isDynamicDocument) {
				const canDoActionOnDynamicDocument = !fileByLastAction || !!(fileByLastAction && isCurrentUserIncharge);
				const isCurrentUserDidTheLastAction =
					isLastActionByCurrentUser ||
					(isDynamicDocument && isLastActionResponseRejected && !!fileByLastAction && isCurrentUserIncharge);
				if (this.item.can_confirm?.length) {
					return (
						isCurrentUserDidTheLastAction ||
						(isLastActionResponseRejected && userInCharge) ||
						(this.item.input_definition?.type === DYNAMIC_DOCUMENT && canDoActionOnDynamicDocument)
					);
				} else {
					return (
						isCurrentUserDidTheLastAction ||
						(isLastActionResponseRejected && userInCharge) ||
						(this.item.input_definition?.type === DYNAMIC_DOCUMENT && canDoActionOnDynamicDocument)
					);
				}
			} else if (this.isReferenceCheckType) {
				if (this.itemValue) {
					return this.checklistItemService.isCurrentUserIncharge({
						checklistItem: this.itemValue.checklist,
					});
				} else {
					return isCurrentUserIncharge;
				}
			} else {
				// here we need to check if item has value, if yes, then the user who set that value can change it only, if there is no value, then any one can set it
				return isLastActionByCurrentUser || isCurrentUserIncharge || this.isOfficerAndInCharge;
			}
		}
		return this.isOfficerAndInCharge || isCurrentUserIncharge;
	}

	get isVisaDropdownAndFilled(): boolean {
		return !!(this.item?.input_definition?.answer?.[0] && this.isVisaDropdown && this.needsVisa);
	}

	isCurrentUserCanConfirm(): boolean {
		const userType = this.currentUserService.getUserType();

		const approvers = this.item?.current_approver?.approvers;
		const { CANDIDATE, AGENCY, RECRUITER } = IN_CHARGE;
		const { officer, recruiter, hiring_manager } = FIXED_ROLES;

		return (
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
			(userType === USER_TYPES.JOB_SEEKER && approvers?.includes(CANDIDATE)) ||
			(userType === USER_TYPES.AGENCY && approvers?.includes(AGENCY)) ||
			(this.currentUserService.hasFixedRole(officer.key) && this.isOfficerAndCanApprove) ||
			(this.currentUserService.hasFixedRole(recruiter.key) && approvers?.includes(RECRUITER)) ||
			(this.currentUserService.hasFixedRole(hiring_manager.key) && this.isHiringManagerTurn())
		);
	}

	canViewDynamicDocument(): boolean {
		// If there no file uploaded return false
		if (!this.getLastItem(this.itemValue?.actions || [])?.file) {
			return false;
		}

		// If user incharge or superadmin return true
		if (
			this.isOfficerAndInCharge ||
			this.checklistItemService.isCurrentUserIncharge({ checklistItem: this.item, isCompletedHisAction: true }) ||
			this.isCurrentUserCanConfirm() ||
			this.isSuperAdmin ||
			this.isSiteEmployer ||
			this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS)
		) {
			return true;
		}

		// if user is jobseeker and is available return true
		return (
			this.item.input_definition?.type === DYNAMIC_DOCUMENT &&
			this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER &&
			this.item.available_for_job_seeker
		);
	}

	isCurrentUserTheFirstUploader(): boolean {
		return this.item.two_way_upload && !this.lastAction;
	}

	isSecondUploaderDone(): boolean {
		if (
			this.currentUserService.hasPermission(
				ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS,
				this.lastAction?.created_by?._id,
			) &&
			this.itemValue?.actions?.length &&
			this.itemValue?.actions?.length >= 2
		) {
			return true;
		}

		const secondUploader = this.item.level2_incharge;
		if (
			secondUploader?.includes(IN_CHARGE.OFFICER) &&
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.OFFICER, this.lastAction?.created_by?._id)
		) {
			return true;
		}

		if (
			secondUploader?.includes(IN_CHARGE.CANDIDATE) &&
			this.lastAction?.created_by?.type === USER_TYPES.JOB_SEEKER
		) {
			return true;
		}

		if (
			secondUploader?.includes(IN_CHARGE.RECRUITER) &&
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER, this.lastAction?.created_by?._id)
		) {
			return true;
		}

		if (
			secondUploader?.includes(IN_CHARGE.HIRING_MANAGER) &&
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER, this.lastAction?.created_by?._id)
		) {
			return true;
		}

		return false;
	}

	getTwoWayUploadCurrentIncharge(): string {
		let incharge =
			this.lastAction && !this.isSecondUploaderDone() ? this.item.level2_incharge : this.item.level1_incharge;
		if (this.isCandidate) {
			return this.getCandidateHandleMessage({ incharge: incharge || [] });
		}
		if (incharge?.includes(IN_CHARGE.OFFICER)) {
			incharge = incharge
				.filter(value => value !== IN_CHARGE.OFFICER)
				.map(value => this.translateService.instant(`settings.stages_builder.${value.toLowerCase()}`));
			this.item?.incharge_officers?.forEach(officer => {
				incharge?.push(officer.full_name || '');
			});
		}
		return incharge?.join(', ') || '';
	}

	getCandidateHandleMessage({ incharge }: { incharge: string[] }): string {
		let message = ': ';
		const isInchargeCandidate = incharge?.includes(IN_CHARGE.CANDIDATE);
		const isMoreThanOneIncharge = incharge?.length > 1;
		if (isInchargeCandidate) {
			message += this.translateService.instant(`settings.stages_builder.candidate`);
		}
		if (isInchargeCandidate && isMoreThanOneIncharge) {
			message += ` ${this.translateService.instant('talent_acquisition.or')} `;
		}
		if (incharge && (isMoreThanOneIncharge || !isInchargeCandidate)) {
			message += `${this.translateService.instant('talent_acquisition.recruitment_team')}`;
		}
		return message;
	}

	hasHiringManagerInApprovers(): boolean {
		return !!this.item?.current_approver?.approvers?.includes(IN_CHARGE.HIRING_MANAGER);
	}

	isHiringManagerTurn(): boolean {
		const isHiringManager = this.currentUserService.isHiringManager();
		if (!isHiringManager || !this.hasHiringManagerInApprovers()) {
			return false;
		}
		return (
			this.jobPost?.basic_details?.hiring_managers?.some(({ admins }) =>
				admins.some(({ _id }) => _id && this.currentUserId === _id),
			) || false
		);
	}

	canApproveReject(): boolean {
		if (!this.editableMode) {
			return false;
		}
		const { can_confirm, assign_incharge_during_hiring_process, defined_incharge } = this.item || {};
		const isChecklistDefined = !assign_incharge_during_hiring_process || defined_incharge?.defined;
		const hasApprovers = can_confirm?.length;

		if (!hasApprovers || !isChecklistDefined) {
			// If no approvers are stored dont show button
			return false;
		}

		const officerApproversTurn = this.jobPostListService.isUserCurrentApprover({
			approvers: this.item?.current_approver?.officer_approvers || [],
			currentUserId: this.currentUserId,
		});

		const hiringManagerTurns = this.isHiringManagerTurn();

		const userRoles: string[] = this?.currentUserObject?.roles?.map(role => role?.key || role.name) || [];
		if (this?.currentUserObject?.type === USER_TYPES.AGENCY) {
			userRoles.push(USER_TYPES.AGENCY.toLowerCase());
		}
		const userRoleInCanApprove = this.item?.current_approver?.approvers?.some((incharegRole: string) =>
			userRoles.includes(incharegRole.toLowerCase()),
		);
		if (this.item.document && this.item.two_way_upload) {
			if ((this.itemValue?.actions || []).length < 2) {
				return false;
			}
			const lastAction = this.itemValue?.actions[this.itemValue?.actions.length - 1];
			const beforeLastAction = this.itemValue?.actions[this.itemValue?.actions.length - 2];
			return !!(
				(this.isSuperAdmin ||
					this.isSiteEmployer ||
					this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
					hiringManagerTurns ||
					userRoleInCanApprove ||
					officerApproversTurn) &&
				lastAction?.file &&
				beforeLastAction?.file
			);
		}
		if (
			this.item.document &&
			(this.isSuperAdmin ||
				this.isSiteEmployer ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS) ||
				hiringManagerTurns ||
				userRoleInCanApprove ||
				officerApproversTurn) &&
			(!this.item.two_way_upload || this.getLastItem(this.itemValue?.actions || [])?.file)
		) {
			return true;
		}

		if (!this.item.document) {
			if (
				this.item.input_definition?.type === DYNAMIC_DOCUMENT &&
				!this.getLastItem(this.itemValue?.actions || [])?.file
			) {
				return false;
			}

			return this.isCurrentUserCanConfirm() && !this.item?.incharge?.length;
		}

		return false;
	}

	canConfirm(): boolean {
		if (
			this.item.document &&
			this.item?.can_confirm?.length &&
			this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER
		) {
			const jobSeekerCanConfirm = this.item?.current_approver?.approvers?.some(
				item => item === IN_CHARGE.CANDIDATE,
			);
			if (jobSeekerCanConfirm) {
				const lastItem = this.getLastItem(this.itemValue?.actions || []) as ChecklistAction;
				if (this.item.two_way_upload) {
					return this.isSecondUploaderDone() && lastItem.response?.status !== CHECKLIST_STATUS_CODE.CONFIRMED;
				} else {
					return lastItem.response?.status !== CHECKLIST_STATUS_CODE.CONFIRMED;
				}
			}
		}

		return false;
	}

	viewDefaultDocument(): void {
		if (this.itemValue?.fixed_document) {
			this.filesService.downloadFile({ fileKey: this.itemValue?.fixed_document });
		}
	}

	viewFile(): void {
		if (this.itemValue?.actions?.length) {
			const fileName = this.getLastItem(this.itemValue.actions)?.file || '';
			this.filesService.downloadFile({ fileKey: encodeURIComponent(fileName) });
		}
	}

	getFieldStatus(): string {
		const lastActionResponse = this.getLastItem(this.itemValue?.actions || [])?.response;
		if (lastActionResponse) {
			if (CHECKLIST_STATUS_CODE.ACCEPTED === lastActionResponse?.status) {
				return CHECKLIST_STATUS.ACCEPTED;
			} else if (CHECKLIST_STATUS_CODE.PENDING === lastActionResponse?.status) {
				return CHECKLIST_STATUS.PENDING;
			} else if (CHECKLIST_STATUS_CODE.CONFIRMED === lastActionResponse?.status) {
				return CHECKLIST_STATUS.CONFIRMED;
			} else {
				return CHECKLIST_STATUS.REJECTED;
			}
		}
		return CHECKLIST_STATUS.PENDING;
	}

	hasReason(): any {
		return this.itemValue?.actions?.length && this.itemValue?.actions[0]?.response?.reason;
	}

	getReason(): any {
		if (this.hasReason()) {
			return this.itemValue?.actions[0]?.response?.reason;
		}
		return '';
	}

	getLastItem(array: any[]): any {
		// backend always put the latest action as the first one
		return array[0];
	}

	mapUserTypeToIncharge(): string[] {
		const userRoles = [];
		if (this.currentUserService.getUserType() === USER_TYPES.ADMIN) {
			if (this.currentUserService.getUserRoles().includes(FIXED_ROLES.officer.key)) {
				userRoles.push(IN_CHARGE.OFFICER);
			}
			if (this.currentUserService.getUserRoles().includes(FIXED_ROLES.hiring_manager.key)) {
				userRoles.push(IN_CHARGE.HIRING_MANAGER);
			}
			if (this.currentUserService.getUserRoles().includes(FIXED_ROLES.recruiter.key)) {
				userRoles.push(IN_CHARGE.RECRUITER);
			}
		} else if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
			userRoles.push(IN_CHARGE.AGENCY);
		} else if (this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER) {
			userRoles.push(IN_CHARGE.CANDIDATE);
		}

		return userRoles;
	}

	isFieldStatusVisible(): boolean {
		// the current user can see the status if he did the last action or if he is greater in priority than who did the last action
		// notice also, if the super admin or the recruiter did the action, we will not show approved status, it will be approved automatically and there is no need to show approved for something the admin did
		const whoDidTheLastAction = this.lastAction?.created_by;
		// don't show the status if the user who did the action and approved the action
		if (whoDidTheLastAction?._id?._id === this.lastAction?.response?.by?._id) {
			return false;
		}
		if (this.lastAction?.response?.status === CHECKLIST_STATUS_CODE.REJECTED) {
			return true;
		}
		if (this.item.incharge?.length && this.item.can_confirm?.length) {
			if (this.currentUserService.getUserType() === USER_TYPES.ADMIN) {
				return (
					this.item.incharge.includes(IN_CHARGE.RECRUITER) ||
					this.item?.current_approver?.approvers?.includes(IN_CHARGE.RECRUITER) ||
					this.item?.current_approver?.approvers?.includes(IN_CHARGE.OFFICER) ||
					this.item?.current_approver?.approvers?.includes(IN_CHARGE.HIRING_MANAGER)
				);
			}

			if (this.currentUserService.getUserType() === USER_TYPES.AGENCY) {
				return (
					this.item?.incharge?.includes(IN_CHARGE.AGENCY) ||
					this.item?.current_approver?.approvers?.includes(IN_CHARGE.AGENCY)
				);
			}

			if (this.currentUserService.getUserType() === USER_TYPES.JOB_SEEKER) {
				return (
					this.item?.incharge?.includes(IN_CHARGE.CANDIDATE) ||
					this.item?.current_approver?.approvers?.includes(IN_CHARGE.CANDIDATE)
				);
			}
		}
		if (
			whoDidTheLastAction?.type === USER_TYPES.ADMIN &&
			this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER)
		) {
			return !this.item.incharge.includes(IN_CHARGE.RECRUITER);
		}
		return (
			whoDidTheLastAction?.type !== USER_TYPES.ADMIN &&
			(this.currentUserObject?._id === whoDidTheLastAction?._id ||
				// if job seeker did the last action, agency and admin can see its status
				((this.currentUserService.getUserType() === USER_TYPES.ADMIN ||
					this.currentUserService.getUserType() === USER_TYPES.AGENCY) &&
					whoDidTheLastAction?.type === USER_TYPES.JOB_SEEKER) ||
				// if agency did the last action, admin can see it
				(this.currentUserService.getUserType() === USER_TYPES.ADMIN &&
					whoDidTheLastAction?.type === USER_TYPES.AGENCY) ||
				this.isSuperAdmin ||
				this.isSiteEmployer ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_HIRING_PROCESS))
		);
	}

	isConfirmedStatusVisible(): boolean {
		if (
			((this.item.document &&
				this.item.can_confirm?.length &&
				this.getFieldStatus() === CHECKLIST_STATUS.ACCEPTED) ||
				this.getFieldStatus() === CHECKLIST_STATUS.CONFIRMED) &&
			this.lastAction?.created_by?._id?._id !== this.lastAction?.response?.by?._id
		) {
			return true;
		}
		return false;
	}

	onSaveClicked(): void {
		this.formGroup?.markAllAsTouched();
		const { label, type } = this.item.input_definition || {};

		if (
			!this.item.required_field &&
			(type === INPUT_BUILDER_TYPES.TEXT_INPUT ||
				type === INPUT_BUILDER_TYPES.FREE_TEXT ||
				type === INPUT_BUILDER_TYPES.DATE)
		) {
			if (label && !this.formGroup?.value[`${label}`]) {
				this.toastService.show(this.translateService.instant('talent_acquisition.please_fill_the_item_first'), {
					classname: 'bg-danger text-light',
				});
				return;
			}
		}
		if (this.formGroup?.valid) {
			if (this.isVisaDropdown) {
				this.useVisa(this.formGroup.value[label || ''], this.application._id);
			} else if (this.isBayanatiGrade) {
				this.integrationsService
					.pushBayanatiGrad({
						application_id: this.application._id,
						fahr_grade_id:
							this.jobTemplateGrads
								?.find(({ _id }) => _id === this.formGroup?.value[label || ''])
								?.fahr_grade_id.toString() || '',
					})
					.subscribe(() => {
						this.saveItem();
					});
			} else {
				this.saveItem();
			}
		}
	}

	prepareAdditionalData(): any[] {
		const formattedResponse: any[] = [];
		(this.formGroup?.get('additional_data') as FormArray)
			?.getRawValue()?.[0]
			.fields.forEach((field: { [key in string]: any }) => {
				this.profileSchemaService.formatFieldResponse({ formattedResponse, field });
			});
		return formattedResponse;
	}

	saveItem(
		extraPayload: any = {},
		signatureDetails?: SignatureData,
		dynamicModal?: NgbModalRef,
		signatureModal?: NgbModalRef,
	): void {
		const answer = this.getInputDefinitionAnswers();
		if (signatureDetails) {
			answer[0] = { ...answer[0], ...signatureDetails };
		}
		const { hospital, referrersFormArray } = this.formGroup?.getRawValue() || {};
		this.isLoading = true;
		if (dynamicModal) {
			dynamicModal.componentInstance.isLoading = true;
		}
		const additionalData = this.prepareAdditionalData();
		const updateChecklistItemPayload = {
			stage_id: this.currentStage._id,
			category_id: this.currentCategory._id,
			checklist_id: this.item._id,
			checked: false,
			file: '',
			...(this.item.input_definition && {
				input_definition: {
					...this.item.input_definition,
					answer,
				},
			}),
			...extraPayload,
			hospital,
			additional_data: additionalData || [],
			reference_check: referrersFormArray || [],
		};
		// multiple or single choice and comment exists send comment
		const typeInputDefinition = this.item.input_definition?.type || '';
		const allowTypesToAddComment = [
			INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			INPUT_BUILDER_TYPES.SINGLE_CHOICES,
			INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		].includes(typeInputDefinition);
		if (updateChecklistItemPayload.input_definition && allowTypesToAddComment) {
			const commentControl = this.formGroup?.get(this.checklistItemInputDefinition?.label + '_comment');
			updateChecklistItemPayload.input_definition.comment = commentControl?.value || '';
		}
		this.checklistAction.updateChecklistItemValue(this.application._id, updateChecklistItemPayload).subscribe(
			() => {
				this.toastService.show(this.translateService.instant('talent_acquisition.action_done_successfully'), {
					classname: 'bg-success text-light',
				});
				this.checklistItemUpdated.emit();
				const inputDefinition = this.item.input_definition;
				if (inputDefinition?.is_joining_date || inputDefinition?.is_joining_date_time) {
					this.initializeDateInput({ selectedDate: this.formGroup?.value?.[inputDefinition.label] });
				}
				dynamicModal?.close();
				signatureModal?.close();
			},
			() => {
				this.isLoading = false;

				if (dynamicModal) {
					dynamicModal.componentInstance.isLoading = false;
				}
				this.ref.detectChanges();
			},
		);
	}

	getInputDefinitionAnswers(): any[] {
		if (this.item.input_definition?.type === DYNAMIC_DOCUMENT) {
			return this.item.input_definition.answer || [];
		}
		const formValues = this.formGroup?.value;
		if (this.item.input_definition?.type === INPUT_BUILDER_TYPES.MULTIPLE_CHOICES) {
			return formValues[this.item.input_definition.label];
		}
		if (
			this.item.input_definition?.type === INPUT_BUILDER_TYPES.DROPDOWN_VALUES &&
			(this.item.input_definition?.dropdown_values_key === DROPDOWN_VALUES.CITIES ||
				this.item.input_definition?.dropdown_values_key === DROPDOWN_VALUES.UNIVERSITIES)
		) {
			// save selected country + city
			return [
				(formValues.countryForCityOrUniversity || '') +
					',' +
					(formValues[this.item.input_definition.label] || ''),
			];
		}

		if (this.item.input_definition?.is_joining_date_time) {
			const { label } = this.item.input_definition;
			return this.generateJoiningDateTimePayload({ formValue: this.formGroup?.value, label }) ?? [];
		}

		return [formValues[this.item.input_definition?.label || '']];
	}

	useVisa(visaId: string, applicationId: string): void {
		if (visaId) {
			this.checklistAction.useVisa(visaId, applicationId).subscribe(() => {
				this.saveItem();
			});
		}
	}

	openVisaDetailsModal(visa: VisaManagementItemGetModel): void {
		const modal = this.modalService.open(VisaDetailsComponent, { centered: true });
		modal.componentInstance.visa = visa;
		modal.result
			.then(
				() => {},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	private isSignatureRequiredForUser(): boolean {
		if (!this.item.input_definition?.add_signature) {
			return false;
		}
		const { incharge_levels: inchargeLevels = [] } = this.item || {};
		const lastIncharge = inchargeLevels?.[inchargeLevels?.length - 1];
		const lastStatus = lastIncharge?.status;
		const roles = this.mapUserTypeToIncharge();
		const { PENDING, COMPLETED } = CHECKLIST_INCHARGE_STATUS;

		const isUserInCharge = lastIncharge?.incharge?.some(i => roles.some(r => r.toLowerCase() === i.toLowerCase()));

		return (
			!!lastIncharge &&
			(isUserInCharge || this.isSuperAdmin) &&
			// If there's only one incharge level, the backend doesn't return a status for it
			// So we treat it as eligible without checking status
			(inchargeLevels?.length === 1 || [PENDING, COMPLETED].includes(lastStatus || ''))
		);
	}

	openDynamicDocumentModal(): void {
		const modal = this.modalService.open(DynamicDocumentModalComponent, { size: 'xl' });
		modal.componentInstance.readOnly = !this.isEnabledChecklistItem();
		modal.componentInstance.application = this.application;
		modal.componentInstance.checkListItem = this.item;
		modal.componentInstance.currentStage = this.currentStage;
		modal.componentInstance.hospital = this.itemValue?.hospital;
		modal.componentInstance.addSignature = this.isSignatureRequiredForUser();
		modal.componentInstance.formSubmitted.subscribe({
			next: (result: {
				answer: any;
				document_content?: string;
				signatureData?: SignatureData;
				signatureModal?: NgbModalRef;
			}) => {
				if (this.item.input_definition) {
					const { answer, document_content, signatureData } = result;
					this.item.input_definition.answer = answer;
					this.saveItem({ document_content }, signatureData, modal, result.signatureModal);
					if (document_content) {
						this.documentUpdated.emit({ count: 1, type: 'updateCounter' });
					}
				}
			},
		});
	}

	loadBayanatiGradOptions(): void {
		if (this.jobPost?.job_template) {
			this.templateService.getTemplate(this.jobPost.job_template._id).subscribe((template: JobTemplate) => {
				if (this.item.input_definition) {
					this.item.input_definition.options = template.job_degrees?.map(jobDegree => {
						return {
							_id: jobDegree._id,
							option:
								this.currentUserService.getCurrentLanguage() === LANGUAGE.AR
									? jobDegree.ar_name
									: jobDegree.name,
							with_comment: false,
						};
					});
					this.jobTemplateGrads = template.job_degrees?.slice() || [];
				}
				if (!this.item.input_definition?.options?.length) {
					this.bayanatiGradeAvailable = false;
				} else {
					this.bayanatiGradeAvailable = true;
				}
				this.prepareBayanatiGradeDropdown();
			});
		} else {
			this.bayanatiGradeAvailable = false;
			this.prepareBayanatiGradeDropdown();
		}
	}

	prepareBayanatiGradeDropdown(): void {
		if (this.item.input_definition) {
			this.checklistItemInputDefinition = { ...this.item.input_definition };
			this.checklistItemInputDefinition.type = INPUT_BUILDER_TYPES.DROPDOWN_LIST;
			this.checklistItemInputDefinition.config = {
				...(this.checklistItemInputDefinition.config || {}),
				appendToRelativeWrapper: true,
			};
		}
		this.checkIfChecklistRequired();
		this.ref.detectChanges();
	}

	getCreatedByFromLatestAction(): string {
		return this.itemValue?.actions?.[0]?.created_by?.name || '';
	}

	getCreatedAtFromLatestAction(): string {
		return this.itemValue?.actions?.[0]?.created_by.at || '';
	}

	showApprovers() {
		const modal = this.modalService.open(ChecklistItemApproversModalComponent, { centered: true });
		modal.componentInstance.approvers = this.item.can_confirm || [];
		modal.componentInstance.recruiters = this.jobPost?.basic_details?.recruiters || [];
		modal.componentInstance.hiringManagers = this.jobPost?.basic_details?.hiring_managers || [];
	}

	openReasonModal(): void {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.isSubmitButtonShown = false;
		modalReference.componentInstance.header = 'talent_acquisition.reason_v2';
		modalReference.componentInstance.body = this.getReason();
	}

	openShareChecklistItemModal(): void {
		const modalRef = this.modalService.open(ModalComponent);
		modalRef.componentInstance.header = 'talent_acquisition.share_item_with_in_charge';
		modalRef.componentInstance.type = MODAL_TYPES.FORM;
		modalRef.componentInstance.submitLabel = 'talent_acquisition.share';
		modalRef.componentInstance.confirmationType = 'submit';
		modalRef.componentInstance.inputs = [
			{
				key: 'incharge',
				label: 'talent_acquisition.select_in_charge_users',
				options: this.checklistItemService.getShareInchargeOptions({ checklistItem: this.item }),
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				config: {
					multiple: true,
					appendToRelativeWrapper: true,
				},
				validations: {
					exists: true,
				},
			},
		] as DynamicInput[];
		modalRef.result
			.then(({ incharge }: { incharge: string[] }) => {
				this.checklistItemService
					.shareChecklistItem({
						id: this.application._id,
						incharge,
						stage_id: this.currentStage._id,
						category_id: this.currentCategory._id,
						checklist_id: this.item._id,
					})
					.subscribe(() => {
						this.checklistItemUpdated.emit();
						this.toastService.showToastMessage({
							message: this.translateService.instant(
								'talent_acquisition.checklist_item_shared_successfully',
							),
						});
					});
			})
			.catch(() => {});
	}

	generateJoiningDateTimePayload({
		formValue,
		label,
	}: {
		formValue: {
			year?: number;
			month?: number;
			day?: number;
			hour?: string;
			minute?: string;
			[key: string]: unknown;
		};
		label: string;
	}): {
		year: number;
		month: number;
		day: number;
		hour: number;
		minute: number;
		second: number;
	}[] {
		const date = formValue[label as keyof typeof formValue];
		const time = formValue[`${label}_time`] as { hour: string; minute: string };

		const { year, month, day } = (date as { year?: number; month?: number; day?: number }) || {};
		const { hour: hourStr, minute: minuteStr } = time || {};

		const hour = Number(hourStr);
		const minute = Number(minuteStr);

		return [
			{
				year: year ?? 0,
				month: month ?? 0,
				day: day ?? 0,
				hour,
				minute,
				// 'second: 0' is to ensure consistency with the time model used in the TimePickerComponent
				// Setting 'second' to 0 avoids undefined behavior and ensures valid payload structure on submission.
				second: 0,
			},
		];
	}

	editInchargeUsers(): void {
		const modalConfig = {
			checklistItem: this.item,
			category_id: this.currentCategory._id,
			jobApplicationId: this.application._id,
			stage_id: this.currentStage._id,
			onSubmit: () => this.checklistItemUpdated.emit(),
		};
		this.checklistItemService.openEditInchargeModal(modalConfig);
	}

	referenceFormSaved(): void {
		this.toastService.show(this.translateService.instant('talent_acquisition.action_done_successfully'), {
			classname: 'bg-success text-light',
		});
		this.checklistItemUpdated.emit();
	}
}
