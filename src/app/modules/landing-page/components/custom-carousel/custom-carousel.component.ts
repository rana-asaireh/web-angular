import { Component, OnInit, OnDestroy, TemplateRef, ContentChild, Input } from '@angular/core';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';

@Component({
	selector: 'hyr-custom-carousel',
	templateUrl: './custom-carousel.component.html',
	styleUrls: ['./custom-carousel.component.scss'],
})
export class CustomCarouselComponent implements OnInit, OnDestroy {
	@Input() spacing: '1' | '2' | '3' | '4' | '5' = '3';
	@Input() slidesToShow = 3;
	@Input() autoplay: boolean | 'false' | 'true' = true;
	@Input() autoplaySpeed = 3000;
	@Input() transitionSpeed = 500;
	@Input() limit = '5';
	@ContentChild('cardTemplate') cardTemplateRef!: TemplateRef<any>;
	currentSlide = this.slidesToShow; // Start at the first set of real slides after the cloned ones
	isTransitioning = false;
	autoplayInterval?: number;
	jobPostSlides: JobPostGETModel[] = [];
	currentUserLanguage = '';
	isLoading = true;
	jobPostList: JobPostGETModel[] = [];
	isDocumentDirRTL = false;

	constructor(private jobSeekerJobsService: JobSeekerJobsService, private currentUserService: CurrentUserService) {}

	ngOnInit() {
		this.isDocumentDirRTL = document.dir === 'rtl';
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.currentSlide = this.slidesToShow; // Set the initial position to the first real slide
		this.getJobsList();
	}

	getJobsList(): any {
		const params = {
			page: 1,
			sort: 'publishing_date:-1',
			limit: +this.limit,
		};
		this.jobSeekerJobsService.getJobsList(params).subscribe(data => {
			this.jobPostList = data.docs;
			this.jobPostSlides = [
				...this.getClonedSlides('start'),
				...this.jobPostList,
				...this.getClonedSlides('end'),
			];
			this.isLoading = false;
			if (this.autoplay) {
				this.startAutoplay();
			}
		});
	}

	startAutoplay() {
		this.autoplayInterval = window.setInterval(() => this.nextSlide(), this.autoplaySpeed);
	}

	stopAutoplay() {
		if (this.autoplayInterval) {
			clearInterval(this.autoplayInterval);
		}
	}

	prevSlide() {
		if (this.isTransitioning) {
			return;
		}
		this.isTransitioning = true;
		this.stopAutoplay();

		this.currentSlide--;
		this.updateSlidePosition();

		if (this.currentSlide < this.slidesToShow) {
			setTimeout(() => {
				this.disableTransition();
				this.currentSlide = this.jobPostSlides.length - 2 * this.slidesToShow; // Jump to the last real slide
				this.updateSlidePosition(false);
				this.finishTransition();
			}, this.transitionSpeed);
		} else {
			this.finishTransition();
		}
	}

	nextSlide() {
		if (this.isTransitioning) {
			return;
		}
		this.isTransitioning = true;
		this.stopAutoplay();

		this.currentSlide++;
		this.updateSlidePosition();

		if (this.currentSlide >= this.jobPostSlides.length - this.slidesToShow) {
			setTimeout(() => {
				this.disableTransition();
				this.currentSlide = this.slidesToShow; // Jump to the first real slide
				this.updateSlidePosition(false);
				this.finishTransition();
			}, this.transitionSpeed);
		} else {
			this.finishTransition();
		}
	}

	private updateSlidePosition(enableTransition = true) {
		const wrapper = document.querySelector('.carousel-wrapper') as HTMLElement;
		const translateValue = (this.isDocumentDirRTL ? 1 : -1) * (this.currentSlide * (100 / this.slidesToShow));

		if (enableTransition) {
			this.enableTransition(wrapper);
		}
		wrapper.style.transform = `translateX(${translateValue}%)`;
	}

	private enableTransition(wrapper: HTMLElement) {
		wrapper.style.transition = `transform ${this.transitionSpeed}ms ease-in-out`;
	}

	private disableTransition() {
		const wrapper = document.querySelector('.carousel-wrapper') as HTMLElement;
		wrapper.style.transition = 'none';
	}

	private finishTransition() {
		setTimeout(() => {
			this.isTransitioning = false;
			if (this.autoplay) {
				this.startAutoplay();
			}
		}, this.transitionSpeed);
	}

	private getClonedSlides(position: 'start' | 'end') {
		if (position === 'start') {
			return this.jobPostList.slice(-this.slidesToShow);
		} else {
			return this.jobPostList.slice(0, this.slidesToShow);
		}
	}

	ngOnDestroy() {
		this.stopAutoplay();
	}
}
