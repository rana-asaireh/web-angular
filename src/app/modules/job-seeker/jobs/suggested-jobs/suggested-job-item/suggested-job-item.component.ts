import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { SuggestedJobItem } from '@shared/models/suggested-jobs.model';

@Component({
	selector: 'hyr-suggested-job-item',
	templateUrl: './suggested-job-item.component.html',
	styleUrls: ['./suggested-job-item.component.scss'],
})
export class SuggestedJobItemComponent implements OnInit {
	@Input() suggestedJobItem!: SuggestedJobItem;
	jobPost!: JobPostGETModel;

	constructor(
		private router: Router,
		private activatedRoute: ActivatedRoute,
		private modalService: NgbModal,
		public translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.jobPost = this.suggestedJobItem.job_post;
	}

	openSocialSharePopup(): void {
		const modal = this.modalService.open(SocialButtonsComponent);
		modal.componentInstance.url =
			window.location.origin +
			this.router
				.createUrlTree(['details', this.jobPost._id], {
					relativeTo: this.activatedRoute,
				})
				.toString();
		modal.result.then(() => {}).catch(() => {});
	}
}
