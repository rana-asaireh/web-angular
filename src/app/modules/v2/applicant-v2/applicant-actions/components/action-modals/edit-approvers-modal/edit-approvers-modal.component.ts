import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, FIXED_ROLES } from '@shared/constants/roles';
import { Option } from '@shared/models/dynamic-input.model';
import { Approver, CheckListItem, SendByEmail, Stage } from '@shared/models/stages.model';
import { UsersService } from '@modules/admin/users/services/users.service';
import { UsersList } from '@shared/models/user.model';
import {
	EditApprovalsModalResultData,
	EditApprovalsModalFormCategory,
	EditApprovalsModalFormCheckList,
	EditApprovalsModalPayloadCategory,
	EditApprovalsModalPayloadItem,
} from './edit-approvers-modal.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-edit-approvers-modal',
	templateUrl: './edit-approvers-modal.component.html',
	styleUrls: ['./edit-approvers-modal.component.scss'],
})
export class EditApproversModalComponent implements OnInit {
	@Input() stage!: Stage;
	@Input() applicantIds: string[] = [];
	@Input() loading = false;
	@Output() formSubmitted = new EventEmitter<EditApprovalsModalResultData>();
	form!: FormGroup;
	isFormInitalized = false;
	officerOptions: Option[] = [];
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.update_approvers_notify_users',
		withPadding: false,
	};
	constructor(
		private fb: FormBuilder,
		private usersService: UsersService,
		public activeModal: NgbActiveModal,
		private currentUserService: CurrentUserService,
		private stagesBuilderService: StagesBuilderService,
		private toastService: ToastService,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.loadOfficers();
	}

	initForm(): void {
		this.form = this.fb.group({
			categories: this.fb.array(this.stage?.categories?.map(() => this.fb.group({})) || []),
		});
	}

	get categoriesFormArray(): FormArray {
		return this.form.get('categories') as FormArray;
	}

	getCategoryFormGroup({ categoryIndex }: { categoryIndex: number }): FormGroup {
		return this.categoriesFormArray?.at(categoryIndex) as FormGroup;
	}

	loadOfficers(): void {
		this.usersService
			.getUsersList({ role_key: FIXED_ROLES.officer.key, limit: 1000 })
			.subscribe((res: UsersList) => {
				const newOfficerOptions = this.usersService.mapUsersToOptions(res?.docs || []);
				this.officerOptions = newOfficerOptions;
				this.initForm();
				this.isFormInitalized = true;
			});
	}

	onSubmit(): void {
		this.form.markAllAsTouched();
		if (this.form.invalid) {
			if (this.checkIfErrorComesFromOfficerApprovers()) {
				this.toastService.showToastMessage({
					message: this.translateService.instant(
						'talent_acquisition.please_select_an_onboarding_officer_to_proceed',
					),
					isWarning: true,
				});
			}
			return;
		}
		const formValue = this.form.getRawValue();
		const categories = this.mapCategories({ formCategories: formValue.categories });
		const payload = {
			categories,
			applications: this.applicantIds,
		};
		this.formSubmitted.emit(payload);
	}

	checkIfErrorComesFromOfficerApprovers(): boolean {
		const categories = this.form?.get('categories') as FormArray;
		return (
			categories?.controls?.some(category => {
				const checkLists = category?.get('checkLists') as FormArray;
				return checkLists?.controls?.some(checkList => {
					const approversList = checkList?.get('approversList') as FormArray;
					return approversList?.controls?.some(approver => {
						const officerApprovers = approver?.get('officer_approvers');
						return officerApprovers?.invalid;
					});
				});
			}) || false
		);
	}

	mapCategories({
		formCategories,
	}: {
		formCategories: EditApprovalsModalFormCategory[];
	}): EditApprovalsModalPayloadCategory[] {
		return formCategories.map(({ checkLists }, categoryIndex) => {
			const originalCategory = this.stage?.categories?.[categoryIndex];
			const items = this.mapCategoryItems({ checkLists, originalCheckListItem: originalCategory?.check_list });

			return {
				category_id: originalCategory?._id,
				items,
			};
		});
	}

	private mapCategoryItems({
		checkLists,
		originalCheckListItem,
	}: {
		checkLists: EditApprovalsModalFormCheckList[];
		originalCheckListItem?: CheckListItem[];
	}): EditApprovalsModalPayloadItem[] {
		return checkLists.map((approversList: EditApprovalsModalFormCheckList, checkListIndex) => {
			const currentCheckList = approversList || ({} as EditApprovalsModalFormCheckList);
			const canConfirm = this.mapApproversList({ approversList: currentCheckList?.approversList });
			const checklistItem = originalCheckListItem?.[checkListIndex];
			let sendByEmailPayload: SendByEmail | undefined;
			const canUpdateApprovers = this.currentUserService.hasPermission(
				ADMIN_ROLES.JOB_POST_UPDATE_APPROVERS_ON_ONBOARDING_STAGE,
			);
			if (canUpdateApprovers && currentCheckList?.notify_users) {
				sendByEmailPayload = this.buildSendByEmailPayload({ formCheckList: currentCheckList });
			}
			return {
				item_id: checklistItem?._id,
				can_confirm: canConfirm,
				...(canUpdateApprovers &&
					currentCheckList?.notify_users && {
						send_by_email: sendByEmailPayload,
					}),
			};
		});
	}

	private mapApproversList({ approversList }: { approversList: Approver[] }): Approver[] {
		return approversList?.map(
			approver =>
				({
					approvers: approver?.approvers || [],
					officer_approvers: approver?.officer_approvers || [],
				} as Approver),
		);
	}

	buildSendByEmailPayload({
		formCheckList,
	}: {
		formCheckList: EditApprovalsModalFormCheckList;
	}): SendByEmail | undefined {
		let roles: string[] = [];
		let emails: string[] = [];
		const sendByEmailFormValues = formCheckList?.send_by_email_values;
		const sendByEmail: string[] = Array.isArray(sendByEmailFormValues)
			? sendByEmailFormValues.filter(Boolean)
			: sendByEmailFormValues
			? [sendByEmailFormValues].filter(Boolean)
			: [];
		({ roles, emails } = this.stagesBuilderService.splitRolesAndEmails({
			values: sendByEmail,
		}));
		const customEmail: string | null = Array.isArray(formCheckList?.send_by_email_template)
			? formCheckList.send_by_email_template[0] ?? null
			: formCheckList?.send_by_email_template ?? null;
		const officerIds: string[] = formCheckList?.send_by_email_officers || [];
		return {
			send_attachment: !!formCheckList?.send_attachment,
			roles,
			emails,
			custom_email: customEmail,
			...(officerIds.length && { officer_ids: officerIds }),
		};
	}
}
