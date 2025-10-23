import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DateObjectFormat, DynamicInput } from '@shared/models/dynamic-input.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Subscription } from 'rxjs';
import { UsersService } from '../../../../admin/users/services/users.service';
import { User, UsersList } from '@shared/models/user.model';
import { Option } from '@shared/components/form-inputs/input-base';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';

@Component({
	selector: 'hyr-delegate-user-role-form',
	templateUrl: './delegate-user-role-form.component.html',
	styleUrls: ['./delegate-user-role-form.component.scss'],
})
export class DelegateUserRoleFormComponent implements OnInit, OnDestroy {
	@Input() delegateUserFormGroup: FormGroup = new FormGroup({});
	@Input() userFormGroup: FormGroup = new FormGroup({});
	@Input() isGrantedUsersListType = false;
	@Input() userData?: User;
	@Input() rolesOptions?: Option[];
	delegatee: DynamicInput = {
		key: 'delegatee',
		label: 'settings.admin.delegate_to',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		config: {
			appendToRelativeWrapper: true,
			dropdownPosition: 'auto',
		},
	};
	delegationPeriodDateFrom!: DynamicInput;
	delegationPeriodDateTo!: DynamicInput;
	delegateRole: DynamicInput = {
		key: 'roles',
		label: 'settings.admin.users.role',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		config: {
			multiple: true,
			appendToRelativeWrapper: true,
			dropdownPosition: 'auto',
		},
		validations: {
			exists: true,
		},
	};
	notSpecifiedCheckbox: DynamicInput = {
		key: 'not_specified',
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
	rolesValueChangesSubscription?: Subscription;
	roles: string[] = [];
	notSpecifiedValue = false;
	delegationPeriodDateToValue = '';

	constructor(private currentUserService: CurrentUserService, private usersService: UsersService) {}

	ngOnInit(): void {
		this.generateFormValue();
		this.generateDelegationPeriodDates({ isInitialLoad: true });
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.getUsersList();
		this.generateDelegateRoleOptions();
		if (!this.isGrantedUsersListType) {
			this.handleDelegateRoleWhenUserRoleChangeSubscription();
			this.generateDelegateRoleOptionsWhenUserRoleChanged({ userRolesValue: this.initialUserRolesValue });
		}
	}

	generateFormValue(): void {
		const { roles, not_specified, delegation_to } = this.userData?.granted_roles || {};
		this.roles = roles?.map(({ _id }) => _id) || [];
		this.notSpecifiedValue = !!not_specified;
		this.delegationPeriodDateToValue = delegation_to || '';
	}

	generateDelegationPeriodDates({ isInitialLoad = false }: { isInitialLoad?: boolean }): void {
		const delegationPeriodDateFromValue = this.userData?.granted_roles?.delegation_from;
		const minDate = (delegationPeriodDateFromValue
			? { min: generateDateObject(delegationPeriodDateFromValue) }
			: { min_date: 'now' }) as {};
		this.delegationPeriodDateTo = {
			key: 'delegation_to',
			label: 'others.to',
			type: INPUT_BUILDER_TYPES.DATE,
			config: {
				datepickerPosition: 'top-left',
				isReadOnly: this.notSpecifiedValue,
			},
			validations: {
				...minDate,
				exists: !this.notSpecifiedValue,
			},
		};

		if (isInitialLoad) {
			this.delegationPeriodDateFrom = {
				key: 'delegation_from',
				label: 'others.from',
				type: INPUT_BUILDER_TYPES.DATE,
				config: {
					datepickerPosition: 'top-right',
				},
				validations: {
					...minDate,
					exists: true,
				},
			};
		}
	}

	getUsersList(event?: { data: { term: string } }): void {
		this.usersService
			.getUsersList({ status: FilterStatusOptions.ACTIVE, name: event?.data?.term })
			.subscribe((usersList: UsersList) => {
				this.generateDelegateeOptions({ usersList });
			});
	}

	generateDelegateeOptions({ usersList }: { usersList: UsersList }): void {
		const delegatee = this.userData?.granted_roles?.delegatee;
		const filterdUsers = usersList.docs?.filter(({ _id }) => _id !== this.userData?._id);
		const options =
			filterdUsers?.map(({ _id, full_name }) => {
				return {
					_id,
					option: full_name || '',
				};
			}) || [];
		const shouldAddDelegatee = delegatee?._id && !options.some(({ _id }) => _id === delegatee._id);

		this.delegatee = {
			...this.delegatee,
			options: [
				...options,
				...(shouldAddDelegatee ? [{ _id: delegatee._id, option: delegatee.full_name || '' }] : []),
			],
		};
	}

	notSpecifiedUpdated(): void {
		this.notSpecifiedValue = this.delegateUserFormGroup.getRawValue()?.[this.notSpecifiedCheckbox.key];
		const delegationPeriodDateToControl = this.delegateUserFormGroup.controls?.[this.delegationPeriodDateTo.key];
		if (this.notSpecifiedValue) {
			delegationPeriodDateToControl.reset();
			delegationPeriodDateToControl.disable();
		} else {
			delegationPeriodDateToControl.enable();
		}

		this.generateDelegationPeriodDates({});
	}

	get initialUserRolesValue() {
		return this.userFormGroup.get('roles')?.value;
	}

	generateDelegateRoleOptions(): void {
		this.delegateRole.options =
			this.userData?.roles?.map(({ _id, translations, name }) => ({
				_id,
				option: translations?.[this.currentUserLanguage]?.name || name,
			})) || [];
	}

	handleDelegateRoleWhenUserRoleChangeSubscription(): void {
		this.rolesValueChangesSubscription = this.userFormGroup
			.get('roles')
			?.valueChanges?.subscribe((userRolesValue: string[]) => {
				this.generateDelegateRoleOptionsWhenUserRoleChanged({ userRolesValue });
				this.checkDelegateRoleValueWhenUserRoleChanged({ userRolesValue });
			});
	}

	checkDelegateRoleValueWhenUserRoleChanged({ userRolesValue }: { userRolesValue: string[] }): void {
		const filteredDelegateRoleValue = this.delegateUserFormGroup
			?.getRawValue()
			?.roles?.filter((role: string) => userRolesValue?.includes(role));
		this.roles = filteredDelegateRoleValue;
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

	delegatePeriodDateFromChange({ dateValue }: { dateValue: any }): void {
		this.delegationPeriodDateTo = {
			...this.delegationPeriodDateTo,
			validations: {
				...this.delegationPeriodDateTo.validations,
				min: dateValue,
			},
		};
	}

	delegatePeriodDateToChange({ dateValue }: { dateValue: DateObjectFormat }): void {
		this.delegationPeriodDateToValue = yearMonthDay(dateValue);
	}

	ngOnDestroy(): void {
		this.rolesValueChangesSubscription?.unsubscribe();
	}
}
