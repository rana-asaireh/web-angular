import { Component, OnDestroy, OnInit } from '@angular/core';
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
import { Subject } from 'rxjs';
import { debounceTime, pairwise, startWith, takeUntil } from 'rxjs/operators';
import { DEBOUNCE_TIME } from '@shared/constants/general';

@Component({
	selector: 'hyr-offer-requisition',
	templateUrl: './offer-requisition.component.html',
	styleUrls: ['./offer-requisition.component.scss'],
})
export class OfferRequisitionComponent implements OnInit, OnDestroy {
	private readonly offerRequisitionSubscription$ = new Subject<void>();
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
	autoApprovalAfterDaysInput!: DynamicInput;

	constructor(
		public modalService: NgbModal,
		private inputsService: InputsGeneratorService,
		private offerService: OfferRequisitionService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputsService.generateFormGroup([
			this.inRangeFixedCheckBox,
			this.inRangeOrgCheckBox,
			this.aboveRangeFixedCheckBox,
			this.aboveRangeOrgCheckBox,
			this.isApproverFirst,
		]);
		this.loadData({ isFirstTimeLoad: true });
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
			label: 'settings.offer_settings.enable_auto_approval',
			value: enableAutoApproval,
			type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
			config: {
				hideTopLabel: true,
				isSwitch: true,
			},
		};

		this.autoApprovalAfterDaysInput = {
			key: 'number_of_days',
			label: 'settings.offer_settings.auto_approval_trigger_after_days',
			answer: [autoApprovalAfterDays?.toString() || ''],
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			placeholder: 'Enter',
			validations: {
				isFloat: true,
				min: 1,
			},
			config: {
				isDisabled: !enableAutoApproval,
			},
		};
	}
	loadData({ isFirstTimeLoad }: { isFirstTimeLoad?: boolean } = {}): void {
		this.offerService.get().subscribe((result: OfferRequisition) => {
			this.currentRequisition = result;

			const {
				in_range_org_structure,
				above_range_org_structure,
				approvers_first,
				auto_approve,
				number_of_days,
			} = result;

			this.formGroup.patchValue({
				in_range_fixed_check: !in_range_org_structure,
				in_range_org_check: in_range_org_structure,
				above_range_fixed_check: !above_range_org_structure,
				above_range_org_check: above_range_org_structure,
				approvers_first,
			});

			this.initializeAutoApprovalInputs({
				enableAutoApproval: !!auto_approve,
				autoApprovalAfterDays: number_of_days || 1,
			});

			if (isFirstTimeLoad) {
				setTimeout(() => {
					this.watchAutoApprovalChanges();
				});
			}
		});
	}

	enableDisableAutoApprovalAfterDaysInput({ autoApprove }: { autoApprove: boolean }): void {
		const control = this.formGroup.get('number_of_days');
		autoApprove ? control?.enable() : control?.disable();
	}

	get autoApprovalData(): { auto_approve: boolean; number_of_days: number } {
		const { auto_approve, number_of_days } = this.formGroup.getRawValue();
		return {
			auto_approve: !!auto_approve,
			number_of_days: number_of_days || 0,
		};
	}
	orgStructureModal({ inRange }: { inRange: boolean }): void {
		if (!this.modalService.hasOpenModals()) {
			const modal = this.modalService.open(OfferRequisitionOrgModalComponent, { centered: true });
			modal.result.then(
				(result: any) => {
					const approversFirst = this.formGroup.controls.approvers_first.value;
					if (!result) {
						const {
							in_range_org_structure,
							in_range_final_approvers,
							above_range_org_structure,
							above_range_final_approvers,
						} = this.currentRequisition || {};

						const updatedValues = {
							in_range_org_structure: (inRange || in_range_org_structure) ?? true,
							in_range_final_approvers: inRange ? [] : in_range_final_approvers ?? [],
							above_range_org_structure: (!inRange || above_range_org_structure) ?? true,
							above_range_final_approvers: !inRange ? [] : above_range_final_approvers ?? [],
							approvers_first: approversFirst,
						};

						this.updateRequisition({ updatedValues });
					} else {
						this.router.navigate(['/admin/offer-settings/offer-requisition/org'], {
							queryParams: {
								approvers_first: approversFirst,
								in_range: inRange,
								...this.autoApprovalData,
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
			queryParams: {
				approvers_first: this.formGroup.controls.approvers_first.value,
				in_range: inRange,
				...this.autoApprovalData,
			},
		});
	}

	updateAutoApprovalSettings({
		auto_approve,
		number_of_days,
	}: {
		auto_approve: boolean;
		number_of_days: number;
	}): void {
		this.updateRequisition({
			updatedValues: { auto_approve: !!auto_approve, number_of_days: number_of_days || 1 },
		});
	}

	updateRequisition({ updatedValues }: { updatedValues: Partial<OfferRequisition> }): void {
		const {
			in_range_org_structure = false,
			in_range_final_approvers = [],
			above_range_org_structure = false,
			above_range_final_approvers = [],
			approvers_first = true,
			auto_approve,
			number_of_days,
		} = this.currentRequisition || {};

		const request: OfferRequisition = {
			in_range_org_structure,
			in_range_final_approvers,
			above_range_org_structure,
			above_range_final_approvers,
			approvers_first,
			auto_approve,
			number_of_days,
			...updatedValues,
		};
		this.offerService.update(request).subscribe(() => {
			this.loadData();
		});
	}

	watchAutoApprovalChanges(): void {
		this.formGroup.valueChanges
			.pipe(
				startWith(this.formGroup.value),
				pairwise(),
				takeUntil(this.offerRequisitionSubscription$),
				debounceTime(DEBOUNCE_TIME),
			)
			.subscribe(
				([
					{ auto_approve: oldAutoApprove, number_of_days: oldNumberOfDays },
					{ auto_approve: currentAutoApprove, number_of_days: currentNumberOfDays },
				]) => {
					if (
						oldAutoApprove !== currentAutoApprove ||
						(oldNumberOfDays !== currentNumberOfDays && +currentNumberOfDays !== 0)
					) {
						this.updateAutoApprovalSettings({
							auto_approve: currentAutoApprove,
							number_of_days: currentNumberOfDays,
						});
						this.enableDisableAutoApprovalAfterDaysInput({ autoApprove: currentAutoApprove });
					}
				},
			);
	}

	ngOnDestroy(): void {
		this.offerRequisitionSubscription$.next();
		this.offerRequisitionSubscription$.complete();
	}
}
