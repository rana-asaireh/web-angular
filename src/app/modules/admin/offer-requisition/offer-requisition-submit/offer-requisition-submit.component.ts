import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UsersService } from '../../users/services/users.service';
import { OfferRequisitionService } from '../services/offer-requisition.service';

@Component({
	selector: 'hyr-offer-requisition-submit',
	templateUrl: './offer-requisition-submit.component.html',
	styleUrls: ['./offer-requisition-submit.component.scss'],
})
export class OfferRequisitionSubmitComponent implements OnInit {
	type: string | null = '';
	action = 'create';
	users = [];
	currentOfferRequisition = {};
	constructor(
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private usersService: UsersService,
		private offerRequisitionService: OfferRequisitionService,
	) {}

	ngOnInit(): void {
		this.type = this.activatedRoute.snapshot.paramMap.get('type');
		this.usersService.getUsersList({}).subscribe((users: any) => {
			this.users = users.docs;
		});
		this.offerRequisitionService.get().subscribe((result: any) => {
			this.currentOfferRequisition = result;
		});
	}

	submitOrgStructureForm(data: any): void {
		const request = {
			org_structure: this.type === 'org',
			org_structure_approvers: [],
			final_approvers: [],
		};
		if (this.type === 'fixed') {
			request.final_approvers = data.levels.map((level: any) => {
				return {
					approvers: level.approvers.map((approver: any) => {
						return approver;
					}),
				};
			});
		} else if (this.type === 'org') {
			request.org_structure_approvers = data.levels.map((level: any) => {
				return {
					approvers: level.approvers.map((approver: any) => {
						return approver;
					}),
				};
			});
		}

		this.offerRequisitionService.update(request).subscribe(() => {
			setTimeout(() => {
				this.router.navigate(['/admin/offer-requisition']);
			}, 2000);
		});
	}
}
