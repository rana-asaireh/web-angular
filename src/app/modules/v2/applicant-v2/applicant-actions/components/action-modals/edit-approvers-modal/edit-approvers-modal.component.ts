import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FIXED_ROLES } from '@shared/constants/roles';
import { Option } from '@shared/models/dynamic-input.model';
import { Approver, CheckListItem, Stage } from '@shared/models/stages.model';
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
import { AlertTemplatesService } from '@modules/admin/alert-templates/service/alert-templates.service';
import { AlertTemplate, AlertTemplatesResponse } from '@shared/models/templates';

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
	customEmailOptions: Option[] = [];
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.update_approvers',
		withPadding: false,
	};
	constructor(
		private fb: FormBuilder,
		private usersService: UsersService,
		private alertTemplatesService: AlertTemplatesService,
		public activeModal: NgbActiveModal,
	) {}

	ngOnInit(): void {
		this.loadCustomEmails();
		this.loadOfficers();
	}

	loadCustomEmails(): void {
		this.alertTemplatesService.getCustomEmails().subscribe((customEmails: AlertTemplatesResponse) => {
			this.customEmailOptions =
				customEmails?.docs?.map(
					(email: AlertTemplate): Option => ({
						_id: email._id,
						option: email.name,
					}),
				) || [];
		});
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
			const sendByEmailPayload = this.buildSendByEmailPayload({ formCheckList: currentCheckList });
			return {
				item_id: checklistItem?._id,
				can_confirm: canConfirm,
				...(sendByEmailPayload && {
					send_by_email: sendByEmailPayload,
				}),
			};
		});
	}

	private mapApproversList({ approversList }: { approversList?: Approver[] }): Approver[] {
		return (approversList || []).map(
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
	}): CheckListItem['send_by_email'] | undefined {
		const dynamicDocEmails = this.normalizeDynamicDocEmails(formCheckList?.dynamic_doc_emails);
		const { roles, emails } = this.splitRolesAndEmails(dynamicDocEmails);
		const customEmail = this.normalizeCustomEmailValue(formCheckList?.send_by_email_template);
		return {
			send_attachment: !!formCheckList?.send_attachment,
			roles,
			emails,
			custom_email: customEmail,
		};
	}

	private splitRolesAndEmails(values: string[] = []): { roles: string[]; emails: string[] } {
		const fixedRoleKeys = new Set([
			...Object.keys(FIXED_ROLES),
			...Object.values(FIXED_ROLES).map(role => role.key),
		]);
		return values.reduce(
			(acc, value) => {
				if (fixedRoleKeys.has(value)) {
					acc.roles.push(value);
				} else {
					acc.emails.push(value);
				}
				return acc;
			},
			{ roles: [] as string[], emails: [] as string[] },
		);
	}

	private normalizeCustomEmailValue(value?: string | string[] | null): string | null {
		if (Array.isArray(value)) {
			return value[0] ?? null;
		}
		return value ?? null;
	}

	private normalizeDynamicDocEmails(values?: string[] | string | null): string[] {
		if (Array.isArray(values)) {
			return values.filter(Boolean);
		}
		return values ? [values] : [];
	}
}
