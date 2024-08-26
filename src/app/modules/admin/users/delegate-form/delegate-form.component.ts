import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Admin } from '@shared/models/admin.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Subscription } from 'rxjs';
import { UsersService } from '../services/users.service';
import { UsersList } from '@shared/models/user.model';

@Component({
	selector: 'hyr-delegate-form',
	templateUrl: './delegate-form.component.html',
	styleUrls: ['./delegate-form.component.scss'],
})
export class DelegateFormComponent implements OnInit, OnDestroy {
	@Input() delegateFormGroup: FormGroup = new FormGroup({});
	@Input() isGrantedUsersListType = false;
	@Input() userData?: Admin;
	@Input() rolesOptions?: { id: number; key: string; value: string }[];
	delegateTo: DynamicInput = {
		key: 'delegat_to',
		label: 'settings.admin.delegate_to',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
	};
	delegatePeriodFrom: DynamicInput = {
		key: 'delegate_period_from',
		label: 'others.from',
		type: INPUT_BUILDER_TYPES.DATE,
		config: {
			datepickerPosition: 'top-right',
		},
		validations: {
			min_date: 'now',
		},
	};
	delegatePeriodTo: DynamicInput = {
		key: 'delegate_period_to',
		label: 'others.to',
		type: INPUT_BUILDER_TYPES.DATE,
		config: {
			datepickerPosition: 'top-left',
		},
		validations: {
			min_date: 'now',
		},
	};
	delegateRole: DynamicInput = {
		key: 'delegate_role',
		label: 'settings.admin.users.role',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			multiple: true,
		},
	};
	notSpecified: DynamicInput = {
		key: 'not_specified ',
		label: 'settings.admin.not_specified',
		value: false,
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		config: {
			hideTopLabel: true,
			isSwitch: true,
			switchSize: 'sm',
		},
	};
	currentUserLanguage = '';
	rolesValueChangesSubScription?: Subscription;

	constructor(private currentUserService: CurrentUserService, private usersService: UsersService) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getUsersList();
		this.generateDelegateRoleOptions();

		if (!this.isGrantedUsersListType) {
			this.handelDelegateRoleWhenUserRoleChangeSubScription();
		}
	}

	getUsersList(event?: { data: { term: string } }): void {
		this.usersService.getUsersList({ status: 'all', name: event?.data?.term }).subscribe((usersList: UsersList) => {
			this.generateDelegateToOptions({ usersList });
		});
	}

	generateDelegateToOptions({ usersList }: { usersList: UsersList }): void {
		const options = usersList?.docs?.map(({ _id, full_name }) => {
			return {
				_id,
				option: full_name || '',
			};
		});
		this.delegateTo = {
			...this.delegateTo,
			options,
			config: {
				// TODO: fill currentOption
				currentOption: [],
			},
		};
	}

	notSpecifiedUpdated(): void {
		const notSpecifiedValue = this.delegateFormGroup.getRawValue()?.[this.notSpecified.key];
		const delegatePeriodToControl = this.delegateFormGroup.controls?.[this.delegatePeriodTo.key];
		if (notSpecifiedValue) {
			delegatePeriodToControl.disable();
			delegatePeriodToControl.reset();
		} else {
			delegatePeriodToControl.enable();
		}
	}

	generateDelegateRoleOptions(): void {
		this.delegateRole.options =
			this.userData?.roles?.map(({ _id, translations, name }) => ({
				_id,
				option: translations?.[this.currentUserLanguage]?.name || name,
			})) || [];
	}

	handelDelegateRoleWhenUserRoleChangeSubScription(): void {
		this.rolesValueChangesSubScription = this.delegateFormGroup
			.get('roles')
			?.valueChanges?.subscribe((userRolesValue: string[]) => {
				this.generateDelegateRoleOptionsWhenUserRoleChanged({ userRolesValue });
				this.checkDelegateRoleValueWhenUserRoleChanged({ userRolesValue });
			});
	}

	checkDelegateRoleValueWhenUserRoleChanged({ userRolesValue }: { userRolesValue: string[] }): void {
		const filterdDelegateRoleValue = this.delegateFormGroup
			?.getRawValue()
			?.delegate_role?.filter((role: string) => userRolesValue?.includes(role));
		this.delegateFormGroup?.patchValue({ delegate_role: filterdDelegateRoleValue });
	}

	generateDelegateRoleOptionsWhenUserRoleChanged({ userRolesValue }: { userRolesValue: string[] }): void {
		const options = this.rolesOptions
			?.filter(({ key }) => userRolesValue.includes(key))
			.map(({ key, value }) => ({
				_id: key,
				option: value,
			}));

		this.delegateRole = {
			...this.delegateRole,
			options,
		};
	}

	ngOnDestroy(): void {
		this.rolesValueChangesSubScription?.unsubscribe();
	}
}
