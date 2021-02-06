import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Checkbox } from 'src/app/shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { OfferRequisitionService } from '../services/offer-requisition.service';
import { OfferRequisitionOrgModalComponent } from './offer-requisition-org-modal/offer-requisition-org-modal.component';

@Component({
	selector: 'hyr-offer-requisition',
	templateUrl: './offer-requisition.component.html',
	styleUrls: ['./offer-requisition.component.scss'],
})
export class OfferRequisitionComponent implements OnInit {
	formGroup = new FormGroup({});
	currentRequisition = { org_structure: false };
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
	constructor(
		public modalService: NgbModal,
		private inputsService: InputsGeneratorService,
		private offerService: OfferRequisitionService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.formGroup = this.inputsService.generateFormGroup([this.fixedCheckBox, this.orgCheckBox]);
		this.loadData();
	}
	loadData(): void {
		this.offerService.get().subscribe((result: any) => {
			this.currentRequisition = result;
			if (result.org_structure) {
				this.formGroup.get('org-check')?.patchValue(true);
				this.formGroup.get('fixed-check')?.patchValue(false);
			} else {
				if (result.final_approvers && result.final_approvers.length) {
					this.formGroup.get('org-check')?.patchValue(false);
					this.formGroup.get('fixed-check')?.patchValue(true);
				}
			}
		});
	}
	orgBased(): void {
		const modal = this.modalService.open(OfferRequisitionOrgModalComponent, { centered: true });
		modal.result.then(
			(result: any) => {
				if (!result) {
					if (this.currentRequisition && this.currentRequisition.org_structure) {
						this.currentRequisition.org_structure = true;
					}

					this.offerService.update(this.currentRequisition).subscribe(() => {
						this.loadData();
					});
				} else {
					this.router.navigate(['/admin/offer-requisition/org']);
				}
			},
			() => {},
		);
	}
}
