import { Injectable } from '@angular/core';
import { BREAK_POINTS } from '@shared/constants/general';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Injectable({
	providedIn: 'root',
})
export class CustomCarouselService {
	slidesToShow = 3;
	autoplay = true;
	autoplaySpeed = 3000;
	transitionSpeed = 500;
	currentSlide = this.slidesToShow;
	isTransitioning = false;
	autoplayInterval?: NodeJS.Timeout;
	slides: any[] = [];
	currentUserLanguage = '';
	isDocumentDirRTL = false;
	isHovering = false;
	isCanSlides = false;

	constructor(private currentUserService: CurrentUserService) {}

	initCustomCarousel({
		items,
		slidesToShow,
		autoplay,
		transitionSpeed,
		autoplaySpeed,
	}: {
		items: any;
		slidesToShow: number;
		autoplay: boolean;
		transitionSpeed: number;
		autoplaySpeed: number;
	}) {
		this.slidesToShow = slidesToShow;
		this.adjustSlidesToShowBasedOnWindowWidthSize();
		this.isDocumentDirRTL = document.dir === 'rtl';
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.isCanSlides = items.length > this.slidesToShow;
		if (this.isCanSlides) {
			this.currentSlide = this.slidesToShow;
			this.slides = [...items.slice(-this.slidesToShow), ...items, ...items.slice(0, this.slidesToShow)]; //to handle infinite scrolling
			this.autoplay = autoplay;
			this.transitionSpeed = transitionSpeed;
			this.autoplaySpeed = autoplaySpeed;
			if (this.autoplay === true) {
				this.startAutoplay();
			}
		} else {
			this.slides = items;
		}
	}

	adjustSlidesToShowBasedOnWindowWidthSize(): void {
		const screenWidth = window.innerWidth;
		if (screenWidth <= BREAK_POINTS.md) {
			this.slidesToShow = 1;
		} else if (screenWidth <= BREAK_POINTS.xl) {
			this.slidesToShow = 2;
		}
	}

	startAutoplay() {
		this.autoplayInterval = setInterval(() => this.nextSlide(), this.autoplaySpeed);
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

		if (this.currentSlide < this.slidesToShow - (this.slidesToShow - 1)) {
			setTimeout(() => {
				this.disableTransition();
				this.currentSlide = this.slides.length - (this.slidesToShow - 1) * this.slidesToShow; // Jump to the last real slide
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

		if (this.currentSlide >= this.slides.length - this.slidesToShow) {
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

	updateSlidePosition(enableTransition = true) {
		const wrapper = document.querySelector('.carousel-wrapper') as HTMLElement;
		const translateValue = (this.isDocumentDirRTL ? 1 : -1) * (this.currentSlide * (100 / this.slidesToShow));

		if (enableTransition) {
			this.enableTransition(wrapper);
		}
		wrapper.style.transform = `translateX(${translateValue}%)`;
	}

	enableTransition(wrapper: HTMLElement) {
		wrapper.style.transition = `transform ${this.transitionSpeed}ms ease-in-out`;
	}

	disableTransition() {
		const wrapper = document.querySelector('.carousel-wrapper') as HTMLElement;
		wrapper.style.transition = 'none';
	}

	finishTransition() {
		setTimeout(() => {
			this.isTransitioning = false;
			if (this.autoplay && !this.isHovering) {
				this.startAutoplay();
			}
		}, this.transitionSpeed);
	}

	setIsHovering({ isHovering }: { isHovering: boolean }): void {
		this.isHovering = isHovering;
		if (this.autoplay) {
			isHovering ? this.stopAutoplay() : this.startAutoplay();
		}
	}
}
