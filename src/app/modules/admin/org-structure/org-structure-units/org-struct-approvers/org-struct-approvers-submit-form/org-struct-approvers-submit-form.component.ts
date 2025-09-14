import { Component, EventEmitter, Input, Output, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FinalApprovers } from '@shared/models/job-post.model';
import { DropDownValue } from '@shared/models/marital.model';
import { User } from '@shared/models/user.model';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { ToastService } from '@shared/services/toast/toast.service';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';

@Component({
	selector: 'hyr-org-struct-approvers-submit-form',
	templateUrl: './org-struct-approvers-submit-form.component.html',
	styleUrls: ['./org-struct-approvers-submit-form.component.scss'],
})
export class OrgUnitExtraApproversFormComponent implements OnInit, OnDestroy {
	@Input() formGroup!: FormGroup;
	@Output() approversUpdated = new EventEmitter<any>();
	@Input() currentFinalApprovers: FinalApprovers[] = [];

	adminOptions: DropDownValue[] = [];
	selectedUsers: string[] = [];

	approverLevelsCounter = new Counter({
		key: 'approverLevelsCounter',
		value: 1,
		label: 'settings.offer_settings.number_of_approvers',
		validation: { required: true },
		config: { isDisabled: true },
	});

	adminsDropdown: InputBase<string[]> = new Dropdown({
		key: 'admins',
		label: '',
		value: [],
		validation: { required: true },
		config: {
			hideTopLabel: true,
			multiple: true,
			isSearchable: true,
		},
		options: [],
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private fullName: FullNamePipe,
		private usersService: UsersService,
		private toastService: ToastService,
		private translateService: TranslateService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		// set counter value dynamically
		this.approverLevelsCounter.value =
			this.currentFinalApprovers?.length && this.currentFinalApprovers.length > 0
				? this.currentFinalApprovers.length
				: 1;

		const approverLevelsCounterControl = this.inputsGenerator.generateFormControl(this.approverLevelsCounter);

		const adminDropdownControls = this.currentFinalApprovers?.length
			? this.currentFinalApprovers.map(() =>
					this.fb.group({
						admins: this.inputsGenerator.generateFormControl(this.adminsDropdown),
					}),
			  )
			: [];

		const approversArray = this.fb.array(adminDropdownControls);

		// add controls to the parent FormGroup (do not reassign!)
		this.formGroup.addControl('approverLevelsCounter', approverLevelsCounterControl);
		this.formGroup.addControl('currentFinalApprovers', approversArray);

		// then fetch users and patch
		this.getUsersList().then(() => {
			if (this.currentFinalApprovers?.length) {
				this.ref.detectChanges();
				this.patchDropDownMenus();
			}
		});
	}

	ngOnDestroy(): void {
		// clean up controls when component is destroyed
		if (this.formGroup.contains('approverLevelsCounter')) {
			this.formGroup.removeControl('approverLevelsCounter');
		}
		if (this.formGroup.contains('currentFinalApprovers')) {
			this.formGroup.removeControl('currentFinalApprovers');
		}
	}

	getUsersList(searchQuery: any = ''): Promise<any> {
		return new Promise(resolve => {
			this.usersService
				.getUsersList({
					...(searchQuery?.data?.term && { name: searchQuery.data.term }),
					limit: 4000,
				})
				.subscribe((users: { docs: User[] }) => {
					this.adminOptions = users.docs.map((user: User, index: number) => {
						return {
							id: index,
							key: user._id,
							value: this.fullName.transform(user),
						};
					});

					// set default options for approver
					this.adminsDropdown.options?.splice(0, this.adminsDropdown.options.length, ...this.adminOptions);

					resolve({});
				});
		});
	}

	patchDropDownMenus(): void {
		this.currentFinalApprovers.forEach((level: FinalApprovers) => {
			const currentSelected = level.admins.map(admin => admin._id).filter(Boolean);
			this.selectedUsers.push(...currentSelected);

			const levelGroup = this.levelGroup(level.order - 1);
			if (levelGroup) {
				levelGroup.patchValue({ admins: currentSelected });
			}
		});

		this.adminsDropdown.options?.splice(
			0,
			this.adminsDropdown.options.length,
			...this.adminOptions.filter(option => !this.selectedUsers.includes(option?.key)),
		);
	}

	updateSelectedUsers(): void {
		this.selectedUsers = [];
		this.formGroup.value.currentFinalApprovers?.forEach((level: { admins: string[] }) => {
			level.admins?.forEach(approver => {
				if (approver) {
					this.selectedUsers.push(approver);
				}
			});
		});

		this.adminsDropdown.options?.splice(
			0,
			this.adminsDropdown.options.length,
			...this.adminOptions.filter(option => !this.selectedUsers.includes(option?.key)),
		);

		this.updateApprovers();
	}

	get levels(): FormArray {
		return this.formGroup.get('currentFinalApprovers') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this?.levels?.controls?.[index] as FormGroup;
	}

	addLevel(): void {
		if (this.selectedUsers.length !== this.adminOptions?.length) {
			const newLevel = this.fb.group({
				admins: this.inputsGenerator.generateFormControl(this.adminsDropdown),
			});

			this.levels.push(newLevel);

			(this.formGroup.get('approverLevelsCounter') as FormControl).patchValue(this.levels.length);
		} else {
			(this.formGroup.get('approverLevelsCounter') as FormControl).patchValue(this.levels.length);

			this.toastService.show(this.translateService.instant('settings.org_structure.no_approvers'), {
				classname: 'bg-danger text-light',
			});
		}
	}

	removeLastLevel(): void {
		if (this.levels.length > 0) {
			this.levels.removeAt(this.levels.length - 1);
			this.updateSelectedUsers();

			(this.formGroup.get('approverLevelsCounter') as FormControl).patchValue(this.levels.length);
		}
	}

	updateApprovers(): void {
		this.formGroup.value.currentFinalApprovers.forEach((level: { order: number }, index: number) => {
			level.order = index + 1;
		});

		this.approversUpdated.emit((this.formGroup.get('currentFinalApprovers') as FormArray).value);
	}
}
