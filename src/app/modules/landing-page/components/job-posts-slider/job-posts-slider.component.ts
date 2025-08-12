import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { CustomCarouselService } from '@shared/services/custom-carousel.service';

@Component({
	selector: 'hyr-job-posts-slider',
	templateUrl: './job-posts-slider.component.html',
	styleUrls: ['./job-posts-slider.component.scss'],
})
export class JobPostsSliderComponent implements OnInit, OnDestroy {
	@Input() spacing: '1' | '2' | '3' | '4' | '5' = '3';
	@Input() slidestoshow = 3;
	@Input() autoplay = true;
	@Input() autoplayspeed = '3000';
	@Input() transitionspeed = '500';
	@Input() limit = '5';
	currentUserLanguage = '';
	isLoading = true;
	isCanSlides = false;

	constructor(
		private jobSeekerJobsService: JobSeekerJobsService,
		public customCarouselService: CustomCarouselService,
	) {}

	ngOnInit() {
		this.getJobsList();
	}

	getJobsList(): void {
		this.jobSeekerJobsService
			.getJobsList({ page: 1, sort: 'publishing_date:-1', limit: +this.limit })
			.subscribe(data => {
				this.customCarouselService.initCustomCarousel({
					items: data.docs,
					slidesToShow: +this.slidestoshow,
					autoplay: this.autoplay === true,
					autoplaySpeed: +this.autoplayspeed,
					transitionSpeed: +this.transitionspeed,
				});
				this.isLoading = false;
				this.getIsCanSlides();
			});
	}

	getIsCanSlides() {
		this.isCanSlides = this.customCarouselService.isCanSlides;
	}

	prevSlide() {
		this.customCarouselService.prevSlide();
	}

	nextSlide() {
		this.customCarouselService.nextSlide();
	}

	mouseenter() {
		this.customCarouselService.setIsHovering({ isHovering: true });
	}

	mouseleave() {
		this.customCarouselService.setIsHovering({ isHovering: false });
	}

	ngOnDestroy() {
		this.customCarouselService.stopAutoplay();
	}
}
