import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { UserGroupRole, UserGroupItem, UserGroup } from '@shared/models/user.model';
import { UserGroupService } from '../user-group.service';
import { Observable } from 'rxjs';

@Component({
	selector: 'hyr-user-group-modal',
	templateUrl: './user-group-modal.component.html',
	styleUrls: ['./user-group-modal.component.scss'],
})
export class UserGroupModalComponent implements OnInit {
	@Input() group?: UserGroup;
	formGroup: FormGroup = new FormGroup({});
	modalSchema: ModalWrapper = {};
	groupNameInput!: DynamicInput;
	roleInput!: DynamicInput;
	usersInput!: DynamicInput;
	loading = false;

	roles: UserGroupRole[] = [];
	allUsers: UserGroupItem[] = [];
	filteredUsers: UserGroupItem[] = [];

	constructor(
		public modal: NgbActiveModal,
		private userGroupService: UserGroupService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.initInputs();
		this.initModalSchema();
		this.loadRoles();
		if (this.group?.role) {
			this.loadUsers({ roleId: this.group.role?._id });
		}
	}

	initInputs(): void {
		this.groupNameInput = {
			key: 'name',
			answer: this.group ? [this.group.name] : [],
			label: 'settings.admin.users_group.group_name',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			placeholder: 'others.enter_v2',
			validations: { exists: true },
		};
		this.roleInput = {
			key: 'role',
			answer: this.group?.role ? [this.group.role._id] : [],
			label: 'settings.admin.users_group.role',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.roles,
			placeholder: 'others.select',
			config: { isSearchable: true, appendToRelativeWrapper: true, dropdownPosition: 'auto' },
			validations: { exists: true },
		};
		this.usersInput = {
			key: 'admins',
			answer: this.group?.admins ? this.group?.admins?.map(({ _id }) => _id) : [],
			label: 'settings.admin.users_group.users_in_group',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: [],
			placeholder: 'others.select',
			config: {
				multiple: true,
				isSearchable: true,
				currentOption: this.group?.admins?.map(({ _id, full_name }) => {
					return { key: _id, value: full_name };
				}),
				appendToRelativeWrapper: true,
				dropdownPosition: 'auto',
			},
			validations: { exists: true },
		};
	}

	initModalSchema(): void {
		this.modalSchema = {
			title: this.group ? 'settings.admin.users_group.update_group' : 'settings.admin.users_group.create_new',
			submitLabel: this.group ? 'others.update' : 'others.create',
		};
	}

	loadRoles(): void {
		this.userGroupService.getRoles().subscribe(roles => {
			this.roleInput = { ...this.roleInput, options: roles };
		});
	}

	loadUsers({ roleId }: { roleId: string }): void {
		this.userGroupService.getUsers({ roles: roleId }).subscribe(users => {
			this.usersInput = { ...this.usersInput, options: users };
		});
	}

	updateUsersInput(): void {
		this.usersInput = {
			...this.usersInput,
			answer: undefined,
			options: this.filteredUsers,
		};
	}

	onRoleDropdownChange({ value }: { value: string }): void {
		if (value) {
			this.userGroupService.getUsers({ roles: value }).subscribe(users => {
				this.filteredUsers = users;
				this.updateUsersInput();
				this.formGroup.get('admins')?.setValue([]);
			});
		} else {
			this.filteredUsers = [];
			this.updateUsersInput();
			this.formGroup.get('admins')?.patchValue(undefined);
		}
	}

	onUserSearch({ term }: { term: string }): void {
		const selectedRole = this.formGroup.get('role')?.value;
		if (selectedRole) {
			this.userGroupService.getUsers({ roles: selectedRole, name: term }).subscribe(users => {
				this.filteredUsers = users;
				this.updateUsersInput();
			});
		}
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (!this.formGroup.valid) {
			return;
		}
		this.loading = true;
		const groupData = this.formGroup.value;
		let subscription: Observable<UserGroup>;
		let message: string;
		if (this.group) {
			// Update
			message = 'settings.admin.users_group.update_success';
			subscription = this.userGroupService.updateUserGroup({ groupId: this.group._id, groupData });
		} else {
			// Create
			message = 'settings.admin.users_group.create_success';
			subscription = this.userGroupService.createUserGroup({ groupData });
		}
		subscription.subscribe({
			next: result => {
				this.toastService.showToastMessage({ message });
				this.modal.close(result);
			},
			error: () => {
				this.loading = false;
			},
		});
	}

	onClose(): void {
		this.modal.dismiss();
	}
}
