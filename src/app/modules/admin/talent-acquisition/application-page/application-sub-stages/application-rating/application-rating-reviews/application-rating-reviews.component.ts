import { ToastService } from '@shared/services/toast/toast.service';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ApplicationRatingService } from '../services/application-rating.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
// import { ADMIN_ROLES } from '@shared/constants/roles';

@Component({
	selector: 'hyr-application-rating-reviews',
	templateUrl: './application-rating-reviews.component.html',
	styleUrls: ['./application-rating-reviews.component.scss'],
})
export class ApplicationRatingReviewsComponent implements OnInit {
	@Input() profileFields!: any;
	@Output() ratingSubmitted = new EventEmitter();
	canDoActionOnJobApplication = false;

	constructor(
		private ratingService: ApplicationRatingService,
		private toastService: ToastService,
		public currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.initRoles();
	}

	ratingSubmit(event: any): void {
		this.ratingService.submitRating(this.profileFields._id, event).subscribe((result: any) => {
			this.ratingSubmitted.emit(result);
			this.toastService.show('talent_acquisition.rating_submit_success', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}

	initRoles(): void {
		this.canDoActionOnJobApplication = this.currentUserService.canDoActionOnJobApplication();
	}
}
