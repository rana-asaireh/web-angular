import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Counter } from '@shared/components/form-inputs/components/counter/counter';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { IN_CHARGE } from '@shared/constants/users';
import { FIXED_ROLES } from '@shared/constants/roles';
import { DynamicInput, Option } from '@shared/models/dynamic-input.model';
import { ActionCategory, Approver, CheckListItem, Stage } from '@shared/models/stages.model';
import { UsersService } from '@modules/admin/users/services/users.service';
import { User, UsersList } from '@shared/models/user.model';
import {
	EditApprovalsModalApprover,
	EditApprovalsModalFormattedChecklistItem,
	EditApprovalsModalResultData,
} from './edit-approvers-modal.model';

@Component({
	selector: 'hyr-edit-approvers-modal',
	templateUrl: './edit-approvers-modal.component.html',
	styleUrls: ['./edit-approvers-modal.component.scss'],
})
export class EditApproversModalComponent implements OnInit {
	@Input() stage!: Stage;
	@Input() applicantIds: string[] = [];
	@Output() formSubmitted = new EventEmitter<EditApprovalsModalResultData>();
	formGroup: FormGroup = new FormGroup({});

	modalSchema = {
		title: 'talent_acquisition.update_approval',
	};

	itemApproverControls: { [checkListItemKey: string]: DynamicInput[] } = {};
	officerDropdownControls: { [checkListItemKey: string]: DynamicInput } = {};

	approverTemplate: DynamicInput = {
		key: '',
		label: '',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		validations: {
			exists: true,
		},
		config: {
			multiple: true,
			hideTopLabel: false,
			removeControllerOnDestroy: true,
		},
		options: [],
	};

	officersDropdown: DynamicInput = {
		key: '',
		label: 'talent_acquisition.onboarding_officer',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		options: [],
		config: {
			multiple: true,
			isSearchable: true,
			hideTopLabel: false,
			removeControllerOnDestroy: true,
		},
	};

	approversList = [
		IN_CHARGE.RECRUITER,
		IN_CHARGE.AGENCY,
		IN_CHARGE.HIRING_MANAGER,
		IN_CHARGE.CANDIDATE,
		IN_CHARGE.OFFICER,
	];

	constructor(
		public activeModal: NgbActiveModal,
		private inputsGenerator: InputsGeneratorService,
		private usersService: UsersService,
	) {}

	ngOnInit(): void {
		this.setApproverTemplateOptions();
		this.loadOfficers();
	}

	loadOfficers(): void {
		this.usersService
			.getUsersList({ role_key: FIXED_ROLES.officer.key, limit: 1000 })
			.subscribe((res: UsersList) => {
				const newOfficerOptions = this.usersService.mapUsersToOptions(res?.docs || []);

				// Update the main template for officer dropdowns
				this.officersDropdown.options = newOfficerOptions;

				// Initialize controls after officers are loaded
				this.initializeItemApproverControls();
			});
	}

	private initializeItemApproverControls(): void {
		this.initializeChecklistItems();
	}

	private initializeChecklistItems(): void {
		this.stage?.categories?.forEach((category, catIndex) => {
			if (!category.check_list) {
				return;
			}
			category.check_list.forEach((checklistItem: CheckListItem, checkListItemIndex) => {
				this.createApproverControlsForChecklistItem({
					checklistItem,
					categoryIndex: catIndex,
					checkListItemIndex,
				});
			});
		});
	}

	private createApproverControlsForChecklistItem({
		checklistItem,
		categoryIndex,
		checkListItemIndex,
	}: {
		checklistItem: CheckListItem;
		categoryIndex: number;
		checkListItemIndex: number;
	}): void {
		const checkListItemKey = this.getChecklistItemKey({ categoryIndex, checkListItemIndex });
		this.itemApproverControls[checkListItemKey] = this.createApproverInputsForChecklistItem({
			checklistItem,
			checkListItemKey,
		});
	}

	createOfficerInputForItem({
		checkListItemKey,
		approverOfficerIndex,
		approver,
	}: {
		checkListItemKey: string;
		approverOfficerIndex: number;
		approver: Approver;
	}): void {
		let officerOptions = this.officersDropdown.options || [];
		officerOptions = this.getFilteredOfficerOptions({ checkListItemKey, officerOptions, approverOfficerIndex });
		const inputKey = this.getOfficerControlKey({ checkListItemKey, approverOfficerIndex });
		const newOfficerInput: DynamicInput = {
			...this.officersDropdown,
			key: inputKey,
			answer: ((approver.officer_approvers as unknown) as string[]) || [],
			options: officerOptions,
		};

		if (!this.officerDropdownControls[inputKey]) {
			this.officerDropdownControls[inputKey] = {} as DynamicInput;
		}
		this.officerDropdownControls[inputKey] = newOfficerInput;
	}

	private getFilteredOfficerOptions({
		checkListItemKey,
		officerOptions,
		approverOfficerIndex,
	}: {
		checkListItemKey: string;
		officerOptions: Option[];
		approverOfficerIndex: number;
	}): Option[] {
		const isFirstApprover = approverOfficerIndex === 0;
		if (isFirstApprover) {
			const categoryIndex = this.getCategoryIndexFromKey({ key: checkListItemKey });
			const checkListItemIndex = this.getCheckItemIndexFromKey({ key: checkListItemKey });
			const checkListItem = this.getChecklistItem({ categoryIndex, checkListItemIndex });
			const inchargeLeveles = checkListItem?.incharge_levels;
			const inchargeOfficerIds = inchargeLeveles?.[inchargeLeveles.length - 1]?.incharge_officers || [];
			if (!!inchargeOfficerIds.length) {
				officerOptions = this.filterOfficersOptions({ officerOptions, inchargeOfficerIds });
			}
		}
		return officerOptions;
	}

	private getChecklistItem({
		categoryIndex,
		checkListItemIndex,
	}: {
		categoryIndex: number;
		checkListItemIndex: number;
	}): CheckListItem | undefined {
		return this.stage?.categories?.[categoryIndex]?.check_list?.[checkListItemIndex];
	}

	filterOfficersOptions({
		officerOptions,
		inchargeOfficerIds,
	}: {
		officerOptions: Option[];
		inchargeOfficerIds: string[];
	}): Option[] {
		return officerOptions.filter(option => !inchargeOfficerIds.includes(option._id));
	}

	getCategoryIndexFromKey({ key }: { key: string }): number {
		return Number(key.split('_')[1]);
	}

	getCheckItemIndexFromKey({ key }: { key: string }): number {
		return Number(key.split('_')[2]);
	}

	private createApproverInputsForChecklistItem({
		checklistItem,
		checkListItemKey,
	}: {
		checklistItem: CheckListItem;
		checkListItemKey: string;
	}): DynamicInput[] {
		return (
			checklistItem?.can_confirm?.map((approver: Approver, approverIndex: number) => {
				const approvers = approver.approvers || [];
				if (approvers.includes(IN_CHARGE.OFFICER)) {
					this.createOfficerInputForItem({
						checkListItemKey,
						approverOfficerIndex: approverIndex,
						approver,
					});
				}
				const disabledForThisLevel = !approverIndex ? checklistItem.disabled_first_level_approvers : undefined;

				return this.getApproverInputSchema({
					checkListItemKey,
					index: approverIndex,
					initialApprovers: approvers,
					disabledApproversForFirstLevel: disabledForThisLevel,
				});
			}) || []
		);
	}

	getChecklistItemKey({
		categoryIndex,
		checkListItemIndex,
	}: {
		categoryIndex: number;
		checkListItemIndex: number;
	}): string {
		return `item_${categoryIndex}_${checkListItemIndex}`;
	}

	addLevel({ categoryIndex, checkListItemIndex }: { categoryIndex: number; checkListItemIndex: number }): void {
		const checkListItemKey = this.getChecklistItemKey({ categoryIndex, checkListItemIndex });
		const currentApproverCount = this.itemApproverControls[checkListItemKey].length;
		const newApproverInput = this.getApproverInputSchema({
			checkListItemKey,
			index: currentApproverCount,
		});
		this.itemApproverControls[checkListItemKey].push(newApproverInput);
	}

	private getApproverInputSchema({
		checkListItemKey,
		index,
		initialApprovers = [],
		disabledApproversForFirstLevel,
	}: {
		checkListItemKey: string;
		index: number;
		initialApprovers?: string[];
		disabledApproversForFirstLevel?: string[];
	}): DynamicInput {
		const newApproverKey = `${checkListItemKey}_approver_${index}`;
		let currentApproverOptions = [...(this.approverTemplate.options || [])];

		// Apply filtering only if it's the first level approver (index === 0)
		if (index === 0 && disabledApproversForFirstLevel) {
			currentApproverOptions = this.getFilteredApproverOptions({
				allOptions: currentApproverOptions,
				disabledApprovers: disabledApproversForFirstLevel,
			});
		}

		return {
			...this.approverTemplate,
			key: newApproverKey,
			label: `Approver ${index + 1}`, // TODO: Consider using I18nPipe for 'Approver'
			answer: initialApprovers,
			options: currentApproverOptions,
		};
	}

	private getFilteredApproverOptions({
		allOptions,
		disabledApprovers,
	}: {
		allOptions: Option[];
		disabledApprovers: string[] | undefined;
	}): Option[] {
		if (!disabledApprovers || disabledApprovers.length === 0) {
			return allOptions;
		}
		return allOptions.filter(option => !disabledApprovers.includes(option._id));
	}

	getOfficerControlKey({
		checkListItemKey,
		approverOfficerIndex,
	}: {
		checkListItemKey: string;
		approverOfficerIndex: number;
	}): string {
		return `${checkListItemKey}_officers_${approverOfficerIndex}`;
	}

	setApproverTemplateOptions(): void {
		this.approverTemplate.options = this.approversList.map(
			(approver): Option => ({
				_id: approver,
				option: approver,
			}),
		);
	}

	removeLastLevel({
		categoryIndex,
		checkListItemIndex,
	}: {
		categoryIndex: number;
		checkListItemIndex: number;
	}): void {
		const checkListItemKey = this.getChecklistItemKey({ categoryIndex, checkListItemIndex });

		const approverControl = this.itemApproverControls[checkListItemKey];
		if (approverControl && approverControl.length > 0) {
			const officerControlKey = this.getOfficerControlKey({
				checkListItemKey,
				approverOfficerIndex: this.itemApproverControls[checkListItemKey].length - 1,
			});

			if (this.officerDropdownControls[officerControlKey]) {
				delete this.officerDropdownControls[officerControlKey];
			}
			approverControl.pop();
		}
	}

	getCounterKey({
		categoryIndex,
		checkListItemIndex,
	}: {
		categoryIndex: number;
		checkListItemIndex: number;
	}): string {
		return `checklistItem_counter_${categoryIndex}_${checkListItemIndex}`;
	}

	getCounterConfigForItem({
		categoryIndex,
		checkListItemIndex,
	}: {
		categoryIndex: number;
		checkListItemIndex: number;
	}): Counter {
		const key = this.getCounterKey({ categoryIndex, checkListItemIndex });
		const existingControl = this.formGroup.get(key);

		const itemKeyForApprovers = this.getChecklistItemKey({ categoryIndex, checkListItemIndex });
		const currentApproverCount = this.itemApproverControls[itemKeyForApprovers]
			? this.itemApproverControls[itemKeyForApprovers].length
			: 0;

		if (existingControl && existingControl.value !== currentApproverCount) {
			existingControl.setValue(currentApproverCount, { emitEvent: false });
		}

		const input = new Counter({
			key,
			value: currentApproverCount,
			label: 'settings.offer_settings.number_of_approvers',
			validation: {
				required: true,
			},
			config: {
				isDisabled: false,
				removeControllerOnDestroy: true,
			},
		});

		this.formGroup.addControl(key, this.inputsGenerator.generateFormControl(input));
		return input;
	}

	getOfficerDropdownControl({
		catIndex,
		checkListItemIndex,
		aprIndex,
	}: {
		catIndex: number;
		checkListItemIndex: number;
		aprIndex: number;
	}): DynamicInput | undefined {
		const checkListItemKey = this.getChecklistItemKey({ categoryIndex: catIndex, checkListItemIndex });
		const officerControlKey = this.getOfficerControlKey({ checkListItemKey, approverOfficerIndex: aprIndex });
		return this.officerDropdownControls[officerControlKey];
	}

	handleApproverChanged({
		event,
		catIndex,
		checkListItemIndex,
		aprIndex,
		type,
	}: {
		event: { event: { id: string[] }; input: InputBase<any> };
		catIndex: number;
		checkListItemIndex: number;
		aprIndex: number;
		type?: 'clear' | 'change';
	}): void {
		const value = event?.event.id || [];
		const approveControlExists = this.getOfficerDropdownControl({ catIndex, checkListItemIndex, aprIndex });
		const officerControlKey = approveControlExists?.key;

		if ((type === 'clear' || (!!value.length && !value.includes(IN_CHARGE.OFFICER))) && officerControlKey) {
			this.deleteOfficerControl({ officerControlKey });
		} else if (value.includes(IN_CHARGE.OFFICER) && !approveControlExists) {
			this.createOfficerControl({ catIndex, checkListItemIndex, aprIndex });
		}
	}

	private deleteOfficerControl({ officerControlKey }: { officerControlKey: string }): void {
		delete this.officerDropdownControls[officerControlKey];
	}

	private createOfficerControl({
		catIndex,
		checkListItemIndex,
		aprIndex,
	}: {
		catIndex: number;
		checkListItemIndex: number;
		aprIndex: number;
	}): void {
		this.createOfficerInputForItem({
			checkListItemKey: this.getChecklistItemKey({ categoryIndex: catIndex, checkListItemIndex }),
			approverOfficerIndex: aprIndex,
			approver: { officer_approvers: [] as User[] } as Approver,
		});
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.invalid) {
			return;
		}

		const result = this.formatFormData();
		this.formSubmitted.emit(result);
	}

	private formatFormData(): EditApprovalsModalResultData {
		return {
			applications: this.applicantIds,
			categories:
				this.stage?.categories?.map((category, catIndex) =>
					this.createCategoryApprovalData({ category, catIndex }),
				) || [],
		};
	}

	private createCategoryApprovalData({
		category,
		catIndex,
	}: {
		category: ActionCategory;
		catIndex: number;
	}): { category_id: string; items: EditApprovalsModalFormattedChecklistItem[] } {
		return {
			category_id: category._id,
			items:
				category.check_list?.map((item: CheckListItem, checkListItemIndex: number) =>
					this.createChecklistItemApprovalData({ item, checkListItemIndex, catIndex }),
				) || [],
		};
	}

	private createChecklistItemApprovalData({
		item,
		checkListItemIndex,
		catIndex,
	}: {
		item: CheckListItem;
		checkListItemIndex: number;
		catIndex: number;
	}): EditApprovalsModalFormattedChecklistItem {
		const checkListItemKey = this.getChecklistItemKey({
			categoryIndex: catIndex,
			checkListItemIndex,
		});
		const approverSlotsForItem = this.itemApproverControls[checkListItemKey];
		return {
			item_id: item._id,
			can_confirm: this.getApproverLevelData({ approverSlotsForItem }),
		};
	}

	private getApproverLevelData({
		approverSlotsForItem,
	}: {
		approverSlotsForItem: DynamicInput[];
	}): EditApprovalsModalApprover[] {
		const canConfirm: EditApprovalsModalApprover[] = [];
		if (approverSlotsForItem && approverSlotsForItem.length > 0) {
			approverSlotsForItem.forEach(approverSlotInput => {
				const formControlValue = this.formGroup.get(approverSlotInput.key)?.value;
				const officerControlKey = this.getOfficerControlKey({
					checkListItemKey: this.getChecklistItemKey({
						categoryIndex: this.getCategoryIndexFromKey({ key: approverSlotInput.key }),
						checkListItemIndex: this.getCheckItemIndexFromKey({ key: approverSlotInput.key }),
					}),
					approverOfficerIndex: approverSlotsForItem.indexOf(approverSlotInput),
				});
				const officerControlValue = this.formGroup.get(officerControlKey)?.value;

				const approverLevel = {
					approvers: formControlValue || [],
					officer_approvers: officerControlValue || [],
				};
				canConfirm.push(approverLevel);
			});
		}
		return canConfirm;
	}
}
