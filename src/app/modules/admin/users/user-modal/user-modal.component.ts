import { combineLatest } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { UsersService } from '../services/users.service';
import { Role, User } from '@shared/models/user.model';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { OrgStructureService } from '../../org-structure/service/org-structure.service';
import { OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';
import { ToastService } from '@shared/services/toast/toast.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FIXED_ROLES } from '@shared/constants/roles';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { getFieldTranslationPipe } from '@shared/pipes/get-field-translation.pipe';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
type actionType = 'edit' | 'create';

@Component({
	selector: 'hyr-user-modal',
	templateUrl: './user-modal.component.html',
	styleUrls: ['./user-modal.component.scss'],
})
export class UserModalComponent implements OnInit {
	@Input() userId = '';
	@Input() isGrantedUsersListType = false;
	@Input() websiteSettings!: WebsiteSettings;
	action: actionType = 'create';
	loading = false;
	errors: any = [];
	hiringManagerId?: string;
	public form: FormGroup = new FormGroup({});
	formData = { roles: [], phone_number: '' };
	isInternalDataHubEnabled = false;
	isInternalCandidate = false;
	convertToAdminInput: DynamicInput = {
		key: 'convert_internal_candidate',
		label: 'settings.admin.users.convert_to_admin',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: { hideTopLabel: true, removeControllerOnDestroy: true },
	};
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		type: 'text',
		label: 'others.input.label.first_name',
		placeholder: 'others.enter_v2',
		validation: { required: true },
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		type: 'text',
		label: 'others.input.label.last_name',
		placeholder: 'others.enter_v2',

		validation: { required: true },
	});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'others.input.label.email',
		placeholder: 'others.enter_v2',

		validation: { required: true },
		config: {
			isDisabled: false,
		},
	});
	employeeNumber: DynamicInput = {
		key: 'employee_number',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'settings.admin.users.employee_number',
		placeholder: 'others.enter_v2',
	};
	mobileNumber: InputBase<string> = new PhoneInput({
		key: 'phone_number',
		type: 'phone-input',
		label: 'others.input.label.mobile',
		value: '',
	});

	roles: InputBase<string> = new Dropdown({
		key: 'roles',
		type: 'text',
		label: 'others.input.label.role_id',
		placeholder: 'others.select',

		config: {
			multiple: true,
			isSearchable: true,
			appendToRelativeWrapper: true,
			dropdownPosition: 'auto',
		},
		validation: { required: true },
	});
	orgStructures: InputBase<string> = new Dropdown({
		key: 'admin_org_structures',
		type: 'text',
		label: 'settings.admin.users.org_structure',
		placeholder: 'others.select',
		config: {
			multiple: true,
			isSearchable: true,
			appendToRelativeWrapper: true,
			dropdownPosition: 'auto',
		},
		options: [],
	});
	canRequestJob: DynamicInput = {
		key: 'can_request_job',
		label: 'settings.admin.users.can_request_job',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
		value: true,
	};
	canReceiveApplicant: DynamicInput = {
		key: 'can_receive_applicant',
		label: 'settings.admin.users.can_receive_applicant',
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			isSwitch: true,
			hideTopLabel: true,
		},
		value: true,
	};
	jobTitle: DynamicInput = {
		key: 'job_title',
		label: 'settings.job_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};
	modalSchema!: ModalWrapper;
	isSiteManager = false;

	delegationFeature: DynamicInput = {
		key: 'is_delegated',
		label: 'settings.admin.delegate',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	userData?: User;
	delegateUserFormGroup: FormGroup = new FormGroup({});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		public translateService: TranslateService,
		public route: ActivatedRoute,
		public userService: UsersService,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private orgStructureService: OrgStructureService,
		private toastService: ToastService,
		public activeModal: NgbActiveModal,
		private getFieldTranslation: getFieldTranslationPipe,
	) {}

	ngOnInit(): void {
		this.action = this.userId ? 'edit' : 'create';
		this.isSiteManager = this.currentUserService.isSiteManager();
		this.loadData(this.userId || undefined);
		this.modalSchema = {
			title: this.userId ? 'settings.update_user_details' : 'settings.create_new_user',
			submitLabel: this.userId ? 'others.update' : 'others.create',
			type: 'submit',
			withPadding: false,
		};
	}
	loadData(id?: string): void {
		const rolesServiceCall = this.userService.getRolesList();
		const orgStructuresCall = this.orgStructureService.getAll();
		const hiringManagerCall = this.userService.getRolesList(FIXED_ROLES.hiring_manager.name);
		if (id) {
			const dropdownLoaders = [this.userService.getUserData(id), rolesServiceCall, hiringManagerCall];
			if (!this.isSiteManager) {
				dropdownLoaders.push(orgStructuresCall);
			}
			combineLatest(dropdownLoaders).subscribe(([userData, roles, hiringManagerRoles, orgStructures]) => {
				this.userData = userData;
				this.hiringManagerId = (hiringManagerRoles.docs as Role[]).find(role => role.fixed)?._id;
				const rolesList: Role[] = roles.docs;
				const cleanUserRoles = userData.roles.filter(
					(userRole: Role) => rolesList.findIndex((role: Role) => role._id === userRole._id) === -1,
				);
				// merge user roles with first page roles
				this.setRolesOptions(rolesList.concat(cleanUserRoles));
				if (orgStructures) {
					this.setOrgStructuresOptions(orgStructures.docs);
				}
				this.generateInputs();
				if (this.email.config) {
					this.email.config.isDisabled = true;
				}
				this.setUserData(userData);
			});
		} else {
			const dropdownLoaders = [rolesServiceCall, hiringManagerCall];
			if (!this.isSiteManager) {
				dropdownLoaders.push(orgStructuresCall);
			}
			combineLatest(dropdownLoaders).subscribe(([roles, hiringManagerRoles, orgStructures]) => {
				this.hiringManagerId = (hiringManagerRoles.docs as Role[]).find(role => role.fixed)?._id;
				this.setRolesOptions(roles.docs);
				if (orgStructures) {
					this.setOrgStructuresOptions(orgStructures.docs);
				}
				this.generateInputs();
			});
		}
	}

	generateInputs(): void {
		this.form = this.inputsGenerator.generateFormGroup([
			this.firstName,
			this.lastName,
			this.email,
			this.mobileNumber,
			this.roles,
		]);
		if (!this.isSiteManager) {
			this.form.addControl(this.orgStructures.key, this.inputsGenerator.generateFormControl(this.orgStructures));
		}
		this.ref.detectChanges();
	}

	onRoleSelectionChange(): void {
		const selectedRoles = this.selectedRoles.value || [];
		const isHiringManagerSelected = selectedRoles.includes(this.hiringManagerId);
		const canRequestJobKey = this.canRequestJob.key;
		const canReceiveApplicantKey = this.canReceiveApplicant.key;
		const canRequestJobControl = this.form.get(canRequestJobKey);
		const canReceiveApplicantControl = this.form.get(canReceiveApplicantKey);
		if (isHiringManagerSelected) {
			if (!canRequestJobControl) {
				this.form.patchValue(
					{
						[canRequestJobKey]: isHiringManagerSelected,
					},
					{ emitEvent: false },
				);
			}
			if (!canReceiveApplicantControl) {
				this.form.patchValue(
					{
						[canReceiveApplicantKey]: isHiringManagerSelected,
					},
					{ emitEvent: false },
				);
			}
		} else {
			if (canRequestJobControl) {
				this.form.removeControl(canRequestJobKey);
			}
			if (canReceiveApplicantControl) {
				this.form.removeControl(canReceiveApplicantKey);
			}
		}
	}
	get selectedRoles(): FormControl {
		return this.form.get('roles') as FormControl;
	}

	setRolesOptions(roles: Role[]): void {
		this.roles.options = roles.map((role: any) => {
			return {
				id: role._id,
				key: role._id,
				value: this.getFieldTranslation.transform(role),
			};
		});
	}

	setOrgStructuresOptions(orgStructures: OrgStructure[]): void {
		this.orgStructures.options = orgStructures.map((orgStructure: OrgStructure, index: number) => {
			return {
				id: index,
				key: orgStructure._id,
				value: this.getFieldTranslation.transform(orgStructure),
			};
		});
	}

	setUserData(user: User): void {
		this.form.patchValue({
			...user,
			roles: user.roles.map((role: Role) => role._id),
			admin_org_structures: user.admin_org_structures?.map((orgStructure: OrgStructure) => orgStructure._id),
		});
		this.ref.detectChanges();
		this.form.patchValue({
			[this.canRequestJob.key]: user.can_request_job,
			[this.canReceiveApplicant.key]: user.can_receive_applicant,
		});
		user.admin_org_structures?.forEach(orgStructure => {
			const orgStructureFoundedInOptions = this.orgStructures.options?.some(el => el.key === orgStructure._id);
			if (!orgStructureFoundedInOptions) {
				this.orgStructures.options?.push({
					id: this.orgStructures.options.length + 1,
					key: orgStructure._id,
					value: this.getFieldTranslation.transform(orgStructure),
				});
			}
		});
	}

	generateFormData(): void {
		const userFormValue = this.form.value;
		const is_delegated = !!userFormValue.is_delegated;
		const convertToAdminInputKey = this.convertToAdminInput.key;
		this.formData = {
			...userFormValue,
			is_delegated,
			...(is_delegated && {
				granted_roles: this.userService.generateUserDelegationPayload({
					delegateUserFormGroup: this.delegateUserFormGroup,
				}),
			}),
			[this.canReceiveApplicant.key]: this.form.getRawValue()[this.canReceiveApplicant.key],
			[this.canRequestJob.key]: this.form.getRawValue()[this.canRequestJob.key],
			[convertToAdminInputKey]: !!userFormValue?.[convertToAdminInputKey],
		};
	}

	markAllAsTouched({ is_delegated }: { is_delegated: boolean }): void {
		this.form.markAllAsTouched();
		if (is_delegated) {
			this.delegateUserFormGroup.markAllAsTouched();
		}
	}

	isValidForm({ is_delegated }: { is_delegated: boolean }): boolean {
		const isUserFormValid = this.form.valid;
		return is_delegated ? isUserFormValid && this.delegateUserFormGroup.valid : isUserFormValid;
	}

	onSubmit(): void {
		const { is_delegated } = this.form.value;
		this.markAllAsTouched({ is_delegated });
		if (!this.isValidForm({ is_delegated })) {
			return;
		}
		this.generateFormData();
		this.loading = true;
		if (this.action === 'create') {
			this.createUser();
		} else if (this.action === 'edit') {
			this.updateUser();
		}
	}

	createUser(): void {
		this.userService.createUser(this.formData).subscribe(
			() => {
				this.onSubmitSuccess({ message: 'settings.admin.users.create.user_created_success' });
			},
			() => {
				this.loading = false;
			},
		);
	}

	updateUser(): void {
		this.userService.updateUser(this.userId, this.formData).subscribe(
			(result: User) => {
				this.onSubmitSuccess({
					message: 'settings.admin.users.create.user_updated_success',
				});
				this.setUserData(result);
			},
			() => {
				this.loading = false;
			},
		);
	}

	onSubmitSuccess({ message }: { message: string }): void {
		this.activeModal.close({ isOnSubmitSuccess: true });
		this.toastService.show(this.translateService.instant(message), {
			classname: 'bg-success text-light',
		});
		this.loading = false;
	}

	rolesSearch(event: any): void {
		this.userService.getRolesList(event?.data?.term).subscribe((result: any) => {
			if (result.docs.length) {
				// generate dropdown options object of the search result
				const searchResultOptions: any[] = result.docs.map((role: any) => {
					return {
						id: role._id,
						key: role._id,
						value: this.getFieldTranslation.transform(role),
					};
				});

				// get dropdown options objects of the selected roles that aren't existed in the search result options array
				const selectedRolesOptions = this.roles.options?.filter(
					(option: any) =>
						this.selectedRoles.value?.findIndex((roleId: string) => option.key === roleId) > -1 &&
						searchResultOptions.findIndex((searchOption: any) => searchOption.key === option.key) === -1,
				);

				this.roles.options?.splice(
					0,
					this.roles.options?.length || 0,
					...(selectedRolesOptions?.concat(...(searchResultOptions || [])) || []),
				);
			}
		});
	}

	orgStructuresSearch(event: any): void {
		this.orgStructureService.getAll({ name: event?.data?.term }).subscribe((result: OrgStructureDocs) => {
			this.setOrgStructuresOptions(result.docs);
		});
	}

	ensureAtLeastOneSelected({ checkedKey, secondKey }: { checkedKey: string; secondKey: string }): void {
		const checkedControl = this.form.get(checkedKey);
		const secondControl = this.form.get(secondKey);

		if (!checkedControl?.value && !secondControl?.value) {
			secondControl?.setValue(true, { emitEvent: false });
		}
	}

	checkIfInternalCandidate({ email }: { email: string }): void {
		this.userService.checkIfInternalCandidate({ email }).subscribe(({ is_internal_candidate }) => {
			this.isInternalCandidate = is_internal_candidate;
		});
	}
}
