import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from 'src/app/shared/constants';
import { OfferRequisition } from 'src/app/shared/models/offer-requisition.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { UsersService } from '../../../users/services/users.service';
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
	currentOfferRequisition: OfferRequisition | undefined;
	constructor(
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private usersService: UsersService,
		private offerRequisitionService: OfferRequisitionService,
		private toast: ToastService,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.type = this.activatedRoute.snapshot.paramMap.get('type');
		this.usersService.getUsersList({}).subscribe((users: any) => {
			this.users = users.docs;
		});
		this.offerRequisitionService.get().subscribe((result: OfferRequisition) => {
			this.currentOfferRequisition = result;
		});
	}

	submitOrgStructureForm(data: any): void {
		const request: OfferRequisition = {
			org_structure: this.type === 'org',
			org_structure_approvers: [],
			final_approvers: [],
		};
		if (this.type === 'fixed') {
			if (this.currentOfferRequisition && this.currentOfferRequisition.final_approvers) {
				request.org_structure_approvers = this.currentOfferRequisition?.org_structure_approvers;
			}
			request.final_approvers = data.levels;
		} else if (this.type === 'org') {
			if (this.currentOfferRequisition && this.currentOfferRequisition.final_approvers) {
				request.final_approvers = this.currentOfferRequisition?.final_approvers;
			}
			request.org_structure_approvers = data.levels;
		}
		this.offerRequisitionService.update(request).subscribe(
			() => {
				this.toast.show(this.translate.instant('settings.offer_settings.offer_requisition_success'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				setTimeout(() => {
					this.router.navigate(['/admin/offer-settings/offer-requisition']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.toast.show(this.translate.instant('settings.offer_settings.offer_requisition_failed'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}
}
