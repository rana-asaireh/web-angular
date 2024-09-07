import { Injectable } from '@angular/core';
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

	constructor(private currentUserService: CurrentUserService) {}

	initCustomCarousel({ items, slidesToShow, autoplay }: { items: any; slidesToShow: number; autoplay: boolean }) {
		this.isDocumentDirRTL = document.dir === 'rtl';
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.currentSlide = this.slidesToShow;
		this.slides = [...items.slice(-this.slidesToShow), ...items, ...items.slice(0, this.slidesToShow)]; //to handle infinite scrolling
		this.slidesToShow = slidesToShow;
		this.autoplay = autoplay;
		if (this.autoplay === true) {
			this.startAutoplay();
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

		if (this.currentSlide < this.slidesToShow) {
			setTimeout(() => {
				this.disableTransition();
				this.currentSlide = this.slides.length - 2 * this.slidesToShow; // Jump to the last real slide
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
	}
}
