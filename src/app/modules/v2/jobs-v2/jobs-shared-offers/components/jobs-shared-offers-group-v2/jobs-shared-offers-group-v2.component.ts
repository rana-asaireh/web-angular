import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JobOffers } from '@shared/models/shared-offers.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Router } from '@angular/router';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';

@Component({
	selector: 'hyr-jobs-shared-offers-group-v2',
	templateUrl: './jobs-shared-offers-group-v2.component.html',
	styleUrls: ['./jobs-shared-offers-group-v2.component.scss'],
})
export class JobsSharedOffersGroupV2Component implements OnInit {
	@Input() sharedOffers!: JobOffers;
	@Input() websiteSettings?: WebsiteSettings;
	@Input() isSharedWithCandidate = false;
	@Output() offerUpdated: EventEmitter<any> = new EventEmitter();
	isSuperAdmin = false;
	canViewEvaluationForms = false;
	canViewApplicationDocuments = false;
	applicantAvatar = '';
	SHARED_ITEM_STATUS = SHARED_ITEM_STATUS;

	constructor(private currentUserService: CurrentUserService, private router: Router) {}

	ngOnInit(): void {
		this.loadPermissions();
	}

	loadPermissions(): void {
		this.isSuperAdmin = this.currentUserService.isSuperAdmin();
		this.canViewEvaluationForms = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_OFFER_VIEW_EVALUATION_FORMS,
		);
		this.canViewApplicationDocuments = this.currentUserService.hasPermission(
			ADMIN_ROLES.JOB_OFFER_VIEW_UPLOADED_DOCUMENTS,
		);
	}

	viewJobDetails(jobId: string): void {
		this.router.navigateByUrl(`/jobs/details/${jobId}`);
	}
}
