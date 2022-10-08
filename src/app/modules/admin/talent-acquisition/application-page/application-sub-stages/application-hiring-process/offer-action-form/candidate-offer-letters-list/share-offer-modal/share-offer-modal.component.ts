import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { ApproversData } from '@shared/models/hiring-offer.model';
import { User } from '@shared/models/user.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { UsersService } from '../../../../../../../users/services/users.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-share-offer-modal',
	templateUrl: './share-offer-modal.component.html',
	styleUrls: ['./share-offer-modal.component.scss'],
})
export class ShareOfferModalComponent implements OnInit {
	@Input() approversList: ApproversData[] = [];
	@Input() isApproversFirst = false;
	@Input() approversUpdated = false;
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	canUpdateApprovers = false;
	modalSchema: ModalWrapper = {
		title: this.isApproversFirst
			? 'talent_acquisition.share_with_approvers'
			: 'talent_acquisition.share_with_candidate',
		submitLabel:
			this.canUpdateApprovers && !this.approversUpdated ? 'talent_acquisition.update_and_share' : 'others.share',
		type: 'submit',
		submitDisabled: false,
	};
	users = [];
	keyReference = 0;
	selectedUsers: any[] = [];
	approversLevelsCounter = new Counter({
		key: 'approversLevelsCounter',
		value: 0,
		label: 'settings.offer_settings.number_of_approvers',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: true,
		},
	});
	approvers: DynamicInput = {
		key: 'approver',
		label: '',
		value: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		config: {
			hideTopLabel: true,
		},
		options: [],
	};
	approversSchemas: DynamicInput[] = [];

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fullName: FullNamePipe,
		private usersService: UsersService,
		private activeModal: NgbActiveModal,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.canUpdateApprovers = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_UPDATE_APPROVERS);
		this.loadUsers();
		this.formGroup.addControl(
			'approversLevelsCounter',
			this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
		);
	}

	get levels(): FormArray {
		return this.formGroup.get('levels') as FormArray;
	}

	loadUsers(searchQuery: any = '', index: number = -1): void {
		this.usersService
			.getUsersList({ ...(searchQuery?.data?.term && { name: searchQuery.data.term }) })
			.subscribe((users: any) => {
				this.users = users.docs;
				this.initDropDownsOptions(index);
			});
	}

	setApprover($event: any, index: number): void {
		this.approversSchemas[index].answer = [$event.id];
	}

	initDropDownsOptions(index: number): void {
		this.approvers.options = this.users.map((user: User) => {
			return {
				_id: user._id,
				key: user._id,
				label: this.fullName.transform(user),
				option: this.fullName.transform(user),
			};
		});

		if (index > -1) {
			this.approversSchemas[index].options = [...this.approvers.options];
			this.approversSchemas[index].config = {
				...this.approvers.config,
				currentOption: [],
			};
			this.approversSchemas[index].keyReference = Math.random();
			this.keyReference = Math.random();
		} else {
			this.approvers.config = {
				...this.approvers.config,
				currentOption: this.approversList.map((approver: ApproversData) => {
					console.log('approver', approver);
					return {
						id: index,
						key: approver.approver._id,
						value: `${approver.approver.first_name} ${approver.approver.last_name}`,
					};
				}),
			};

			this.approversList.map((app: ApproversData) => {
				this.approversSchemas.push({
					...this.approvers,
					answer: [app.approver._id],
				});
			});
			this.formGroup.addControl('levels', new FormArray(this.approversList.map(() => new FormGroup({}))));

			this.formGroup.get('approversLevelsCounter')?.patchValue(this.approversList.length++);
		}
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	addLevel(): void {
		this.approversSchemas.push(this.approvers);
		this.levels.push(new FormGroup({}));

		this.formGroup.controls.approversLevelsCounter.patchValue(this.levels.length);
	}

	removeLastLevel(): void {
		this.levels.controls[this.levels.length - 1].reset();
		this.approversSchemas.splice(this.levels.length - 1, 1);
		this.levels.removeAt(this.levels.length - 1);
	}

	closeModal(): void {
		this.activeModal.dismiss();
	}

	submitForm(): void {
		if (this.levels.valid) {
			this.activeModal.close(this.formGroup.value.levels);
		}
	}
}
