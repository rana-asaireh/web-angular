import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { OfferRequisition } from '@shared/models/offer-requisition.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { OfferRequisitionService } from '../services/offer-requisition.service';
import { REDIRECT_AFTER_TIME } from '@shared/constants/general';
import { OFFER_REQUISITION_TYPE } from '@shared/constants/stages';

@Component({
	selector: 'hyr-offer-requisition-submit',
	templateUrl: './offer-requisition-submit.component.html',
	styleUrls: ['./offer-requisition-submit.component.scss'],
})
export class OfferRequisitionSubmitComponent implements OnInit {
	type: string | null = '';
	loading = false;
	currentOfferRequisition: OfferRequisition | undefined;
	isApproverFirst = true;
	loaded = false;
	inRange = false;
	autoApprove = false;
	numberOfDays = 0;
	constructor(
		private activatedRoute: ActivatedRoute,
		private router: Router,
		private offerRequisitionService: OfferRequisitionService,
		private toast: ToastService,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.type = this.activatedRoute.snapshot.paramMap.get('type');
		this.activatedRoute.queryParams.subscribe(params => {
			const { approvers_first, in_range, auto_approve, number_of_days } = params;
			this.isApproverFirst = approvers_first === 'true';
			this.inRange = in_range === 'true';
			this.autoApprove = auto_approve === 'true';
			this.numberOfDays = number_of_days ? +number_of_days : 0;
		});
		this.loadOfferRequisition();
	}

	loadOfferRequisition(): void {
		this.offerRequisitionService.get().subscribe(
			(result: OfferRequisition) => {
				this.currentOfferRequisition = result;
				this.loaded = true;
			},
			() => {
				this.loaded = true;
			},
		);
	}

	submitOfferRequisition(data: any): void {
		// initialize request payload
		const request: OfferRequisition = {
			in_range_org_structure: true,
			in_range_final_approvers: [],
			above_range_org_structure: true,
			above_range_final_approvers: [],
			approvers_first: this.isApproverFirst,
		};
		if (this.inRange) {
			request.in_range_org_structure = this.type === OFFER_REQUISITION_TYPE.ORGANIZATION;
			request.in_range_final_approvers = data.levels;
			request.above_range_org_structure = this.currentOfferRequisition
				? this.currentOfferRequisition.above_range_org_structure
				: true;
			request.above_range_final_approvers = this.currentOfferRequisition?.above_range_final_approvers || [];
		} else {
			request.above_range_org_structure = this.type === OFFER_REQUISITION_TYPE.ORGANIZATION;
			request.above_range_final_approvers = data.levels;
			request.in_range_org_structure = this.currentOfferRequisition
				? this.currentOfferRequisition.in_range_org_structure
				: true;
			request.in_range_final_approvers = this.currentOfferRequisition?.in_range_final_approvers || [];
		}
		this.currentOfferRequisition = request;
		this.loading = true;
		this.offerRequisitionService
			.update({ ...request, auto_approve: this.autoApprove, number_of_days: this.numberOfDays })
			.subscribe(
				() => {
					this.toast.show(this.translate.instant('settings.offer_settings.offer_requisition_success'), {
						classname: 'bg-success text-light',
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
					});
				},
			);
	}
}
