import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { OFFER_REQUISITION_TYPE, REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { OfferRequisition } from '@shared/models/offer-requisition.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { UsersService } from '../../../users/services/users.service';
import { OfferRequisitionService } from '../services/offer-requisition.service';

@Component({
	selector: 'hyr-offer-requisition-submit',
	templateUrl: './offer-requisition-submit.component.html',
	styleUrls: ['./offer-requisition-submit.component.scss'],
})
export class OfferRequisitionSubmitComponent implements OnInit {
	type: string | null = '';
	users = [];
	loading = false;
	currentOfferRequisition: OfferRequisition | undefined;
	isApproverFirst = true;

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
		this.loadUsers();
		this.offerRequisitionService.get().subscribe((result: OfferRequisition) => {
			this.currentOfferRequisition = result;
		});

		this.activatedRoute.queryParams.subscribe(params => {
			this.isApproverFirst = params.approvers_first;
		});
	}

	loadUsers(searchQuery: any = ''): void {
		this.usersService.getUsersList({ name: searchQuery?.data?.term }).subscribe((users: any) => {
			this.users = users.docs;
		});
	}

	submitOfferRequisition(data: any): void {
		// initialize request payload
		const request: OfferRequisition = {
			org_structure: this.type === OFFER_REQUISITION_TYPE.ORGANIZATION,
			org_structure_approvers: [],
			final_approvers: [],
			approvers_first: true,
		};
		// if requisition type equals fixed then add final approvers
		if (this.type === OFFER_REQUISITION_TYPE.FIXED) {
			request.final_approvers = data.levels;
			// if requisition type equals fixed then add current org structure approvers to the request
			if (this.currentOfferRequisition && this.currentOfferRequisition.final_approvers) {
				request.org_structure_approvers = this.currentOfferRequisition?.org_structure_approvers;
			}
			// if requisition type equals org then add org structure approvers
		} else if (this.type === OFFER_REQUISITION_TYPE.ORGANIZATION) {
			if (this.currentOfferRequisition && this.currentOfferRequisition.final_approvers) {
				request.final_approvers = this.currentOfferRequisition?.final_approvers;
			}
			request.org_structure_approvers = data.levels;
		}
		this.currentOfferRequisition = request;
		this.loading = true;

		request.approvers_first = this.isApproverFirst;
		this.offerRequisitionService.update(request).subscribe(
			() => {
				this.toast.show(this.translate.instant('settings.offer_settings.offer_requisition_success'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				setTimeout(() => {
					this.loading = false;
					this.router.navigate(['/admin/offer-settings/offer-requisition']);
				}, REDIRECT_AFTER_TIME);
			},
			() => {
				this.loading = false;
				this.toast.show(this.translate.instant('settings.offer_settings.offer_requisition_failed'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}
}
