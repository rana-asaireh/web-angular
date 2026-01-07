import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { Approvers } from '@shared/models/hiring-offer.model';
import { User } from '@shared/models/user.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { UsersService } from '@modules/admin/users/services/users.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Admin } from '@shared/models/admin.model';
import { yearMonthDay } from '@shared/utilities/dates';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { APPROVAL_STATUS } from '@shared/constants/general';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-share-offer-modal',
	templateUrl: './share-offer-modal.component.html',
	styleUrls: ['./share-offer-modal.component.scss'],
})
export class ShareOfferModalComponent implements OnInit {
	@Input() approversList: Approvers[] = [];
	@Input() isApproversFirst = false;
	@Input() approversUpdated = false;
	@Input() isApproversFirstFromActiveOffer = false;
	@Input() stageName = '';
	@Input() isSubmitting = false;
	@Input() isReshareOfferWithCandidate = false;
	@Input() isSharedWithApprovers = false;
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	canUpdateApprovers = false;
	modalSchema!: ModalWrapper;
	users = [];
	keyReference = 0;
	approversListClone: Admin[][] = [];
	selectedUsers: any[] = [];
	approversLevelsCounter = new Counter({
		key: 'approversLevelsCounter',
		value: 0,
		label: 'settings.offer_settings.number_of_approvers',
		validation: {
			required: true,
		},
		config: {
			isDisabled: true,
			removeControllerOnDestroy: true,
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
			multiple: true,
			hideTopLabel: true,
		},
		options: [],
	};

	offerExpirationDateInput!: DynamicInput;
	isOfferExpirationDateRequired = false;
	approversSchemas: DynamicInput[] = [];
	loading = false;
	offerExpirationDate?: string;
	shouldDisplayOfferExpirationDate = false;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fullName: FullNamePipe,
		private usersService: UsersService,
		private activeModal: NgbActiveModal,
		private currentUserService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.canUpdateApprovers = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_UPDATE_APPROVERS);
		if (this.canUpdateApprovers && !this.approversUpdated) {
			this.loadUsers('', -1, true);
		} else {
			this.shouldDisplayExpirationDateSection();
		}
		this.approversListClone = JSON.parse(
			JSON.stringify(
				this.approversList.map(approvers => {
					return approvers?.approver;
				}),
			),
		);
		this.formGroup.addControl(
			'approversLevelsCounter',
			this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
		);
		this.generateModalSchema();
		this.loadWebsiteSettings();
		this.checkIfOfferExpirationRequired();
	}

	loadWebsiteSettings(): void {
		const websiteSettings = this.websiteSettingsService.getWebsiteSettings();
		this.isOfferExpirationDateRequired = websiteSettings?.enable_offer_expiration_date;
	}

	get levels(): FormArray {
		return this.formGroup.get('levels') as FormArray;
	}

	get offerExpiration(): FormControl {
		return this.formGroup.get('offer_expiration') as FormControl;
	}

	loadUsers(searchQuery: any = '', index: number = -1, isFirstTimeLoad = false): void {
		if (isFirstTimeLoad) {
			this.loading = true;
		}
		this.usersService
			.getUsersList({ ...(searchQuery?.data?.term && { name: searchQuery.data.term }) })
			.subscribe((users: any) => {
				this.users = users.docs;
				this.initDropDownsOptions(index);
				this.shouldDisplayExpirationDateSection();
				this.loading = false;
			}),
			() => {
				this.loading = false;
			};
	}

	setApprover($event: any, index: number): void {
		this.approversSchemas[index].answer = [];

		($event.event?.id as string[]).forEach((id: string) => {
			this.approversSchemas[index].answer?.push(id);
		});
		const allUsers = [...this.approversListClone[index], ...this.users];
		this.approversListClone[index] = allUsers.filter(user => {
			return $event.event.id.includes(user._id);
		});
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
			const currentOption = this.approversListClone[index]?.map(approver => {
				return { key: approver._id, value: approver.full_name };
			});
			this.approversSchemas[index].options = [...this.approvers.options];
			this.approversSchemas[index].config = {
				...this.approvers.config,
				currentOption,
			};
			this.approversSchemas[index].keyReference = Math.random();
			this.keyReference = Math.random();
		} else {
			const currentApprovers: any[] = [];
			const removeDuplication = new Set(
				this.approvers.options.map(approvers => {
					return approvers?._id;
				}),
			);
			this.approversList.forEach(approvers => {
				approvers?.approver.forEach(approver => {
					if (!removeDuplication.has(approver._id)) {
						removeDuplication.add(approver._id);
						currentApprovers.push({
							id: approver._id,
							key: approver._id,
							value: this.fullName.transform(approver),
						});
					}
				});
			}),
				(this.approvers.config = {
					...this.approvers.config,
					currentOption: currentApprovers,
				});

			this.approversList.map(app => {
				this.approversSchemas.push({
					...this.approvers,
					answer: app?.approver.map(approver => {
						return approver._id;
					}),
				});
			});
			this.formGroup.addControl('levels', new FormArray(this.approversList.map(() => new FormGroup({}))));
			this.approversLevelsCounter.value = this.approversList.length++;
			this.formGroup.get('approversLevelsCounter')?.patchValue(this.approversList.length++);
		}
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	addLevel(): void {
		this.approversSchemas.push({ ...this.approvers, answer: [] });
		this.approversListClone.push([]);
		this.levels.push(new FormGroup({}));
		this.formGroup.controls.approversLevelsCounter.patchValue(this.levels.length);
		this.shouldDisplayExpirationDateSection();
	}

	removeLastLevel(): void {
		this.levels.controls[this.levels.length - 1].reset();
		this.approversSchemas.splice(this.levels.length - 1, 1);
		this.approversListClone.splice(this.levels.length - 1, 1);
		this.levels.removeAt(this.levels.length - 1);
		this.shouldDisplayExpirationDateSection();
	}

	closeModal(): void {
		this.activeModal.dismiss();
	}

	submitForm(): void {
		this.formGroup.markAllAsTouched();
		if ((!this?.levels || this.levels?.valid) && (!this?.offerExpiration || this.offerExpiration?.valid)) {
			this.formSubmitted.emit({
				levels: this.formGroup.value.levels,
				expiry_date: this.offerExpirationDate,
			});
		}
	}

	generateModalSchema() {
		const isApproversFirstCondition = this.isApproversFirst;
		const isUpdateApproversCondition = this.canUpdateApprovers && !this.approversUpdated && this.levels?.length;
		const isUpdateAndShareCondition =
			this.isApproversFirstFromActiveOffer && !this.isApproversFirst && isUpdateApproversCondition;

		this.modalSchema = {
			title: isApproversFirstCondition
				? 'talent_acquisition.share_with_approvers'
				: this.isReshareOfferWithCandidate
				? 'talent_acquisition.re_share_with_candidate'
				: 'talent_acquisition.share_with_candidate',
			submitLabel: isUpdateAndShareCondition
				? 'talent_acquisition.update_and_share_approvers'
				: !isApproversFirstCondition && isUpdateApproversCondition
				? 'talent_acquisition.update_approvers'
				: isApproversFirstCondition && isUpdateApproversCondition
				? 'talent_acquisition.update_and_share'
				: 'others.share',
			isHeaderWithBorder: true,
			scrollable: false,
		};
	}

	onDateChange(dateValue: { dateValue: string }): void {
		this.offerExpirationDate = yearMonthDay(dateValue.dateValue);
	}

	get hasExpirationDateStyles(): boolean {
		return this.canUpdateApprovers && this.levels?.controls?.length > 0;
	}

	checkIfOfferExpirationRequired(): void {
		this.offerExpirationDateInput = this.talentAcquisitionService.generateOfferExpirationDateInput({
			isOfferExpirationDateRequired: this.isOfferExpirationDateRequired,
		});
	}

	shouldDisplayExpirationDateSection(): void {
		const approversLevelsCounter = this.formGroup?.value?.levels?.length;
		//check if the first approver from org structure has approved the offer.
		const isFirstApproverApproved = this.approversList?.[0]?.approved === APPROVAL_STATUS.APPROVED;
		this.shouldDisplayOfferExpirationDate =
			!this.isApproversFirst && (isFirstApproverApproved || !approversLevelsCounter);
	}

	canShowUpdateApprovers(): boolean {
		const hasValidApprovers = Array.isArray(this.approversList) && this.approversList.some(item => item != null);

		return this.canUpdateApprovers && !this.approversUpdated && !(this.isSharedWithApprovers && hasValidApprovers);
	}
}
