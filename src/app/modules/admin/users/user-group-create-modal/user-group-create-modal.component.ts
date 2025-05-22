import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { UserGroupRole, UserGroupItem } from '@shared/models/user.model';
import { UserGroupService } from '../user-group.service';

@Component({
	selector: 'hyr-user-group-create-modal',
	templateUrl: './user-group-create-modal.component.html',
	styleUrls: ['./user-group-create-modal.component.scss'],
})
export class UserGroupCreateModalComponent implements OnInit {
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
		this.initializeInputs();
		this.initializeModalSchema();
		this.loadData();
		this.setupRoleChangeListener();
	}

	loadData(): void {
		// Load roles
		this.userGroupService.getRoles().subscribe(roles => {
			this.roles = roles;
			this.roleInput = {
				...this.roleInput,
				options: this.roles,
			};
			// Initialize the role form control if it doesn't exist
			if (!this.formGroup.get('role')) {
				this.formGroup.addControl('role', new FormControl(null));
			}
		});

		// Load all users initially
		this.userGroupService.getUsers({}).subscribe(users => {
			this.allUsers = users;
			this.filteredUsers = users;
			this.updateUsersInput();
		});
	}

	updateUsersInput(): void {
		this.usersInput = {
			...this.usersInput,
			options: this.filteredUsers,
			key: 'users_' + Date.now(),
		};
	}

	setupRoleChangeListener(): void {
		const roleControl = this.formGroup.get('role');
		if (!roleControl) {
			return;
		}

		roleControl.valueChanges.subscribe(role => {
			// Get the role ID from the selected role
			const roleId = role?._id || role;

			if (roleId) {
				this.userGroupService.getUsers({ roles: roleId }).subscribe(users => {
					this.filteredUsers = users;
					this.updateUsersInput();
					this.formGroup.get('users')?.setValue([]);
				});
			} else {
				// If no role is selected, show all users
				this.filteredUsers = this.allUsers;
				this.updateUsersInput();
				this.formGroup.get('users')?.setValue([]);
			}
		});
	}

	initializeInputs(): void {
		this.groupNameInput = {
			key: 'groupName',
			label: 'settings.admin.users_group.group_name',
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			placeholder: 'others.enter_v2',
		};

		this.roleInput = {
			key: 'role',
			label: 'settings.admin.users_group.role',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.roles,
			placeholder: 'others.select',
			config: {
				isSearchable: true,
			},
		};

		this.usersInput = {
			key: 'users',
			label: 'settings.admin.users_group.users_in_group',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.allUsers,
			placeholder: 'others.select',
			config: { multiple: true, isSearchable: true },
		};

		// Initialize form controls with proper FormControl instead of FormGroup
		this.formGroup.addControl('groupName', new FormControl(''));
		this.formGroup.addControl('role', new FormControl(null));
		this.formGroup.addControl('users', new FormControl([]));
	}

	onUserSearch({ term }: { term: string }): void {
		const selectedRole = this.formGroup.get('role')?.value;

		// Get the role ID from the selected role
		const roleId = selectedRole?._id || selectedRole;

		if (roleId) {
			this.userGroupService.getUsers({ roles: roleId, name: term }).subscribe(users => {
				this.filteredUsers = users;
				this.updateUsersInput();
			});
		} else {
			this.userGroupService.getUsers({ name: term }).subscribe(users => {
				this.filteredUsers = users;
				this.updateUsersInput();
			});
		}
	}

	initializeModalSchema(): void {
		this.modalSchema = {
			title: 'settings.admin.users_group.create_new',
			submitLabel: 'others.create',
		};
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.loading = true;
			const formValue = this.formGroup.value;
			// Ensure we're sending the correct group name
			const groupData = {
				...formValue,
				groupName: typeof formValue.groupName === 'object' ? formValue.groupName.value : formValue.groupName,
			};
			this.userGroupService.createUserGroup({ groupData }).subscribe({
				next: result => {
					this.toastService.showToastMessage({
						message: 'settings.admin.users_group.create_success',
					});
					this.modal.close(result);
				},
				error: () => {
					this.toastService.showToastMessage({
						message: 'settings.admin.users_group.create_error',
						isWarning: true,
					});
					this.loading = false;
				},
			});
		}
	}

	onClose(): void {
		this.modal.dismiss();
	}
}
