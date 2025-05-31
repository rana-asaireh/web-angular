import { Component, OnInit, Input } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { UserGroupRole, UserGroupItem, UserGroup, GroupUser } from '@shared/models/user.model';
import { UserGroupService } from '../user-group.service';

@Component({
	selector: 'hyr-user-group-create-modal',
	templateUrl: './user-group-create-modal.component.html',
	styleUrls: ['./user-group-create-modal.component.scss'],
})
export class UserGroupCreateModalComponent implements OnInit {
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
		this.loadRolesAndMaybePatch();
		this.setupRoleChangeListener();
	}

	initInputs(): void {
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
			config: { isSearchable: true },
		};
		this.usersInput = {
			key: 'users',
			label: 'settings.admin.users_group.users_in_group',
			type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
			options: this.allUsers,
			placeholder: 'others.select',
			config: { multiple: true, isSearchable: true },
		};
		this.formGroup.addControl('groupName', new FormControl(''));
		this.formGroup.addControl('role', new FormControl(null));
		this.formGroup.addControl('users', new FormControl([]));
	}

	initModalSchema(): void {
		this.modalSchema = {
			title: this.group ? 'settings.admin.users_group.update_group' : 'settings.admin.users_group.create_new',
			submitLabel: this.group ? 'others.update' : 'others.create',
		};
	}

	loadRolesAndMaybePatch(): void {
		this.userGroupService.getRoles().subscribe(roles => {
			this.roles = roles;
			this.roleInput = { ...this.roleInput, options: this.roles };
			if (!this.formGroup.get('role')) {
				this.formGroup.addControl('role', new FormControl(null));
			}
			if (this.group) {
				const roleId =
					typeof this.group.role === 'object' && this.group.role !== null
						? (this.group.role as UserGroupRole)._id
						: this.group.role;
				const selectedRole = this.roles.find(r => r._id === roleId) || roleId;
				this.formGroup.patchValue({ groupName: this.group.name, role: selectedRole });
				this.userGroupService.getUsers({ roles: roleId }).subscribe(users => {
					this.allUsers = users;
					this.filteredUsers = users;

					const admins: GroupUser[] = (this.group as { admins?: GroupUser[] })?.admins ?? [];
					const groupUsers: GroupUser[] = this.group?.users ?? [];
					const allGroupUsers: GroupUser[] = [...admins, ...groupUsers];

					allGroupUsers.forEach(groupUser => {
						const exists = this.filteredUsers.some(filteredUser => filteredUser._id === groupUser._id);
						if (!exists) {
							const label = groupUser.label || groupUser.full_name || '';
							this.filteredUsers.push({
								_id: groupUser._id,
								label,
								option: label,
								role: '',
							});
						}
					});

					this.updateUsersInput();

					const userIds = allGroupUsers.map(u => u._id);
					this.formGroup.patchValue({ users: userIds });
				});
			}
		});
		if (!this.group) {
			this.userGroupService.getUsers({}).subscribe(users => {
				this.allUsers = users;
				this.filteredUsers = users;
				this.updateUsersInput();
			});
		}
	}

	updateUsersInput(): void {
		this.usersInput = {
			...this.usersInput,
			options: this.filteredUsers,
			key: 'users',
		};
	}

	setupRoleChangeListener(): void {
		const roleControl = this.formGroup.get('role');
		if (!roleControl) {
			return;
		}
		roleControl.valueChanges.subscribe(role => {
			const roleId = role && typeof role === 'object' && '_id' in role ? role._id : role;
			if (roleId) {
				this.userGroupService.getUsers({ roles: roleId }).subscribe(users => {
					this.filteredUsers = users;
					this.updateUsersInput();
					this.formGroup.get('users')?.setValue([]);
				});
			} else {
				this.filteredUsers = this.allUsers;
				this.updateUsersInput();
				this.formGroup.get('users')?.setValue([]);
			}
		});
	}

	onUserSearch({ term }: { term: string }): void {
		const selectedRole = this.formGroup.get('role')?.value;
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

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.loading = true;
			const formValue = this.formGroup.value;
			let selectedUsers: UserGroupItem[] = [];
			if (formValue.users && typeof formValue.users[0] === 'string') {
				selectedUsers = this.filteredUsers.filter(user => formValue.users.includes(user._id));
			} else {
				selectedUsers = (formValue.users || []).filter((user: UserGroupItem) => user && user._id);
			}
			const groupData = {
				groupName: typeof formValue.groupName === 'object' ? formValue.groupName.value : formValue.groupName,
				role: formValue.role,
				users: selectedUsers,
			};

			if (this.group) {
				// Update
				this.userGroupService.updateUserGroup(this.group._id, groupData).subscribe({
					next: result => {
						this.toastService.showToastMessage({ message: 'settings.admin.users_group.update_success' });
						this.modal.close(result);
					},
					error: () => {
						this.toastService.showToastMessage({
							message: 'settings.admin.users_group.update_error',
							isWarning: true,
						});
						this.loading = false;
					},
				});
			} else {
				// Create
				this.userGroupService.createUserGroup({ groupData }).subscribe({
					next: result => {
						this.toastService.showToastMessage({ message: 'settings.admin.users_group.create_success' });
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
	}

	onClose(): void {
		this.modal.dismiss();
	}
}
