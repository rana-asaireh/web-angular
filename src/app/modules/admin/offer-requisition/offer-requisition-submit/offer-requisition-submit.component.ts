import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ALERT_TYPES } from 'src/app/shared/components/alert/alert.component';
import { OrgStructure } from 'src/app/shared/models/org-structure';
import { OrgStructureService } from '../../org-structure/service/org-structure.service';

@Component({
	selector: 'hyr-offer-requisition-submit',
	templateUrl: './offer-requisition-submit.component.html',
	styleUrls: ['./offer-requisition-submit.component.scss'],
})
export class OfferRequisitionSubmitComponent implements OnInit {
	isLoading = false;
	errorMsg = '';
	successMsg = '';
	orgItemId: string | null = '';
	action = 'create';
	alertType = ALERT_TYPES.SUCCESS;
	orgItemDetails: OrgStructure = {
		name: '',
		levels: [],
		_id: '',
	};
	constructor(
		private orgStructureService: OrgStructureService,
		private router: Router,
		private activatedRoute: ActivatedRoute,
	) {
		this.orgItemId = this.activatedRoute.snapshot.paramMap.get('id');
	}

	ngOnInit(): void {
		if (this.orgItemId) {
			this.action = 'update';
			this.getOrgStructureDetails();
		}
	}

	getOrgStructureDetails(): void {
		// get org structure item details
		this.orgStructureService.getItem(this.orgItemId).subscribe(
			(data: OrgStructure) => {
				this.orgItemDetails = data;
			},
			() => {},
		);
	}

	submitOrgStructureForm(orgStructureFormData: any): void {
		this.isLoading = true;
		this.errorMsg = '';
		this.successMsg = '';

		if (this.action === 'create') {
			this.orgStructureService.create(orgStructureFormData).subscribe(
				() => {
					this.successMsg = 'settings.org_structure.new_org_structure_form_added_successfully';
					this.isLoading = false;
					// redirect to list after success
					setTimeout(() => {
						this.router.navigate(['/admin/org-structure']);
					}, 2000);
				},
				error => {
					this.isLoading = false;
					this.errorMsg = error?.error?.message;
				},
			);
		} else {
			this.orgStructureService.update(orgStructureFormData, this.orgItemId).subscribe(
				data => {
					this.successMsg = 'settings.org_structure.org_structure_form_updated_successfully';
					this.isLoading = false;
					this.orgItemDetails = data;
					this.alertType = ALERT_TYPES.SUCCESS;
					// redirect to list after success
					setTimeout(() => {
						this.router.navigate(['/admin/org-structure']);
					}, 2000);
				},
				error => {
					this.alertType = ALERT_TYPES.ERROR;
					this.isLoading = false;
					this.errorMsg = error?.error?.message;
				},
			);
		}
	}
}
