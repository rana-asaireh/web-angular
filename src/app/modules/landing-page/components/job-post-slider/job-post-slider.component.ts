import { Component, OnInit, OnDestroy, TemplateRef, ContentChild, Input } from '@angular/core';
import { JobSeekerJobsService } from 'src/app/modules/job-seeker/jobs/job-seeker-jobs.service';
import { CustomCarouselService } from '../../../../shared/services/custom-carousel..service';

@Component({
	selector: 'hyr-job-post-slider',
	templateUrl: './job-post-slider.component.html',
	styleUrls: ['./job-post-slider.component.scss'],
})
export class JobPostSliderComponent implements OnInit, OnDestroy {
	@Input() spacing: '1' | '2' | '3' | '4' | '5' = '3';
	@Input() slidesToShow = 3;
	@Input() autoplay: boolean | 'false' | 'true' = true;
	@Input() autoplaySpeed = 3000;
	@Input() transitionSpeed = 500;
	@Input() limit = '5';
	@ContentChild('cardTemplate') cardTemplateRef!: TemplateRef<any>;
	currentUserLanguage = '';
	isLoading = true;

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
					slidesToShow: this.slidesToShow,
					autoplay: this.autoplay === true || this.autoplay === 'true',
				});
				this.isLoading = false;
			});
	}

	prevSlide() {
		this.customCarouselService.prevSlide();
	}

	nextSlide() {
		this.customCarouselService.nextSlide();
	}

	mouseenter() {
		this.customCarouselService.setIsHovering({ isHovering: true });
		if (this.autoplay === true || this.autoplay === 'true') {
			this.customCarouselService.stopAutoplay();
		}
	}

	mouseleave() {
		this.customCarouselService.setIsHovering({ isHovering: false });
		if (this.autoplay === true || this.autoplay === 'true') {
			this.customCarouselService.startAutoplay();
		}
	}

	ngOnDestroy() {
		this.customCarouselService.stopAutoplay();
	}
}
