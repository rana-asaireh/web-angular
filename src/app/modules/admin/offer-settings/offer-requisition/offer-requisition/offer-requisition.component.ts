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
	fixedCheckBox = new Checkbox({
		key: 'fixed-check',
		label: '',
		config: {
			hideTopLabel: true,
			isCard: false,
		},
	});
	orgCheckBox = new Checkbox({
		key: 'org-check',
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
			this.fixedCheckBox,
			this.orgCheckBox,
			this.isApproverFirst,
		]);
		this.loadData();
	}
	loadData(): void {
		this.offerService.get().subscribe((result: OfferRequisition) => {
			this.currentRequisition = result;
			this.formGroup.get('org-check')?.patchValue(this.currentRequisition.org_structure);
			this.formGroup.get('fixed-check')?.patchValue(!this.currentRequisition.org_structure);
			console.log(this.currentRequisition.approvers_first);
			console.log(this.formGroup.get('approvers_first'));
			this.formGroup.get('approvers_first')?.patchValue(this.currentRequisition.approvers_first);
		});
	}
	orgStructureModal(): void {
		const modal = this.modalService.open(OfferRequisitionOrgModalComponent, { centered: true });
		modal.result.then(
			(result: any) => {
				if (!result) {
					if (this.currentRequisition && this.currentRequisition.hasOwnProperty('org_structure')) {
						this.currentRequisition.org_structure = true;
						this.currentRequisition.org_structure_approvers = [];
						console.log(typeof this.formGroup.controls.approvers_first.value);
						this.currentRequisition.approvers_first = this.formGroup.controls.approvers_first.value;
					}

					this.offerService.update(this.currentRequisition).subscribe(() => {
						this.loadData();
					});
				} else {
					this.router.navigate(['/admin/offer-settings/offer-requisition/org'], {
						queryParams: { approvers_first: this.formGroup.controls.approvers_first.value },
					});
				}
			},
			() => {},
		);
	}

	isApproverUpdated($event: any): void {
		console.log($event.value);
		console.log(this.formGroup.controls.approvers_first);
		this.formGroup.controls.approvers_first.patchValue($event.value);
	}
}
