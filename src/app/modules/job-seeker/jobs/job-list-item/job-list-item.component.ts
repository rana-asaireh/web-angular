import { Component, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SocialButtonsComponent } from '@shared/components/social-buttons/social-buttons.component';

@Component({
	selector: 'hyr-job-list-item',
	templateUrl: './job-list-item.component.html',
	styleUrls: ['./job-list-item.component.scss'],
})
export class JobListItemComponent {
	@Input() jobPost: any;

	constructor(private router: Router, private activatedRoute: ActivatedRoute, private modalService: NgbModal) {}

	getFullURL(jobPost: any): string {
		const url = this.router
			.createUrlTree(['details', jobPost._id], {
				relativeTo: this.activatedRoute,
			})
			.toString();
		return url;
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
