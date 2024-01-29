import { combineLatest } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { UsersService } from '../services/users.service';
import { Role, User } from '@shared/models/user.model';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { upperCase } from '@shared/utilities/string';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { OrgStructureService } from '../../org-structure/service/org-structure.service';
import { OrgStructure, OrgStructureDocs } from '@shared/models/org-structure';
import { ToastService } from '@shared/services/toast/toast.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FIXED_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { LANGUAGE } from '@shared/constants/website-settings';
import { PaginationService } from '@shared/components/pagination/pagination.service';
type actionType = 'edit' | 'create';

@Component({
	selector: 'hyr-user-detail',
	templateUrl: './user-detail.component.html',
	styleUrls: ['./user-detail.component.scss'],
})
export class UserDetailComponent implements OnInit {
	userId = '';
	action: actionType = 'create';
	loading = false;
	errors: any = [];
	hiringManagerId?: string;
	public form: FormGroup = new FormGroup({});
	formData = { roles: [], phone_number: '' };
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		type: 'text',
		label: 'others.input.label.first_name',
		validation: { required: true },
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		type: 'text',
		label: 'others.input.label.last_name',
		validation: { required: true },
	});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'others.input.label.email',
		validation: { required: true },
		config: {
			isReadOnly: false,
		},
	});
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
		config: {
			multiple: true,
			isSearchable: true,
		},
		validation: { required: true },
	});
	orgStructures: InputBase<string> = new Dropdown({
		key: 'admin_org_structures',
		type: 'text',
		label: 'settings.admin.users.org_structure',
		placeholder: 'settings.admin.users.org_structure',
		config: {
			multiple: true,
			isSearchable: true,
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
		label: 'settings.admin.users.job_title',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
	};
	isSiteManager = false;
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public translateService: TranslateService,
		public route: ActivatedRoute,
		public userService: UsersService,
		private router: Router,
		private ref: ChangeDetectorRef,
		private currentUserService: CurrentUserService,
		private orgStructureService: OrgStructureService,
		private toastService: ToastService,
		private paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		const params = this.route.snapshot.paramMap;
		const id = params ? params.get('id') : null;
		this.userId = id || '';
		this.action = id ? 'edit' : 'create';
		this.isSiteManager = this.currentUserService.isSiteManager();
		this.loadData(id || undefined);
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
					this.email.config.isReadOnly = true;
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

	get selectedRoles(): FormControl {
		return this.form.get('roles') as FormControl;
	}

	setRolesOptions(roles: Role[]): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			roles.forEach((role: Role) => {
				if (
					role.translations &&
					role.translations[upperCase(this.currentUserService.getCurrentLanguage())].name
				) {
					role.name = role.translations[upperCase(this.currentUserService.getCurrentLanguage())].name;
				}
			});
		}

		this.roles.options = roles.map((role: any) => {
			return {
				id: role._id,
				key: role._id,
				value: role.name,
			};
		});
	}

	setOrgStructuresOptions(orgStructures: OrgStructure[]): void {
		this.orgStructures.options = orgStructures.map((orgStructure: OrgStructure, index: number) => {
			return {
				id: index,
				key: orgStructure._id,
				value: orgStructure.name,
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
		this.canRequestJobUpdated();
		this.canReceiveApplicantUpdated();
		user.admin_org_structures?.forEach(orgStructure => {
			const orgStructureFoundedInOptions = this.orgStructures.options?.some(el => el.key === orgStructure._id);
			if (!orgStructureFoundedInOptions) {
				this.orgStructures.options?.push({
					id: this.orgStructures.options.length + 1,
					key: orgStructure._id,
					value: orgStructure.name,
				});
			}
		});
	}

	onSubmit = () => {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			this.formData = {
				...this.form.value,
				[this.canReceiveApplicant.key]: this.form.getRawValue()[this.canReceiveApplicant.key],
				[this.canRequestJob.key]: this.form.getRawValue()[this.canRequestJob.key],
			};
			if (this.action === 'create') {
				this.loading = true;
				this.userService.createUser(this.formData).subscribe(
					() => {
						this.toastService.show(
							this.translateService.instant('settings.admin.users.create.user_created_success'),
							{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
						);
						this.router.navigate(['/admin/users'], {
							queryParams: {
								...this.route.snapshot.queryParams,
								page: this.paginationService.getSelectedPage(),
							},
						});
					},
					() => {
						this.loading = false;
					},
				);
			} else if (this.action === 'edit') {
				this.loading = true;
				this.userService.updateUser(this.userId, this.formData).subscribe(
					(result: User) => {
						this.toastService.show(
							this.translateService.instant('settings.admin.users.create.user_updated_success'),
							{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
						);
						this.router.navigate(['/admin/users'], {
							queryParams: {
								...this.route.snapshot.queryParams,
								page: this.paginationService.getSelectedPage(),
							},
						});
						this.loading = false;
						this.setUserData(result);
					},
					() => {
						this.loading = false;
					},
				);
			}
		}
	};

	rolesSearch(event: any): void {
		this.userService.getRolesList(event?.data?.term).subscribe((result: any) => {
			if (result.docs.length) {
				// generate dropdown options object of the search result
				const searchResultOptions: any[] = result.docs.map((role: any) => {
					return {
						id: role._id,
						key: role._id,
						value: role.name,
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

	canRequestJobUpdated(): void {
		if (this.form.getRawValue()[this.canRequestJob.key]) {
			this.form.get(this.canReceiveApplicant.key)?.enable();
		} else {
			this.form.get(this.canReceiveApplicant.key)?.disable();
		}
	}

	canReceiveApplicantUpdated(): void {
		if (this.form.getRawValue()[this.canReceiveApplicant.key]) {
			this.form.get(this.canRequestJob.key)?.enable();
		} else {
			this.form.get(this.canRequestJob.key)?.disable();
		}
	}
}
