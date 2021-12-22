import { Component, EventEmitter, Input, Output, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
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
export class OrgUnitExtraApproversFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() currentFinalApprovers: FinalApprovers[] = [];
	adminsOptions: DropDownValue[] = [];
	selectedUsers: string[] = [];
	approversLevelsCounter = new Counter({
		key: 'approversLevelsCounter',
		value: 1,
		label: 'settings.offer_settings.number_of_approvers',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: true,
		},
	});

	admins: InputBase<string> = new Dropdown({
		key: 'approvers',
		label: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
			multiple: true,
			isSearchable: true,
		},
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
		this.getUsersList();
		this.approversLevelsCounter.value = this.currentFinalApprovers.length || 1;
		if (this.currentFinalApprovers?.length) {
			this.addFields();
		} else {
			const initLevel: FormGroup = new FormGroup({
				admins: this.inputsGenerator.generateFormControl(this.admins),
			});
			this.formGroup = this.fb.group({
				approversLevelsCounter: this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
				currentFinalApprovers: this.fb.array([initLevel]),
			});
		}
	}

	patchDropDownMenues(): void {
		this.currentFinalApprovers.forEach((level: FinalApprovers) => {
			const currentSelected = level.admins.map(admin => admin._id).filter(admin => admin);
			this.selectedUsers.push(...currentSelected);
			this.levelGroup(level.order - 1).patchValue({
				admins: currentSelected,
			});
		});
		this.admins.options = this.adminsOptions.filter(option => !this.selectedUsers.includes(option?.key));
	}

	getUsersList(searchQuery: any = ''): void {
		this.usersService.getUsersList({ name: searchQuery?.data?.term }).subscribe((users: { docs: User[] }) => {
			this.adminsOptions = users.docs.map((user: User, index: number) => {
				return {
					id: index,
					key: user._id,
					value: this.fullName.transform(user),
				};
			});
			// set default options for approver
			this.admins.options = this.adminsOptions;
		});
	}

	addFields(): void {
		const fields: FormGroup[] = [];
		this.currentFinalApprovers.forEach(() => {
			fields.push(
				new FormGroup({
					admins: this.inputsGenerator.generateFormControl(this.admins),
				}),
			);
		});
		this.formGroup = this.fb.group({
			approversLevelsCounter: this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
			currentFinalApprovers: this.fb.array(fields),
		});
		this.ref.detectChanges();
		this.patchDropDownMenues();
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
		this.admins.options = this.adminsOptions.filter(option => !this.selectedUsers.includes(option?.key));
	}

	get levels(): FormArray {
		return this.formGroup.get('currentFinalApprovers') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this?.levels?.controls?.[index] as FormGroup;
	}

	addLevel(): void {
		if (this.selectedUsers.length !== this.adminsOptions?.length) {
			this.levels.push(
				new FormGroup({
					admins: this.inputsGenerator.generateFormControl(this.admins),
				}),
			);
			this.formGroup.controls.approversLevelsCounter.patchValue(this.levels.length);
		} else {
			const currentCounter = this.formGroup.controls.approversLevelsCounter.value;
			this?.formGroup.controls.approversLevelsCounter.setValue(currentCounter);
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
