import { Component, EventEmitter, Input, Output, OnInit, ChangeDetectorRef } from '@angular/core';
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
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-org-struct-approvers-submit-form',
	templateUrl: './org-struct-approvers-submit-form.component.html',
	styleUrls: ['./org-struct-approvers-submit-form.component.scss'],
})
export class OrgUnitExtraApproversFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() currentFinalApprovers: FinalApprovers[] = [];
	adminOptions: DropDownValue[] = [];
	selectedUsers: string[] = [];
	approverLevelsCounter = new Counter({
		key: 'approverLevelsCounter',
		value: 1,
		label: 'settings.offer_settings.number_of_approvers',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: true,
		},
	});

	adminsDropdown: InputBase<string> = new Dropdown({
		key: 'admins',
		label: '',
		validation: {
			required: true,
		},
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
		this.approverLevelsCounter.value = this.currentFinalApprovers.length || 1;
		let adminDropdownControls: FormGroup[] = [];
		if (this.currentFinalApprovers?.length) {
			adminDropdownControls = this.currentFinalApprovers.map(() => {
				return this.fb.group({ admins: this.inputsGenerator.generateFormControl(this.adminsDropdown) });
			});
		} else {
			adminDropdownControls = [
				this.fb.group({
					admins: this.inputsGenerator.generateFormControl(this.adminsDropdown),
				}),
			];
		}
		this.formGroup = this.fb.group({
			approverLevelsCounter: this.inputsGenerator.generateFormControl(this.approverLevelsCounter),
			currentFinalApprovers: this.fb.array(adminDropdownControls),
		});
		this.getUsersList().then(() => {
			if (this.currentFinalApprovers?.length) {
				this.ref.detectChanges();
				this.patchDropDownMenus();
			}
		});
	}

	getUsersList(searchQuery: any = ''): Promise<any> {
		return new Promise(resolve => {
			this.usersService
				.getUsersList({ ...(searchQuery?.data?.term && { name: searchQuery.data.term }), limit: 4000 })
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
			const currentSelected = level.admins.map(admin => admin._id).filter(admin => admin);
			this.selectedUsers.push(...currentSelected);
			this.levelGroup(level.order - 1).patchValue({ admins: currentSelected });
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
	}

	get levels(): FormArray {
		return this.formGroup.get('currentFinalApprovers') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this?.levels?.controls?.[index] as FormGroup;
	}

	addLevel(): void {
		if (this.selectedUsers.length !== this.adminOptions?.length) {
			this.levels.push(
				this.fb.group({
					admins: new FormControl(this.inputsGenerator.generateFormControl(this.adminsDropdown)),
				}),
			);
			this.formGroup.controls.approverLevelsCounter.patchValue(this.levels.length);
		} else {
			this.formGroup.controls.approverLevelsCounter.patchValue(this.levels.length);
			this.toastService.show(this.translateService.instant('settings.org_structure.no_approvers'), {
				classname: 'bg-danger text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		}
	}

	removeLastLevel(): void {
		this.levels.controls[this.levels.length - 1].reset();
		this.updateSelectedUsers();
		this.levels.removeAt(this.levels.length - 1);
	}

	onSubmit(): void {
		this.formGroup.value.currentFinalApprovers.forEach((level: { order: number }, index: number) => {
			level.order = index + 1;
		});
		this.formSubmitted.emit(this.formGroup.controls.currentFinalApprovers.value);
	}
}
