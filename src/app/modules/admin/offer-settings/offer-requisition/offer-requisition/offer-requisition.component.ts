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

@Component({
	selector: 'hyr-offer-requisition',
	templateUrl: './offer-requisition.component.html',
	styleUrls: ['./offer-requisition.component.scss'],
})
export class OfferRequisitionComponent implements OnInit {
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
		this.loadData();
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
		});
	}
	orgStructureModal(inRange: boolean): void {
		if (!this.modalService.hasOpenModals()) {
			const modal = this.modalService.open(OfferRequisitionOrgModalComponent, { centered: true });
			modal.result.then(
				(result: any) => {
					if (!result) {
						const request: OfferRequisition = {
							in_range_org_structure:
								inRange ||
								(this.currentRequisition ? this.currentRequisition?.in_range_org_structure : true),
							in_range_final_approvers: inRange
								? []
								: this.currentRequisition?.in_range_final_approvers || [],
							above_range_org_structure:
								!inRange ||
								(this.currentRequisition ? this.currentRequisition.above_range_org_structure : true),
							above_range_final_approvers: !inRange
								? []
								: this.currentRequisition?.above_range_final_approvers || [],
							approvers_first: this.formGroup.controls.approvers_first.value,
						};
						this.offerService.update(request).subscribe(() => {
							this.loadData();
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

	setApproversFirst(): void {
		if (this.currentRequisition) {
			this.currentRequisition.approvers_first = this.formGroup.controls.approvers_first.value;
		}
		this.offerService.update(this.currentRequisition).subscribe(() => {
			this.loadData();
		});
	}

	viewFixed({ inRange }: { inRange: boolean }): void {
		this.router.navigate([`/admin/offer-settings/offer-requisition/fixed`], {
			queryParams: { approvers_first: this.formGroup.controls.approvers_first.value, in_range: inRange },
		});
	}

	toggleCheckboxInTheSameSectionOff(data: { checkboxKey: string }): void {
		this.formGroup?.controls?.[data.checkboxKey]?.patchValue(false);
	}
}
