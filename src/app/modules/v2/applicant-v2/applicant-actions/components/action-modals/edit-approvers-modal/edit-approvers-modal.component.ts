import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FIXED_ROLES } from '@shared/constants/roles';
import { Option } from '@shared/models/dynamic-input.model';
import { Approver, CheckListItem, Stage, ActionCategory } from '@shared/models/stages.model';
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
	categoriesWithItems: ActionCategory[] = [];
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.update_approvers',
		withPadding: false,
	};
	constructor(private fb: FormBuilder, private usersService: UsersService, public activeModal: NgbActiveModal) {}

	ngOnInit(): void {
		this.filterCategoriesWithItems();
		this.loadOfficers();
	}
	filterCategoriesWithItems(): void {
		this.categoriesWithItems = this.stage?.categories?.filter(category => category.check_list?.length) || [];
	}

	initForm(): void {
		this.form = this.fb.group({
			categories: this.fb.array(this.categoriesWithItems.map(() => this.fb.group({})) || []),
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

	private mapCategories({
		formCategories,
	}: {
		formCategories: EditApprovalsModalFormCategory[];
	}): EditApprovalsModalPayloadCategory[] {
		return formCategories.map(({ checkLists }, categoryIndex) => {
			const originalCategory = this.categoriesWithItems[categoryIndex];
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
		return checkLists.map(({ approversList }: EditApprovalsModalFormCheckList, checkListIndex) => {
			const canConfirm = this.mapApproversList({ approversList });

			return {
				item_id: originalCheckListItem?.[checkListIndex]?._id,
				can_confirm: canConfirm,
			};
		});
	}

	private mapApproversList({ approversList }: { approversList: Approver[] }): Approver[] {
		return approversList.map(
			approver =>
				({
					approvers: approver.approvers || [],
					officer_approvers: approver.officer_approvers || [],
				} as Approver),
		);
	}
}
