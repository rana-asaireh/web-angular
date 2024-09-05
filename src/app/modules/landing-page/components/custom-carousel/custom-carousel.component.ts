import { Component, OnInit, OnDestroy, TemplateRef, ContentChild, Input } from '@angular/core';

@Component({
	selector: 'hyr-custom-carousel',
	templateUrl: './custom-carousel.component.html',
	styleUrls: ['./custom-carousel.component.scss'],
})
export class CustomCarouselComponent implements OnInit, OnDestroy {
	@Input() spacing: '1' | '2' | '3' | '4' | '5' = '3';
	@Input() slidesToShow = 3;
	@Input() autoplay = true;
	@Input() autoplaySpeed = 3000;
	@Input() transitionSpeed = 500;
	@ContentChild('cardTemplate') cardTemplateRef!: TemplateRef<any>;

	jobs = [
		{ title: 'Software Engineer', location: 'Riyadh, Saudi Arabia', date: '13 August, 2022' },
		{ title: 'Dog Trainer', location: 'Riyadh, Saudi Arabia', date: '13 August, 2022' },
		{ title: 'President Of Sales', location: 'Riyadh, Saudi Arabia', date: '13 August, 2022' },
		{ title: 'Project Manager', location: 'Jeddah, Saudi Arabia', date: '15 August, 2022' },
		{ title: 'Marketing Director', location: 'Dubai, UAE', date: '16 August, 2022' },
	];

	currentSlide = this.slidesToShow; // Start at the first set of real slides after the cloned ones
	isTransitioning = false;
	private autoplayInterval?: number;

	ngOnInit() {
		// Clone slides for infinite looping
		this.jobs = [...this.getClonedSlides('start'), ...this.jobs, ...this.getClonedSlides('end')];
		this.currentSlide = this.slidesToShow; // Set the initial position to the first real slide
		if (this.autoplay) {
			this.startAutoplay();
		}
	}

	ngOnDestroy() {
		this.stopAutoplay();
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
				this.currentSlide = this.jobs.length - 2 * this.slidesToShow; // Jump to the last real slide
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

		if (this.currentSlide >= this.jobs.length - this.slidesToShow) {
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
		const translateValue = -(this.currentSlide * (100 / this.slidesToShow));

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
			return this.jobs.slice(-this.slidesToShow);
		} else {
			return this.jobs.slice(0, this.slidesToShow);
		}
	}
}
