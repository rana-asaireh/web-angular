import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { OfferRequisition } from '@shared/models/offer-requisition.model';
import { OfferRequisitionService } from '../services/offer-requisition.service';
import { OfferRequisitionOrgModalComponent } from './offer-requisition-org-modal/offer-requisition-org-modal.component';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { pairwise, startWith, takeUntil } from 'rxjs/operators';
import { BaseSubscriptionComponent } from '@shared/components/base-subscription/base-subscription.component';

@Component({
	selector: 'hyr-offer-requisition',
	templateUrl: './offer-requisition.component.html',
	styleUrls: ['./offer-requisition.component.scss'],
})
export class OfferRequisitionComponent extends BaseSubscriptionComponent implements OnInit {
	formGroup = new FormGroup({});
	currentRequisition: OfferRequisition | undefined;
	inRangeFixedCheckBox = new Checkbox({
		key: 'in_range_fixed_check',
		label: '',
		config: {
			hideTopLabel: true,
			isCard: false,
		},
	});
	inRangeOrgCheckBox = new Checkbox({
		key: 'in_range_org_check',
		label: '',
		config: {
			hideTopLabel: true,
			isCard: false,
		},
	});
	aboveRangeFixedCheckBox = new Checkbox({
		key: 'above_range_fixed_check',
		label: '',
		config: {
			hideTopLabel: true,
			isCard: false,
		},
	});
	aboveRangeOrgCheckBox = new Checkbox({
		key: 'above_range_org_check',
		label: '',
		config: {
			hideTopLabel: true,
			isCard: false,
		},
	});
	isApproverFirst: InputBase<string | boolean> = new Radio({
		key: 'approvers_first',
		value: true,
		label: 'settings.offer_settings.',
		config: {
			hideTopLabel: true,
			values: [
				{ value: true, label: 'approvers_first' },
				{ value: false, label: 'candidate_first' },
			],
		},
		validation: {
			required: true,
		},
	});

	autoApprovalInput!: DynamicInput;
	numberOfDaysInput!: DynamicInput;

	constructor(
		public modalService: NgbModal,
		private inputsService: InputsGeneratorService,
		private offerService: OfferRequisitionService,
		private router: Router,
	) {
		super();
	}

	ngOnInit(): void {
		this.formGroup = this.inputsService.generateFormGroup([
			this.inRangeFixedCheckBox,
			this.inRangeOrgCheckBox,
			this.aboveRangeFixedCheckBox,
			this.aboveRangeOrgCheckBox,
			this.isApproverFirst,
		]);
		this.loadData();
		this.watchAutoApprovalChanges();
	}

	initializeAutoApprovalInputs({
		enableAutoApproval,
		autoApprovalAfterDays,
	}: {
		enableAutoApproval?: boolean;
		autoApprovalAfterDays?: number;
	}): void {
		this.autoApprovalInput = {
			key: 'auto_approve',
			label: 'settings.offer_settings.auto_approve',
			value: enableAutoApproval,
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
				isSwitch: true,
			},
		};

		this.numberOfDaysInput = {
			key: 'number_of_days',
			label: 'settings.offer_settings.auto_approval_trigger_after_days',
			answer: [autoApprovalAfterDays?.toString() || ''],
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			placeholder: 'Enter',
			validations: {
				exists: true,
				isFloat: true,
			},
			config: {
				isDisabled: !enableAutoApproval,
			},
		};
	}

	loadData(): void {
		this.offerService.get().subscribe((result: OfferRequisition) => {
			this.currentRequisition = result;
			this.formGroup.patchValue({
				in_range_fixed_check: !this.currentRequisition?.in_range_org_structure,
				in_range_org_check: this.currentRequisition?.in_range_org_structure,
				above_range_fixed_check: !this.currentRequisition?.above_range_org_structure,
				above_range_org_check: this.currentRequisition?.above_range_org_structure,
				approvers_first: this.currentRequisition?.approvers_first,
			});
			this.initializeAutoApprovalInputs({
				enableAutoApproval: this.currentRequisition?.auto_approve,
				autoApprovalAfterDays: this.currentRequisition?.number_of_days,
			});
		});
	}

	enableDisableNumberOfDaysInput({ isEnabled }: { isEnabled: boolean }): void {
		const config = this.numberOfDaysInput?.config || {};

		this.numberOfDaysInput = {
			...this.numberOfDaysInput,
			config: {
				...config,
				isDisabled: !isEnabled,
			},
		};
	}

	orgStructureModal({ inRange }: { inRange: boolean }): void {
		if (!this.modalService.hasOpenModals()) {
			const modal = this.modalService.open(OfferRequisitionOrgModalComponent, { centered: true });
			modal.result.then(
				(result: any) => {
					if (!result) {
						this.updateRequisition({
							updatedValues: {
								in_range_org_structure:
									inRange ||
									(this.currentRequisition ? this.currentRequisition?.in_range_org_structure : true),
								in_range_final_approvers: inRange
									? []
									: this.currentRequisition?.in_range_final_approvers || [],
								above_range_org_structure:
									!inRange ||
									(this.currentRequisition
										? this.currentRequisition.above_range_org_structure
										: true),
								above_range_final_approvers: !inRange
									? []
									: this.currentRequisition?.above_range_final_approvers || [],
								approvers_first: this.formGroup.controls.approvers_first.value,
							},
						});
					} else {
						this.router.navigate(['/admin/offer-settings/offer-requisition/org'], {
							queryParams: {
								approvers_first: this.formGroup.controls.approvers_first.value,
								in_range: inRange,
							},
						});
					}
				},
				() => {},
			);
		}
	}

	setApproversFirst({ value = true }: { value?: boolean }): void {
		this.formGroup.patchValue({ approvers_first: value });
		this.updateRequisition({ updatedValues: { approvers_first: value } });
	}

	viewFixed({ inRange }: { inRange: boolean }): void {
		this.router.navigate([`/admin/offer-settings/offer-requisition/fixed`], {
			queryParams: { approvers_first: this.formGroup.controls.approvers_first.value, in_range: inRange },
		});
	}

	updateAutoApprovalSettings({
		auto_approve,
		number_of_days,
	}: {
		auto_approve: boolean;
		number_of_days: number;
	}): void {
		this.updateRequisition({ updatedValues: { auto_approve, number_of_days: number_of_days || 0 } });
	}

	private updateRequisition({ updatedValues }: { updatedValues: Partial<OfferRequisition> }): void {
		const {
			in_range_org_structure = false,
			in_range_final_approvers = [],
			above_range_org_structure = false,
			above_range_final_approvers = [],
			approvers_first = true,
		} = this.currentRequisition || {};

		const request: OfferRequisition = {
			in_range_org_structure,
			in_range_final_approvers,
			above_range_org_structure,
			above_range_final_approvers,
			approvers_first,
			...updatedValues,
		};
		this.offerService.update(request).subscribe(() => {
			this.loadData();
		});
	}

	private watchAutoApprovalChanges(): void {
		this.formGroup.valueChanges
			.pipe(takeUntil(this.ngUnsubscribe), startWith(this.formGroup.value), pairwise())
			.subscribe(
				([
					{ auto_approve: oldAutoApproval, number_of_days: oldNumberOfDays },
					{ auto_approve, number_of_days },
				]) => {
					if (oldAutoApproval !== auto_approve || oldNumberOfDays !== number_of_days) {
						this.updateAutoApprovalSettings({ auto_approve, number_of_days });
					}
					this.enableDisableNumberOfDaysInput({ isEnabled: auto_approve });
				},
			);
	}
}
