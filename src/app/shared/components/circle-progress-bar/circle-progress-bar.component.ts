import { AfterViewInit, Component, ElementRef, Input, OnDestroy, ViewChild } from '@angular/core';
import { NUMBER_ROUND_1_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-circle-progress-bar',
	templateUrl: './circle-progress-bar.component.html',
	styleUrls: ['./circle-progress-bar.component.scss'],
})
export class CircleProgressBarComponent implements AfterViewInit, OnDestroy {
	@Input() size: 'sm' | 'md' | 'lg' = 'md';
	@Input() value = 0;
	@Input() color = '';
	@Input() textColor = '';
	@Input() label = '';
	@ViewChild('canvas', { read: ElementRef }) canvas!: ElementRef;
	NUMBER_ROUND_1_DIGITS = NUMBER_ROUND_1_DIGITS;
	sizeRadius = {
		sm: 35,
		md: 50,
		lg: 80,
	};

	sizeHeight = {
		sm: 75,
		md: 111,
		lg: 180,
	};

	sizeFont = {
		sm: 'fs-14',
		md: 'fs-18',
		lg: 'fs-36',
	};

	titleSizeFont = {
		sm: 'fs-10',
		md: 'fs-14',
		lg: 'fs-30',
	};
	@Input() isAnimation = false;

	private rotationAngle = 0;
	private animationId = 0;

	ngAfterViewInit(): void {
		if (this.isAnimation) {
			this.startContinuousAnimation();
		} else {
			this.drawBar();
		}
	}

	startContinuousAnimation(): void {
		const animateLoop = () => {
			// Increment the angle to make the gradient move.
			this.rotationAngle = (this.rotationAngle + 2) % 360;
			this.drawAnimatedGradient(this.rotationAngle);
			this.animationId = requestAnimationFrame(animateLoop);
		};
		this.animationId = requestAnimationFrame(animateLoop);
	}

	drawBar(): void {
		const canvas = this.canvas.nativeElement;
		const context = canvas.getContext('2d');
		const posX = canvas.width / 2;
		const posY = canvas.height / 2;
		const radius = this.sizeRadius[this.size];
		context.clearRect(0, 0, canvas.width, canvas.height);
		const gradientFunctionParams = this.size !== 'lg' ? [0, 40, 0, 160] : [0, 100, 0, 210];
		const gradient = context.createLinearGradient(...gradientFunctionParams);
		const primaryColor = this.color
			? this.color
			: getComputedStyle(document.documentElement).getPropertyValue('--primary');
		const primaryLightColor = primaryColor + '30';
		gradient.addColorStop(1, primaryColor);
		gradient.addColorStop(0.5, primaryLightColor);
		gradient.addColorStop(0, primaryColor);
		// draw main canvas circle
		context.beginPath();
		context.arc(posX, posY, radius, (Math.PI / 180) * 270, (Math.PI / 180) * (270 + 360));
		context.strokeStyle = '#f1f1f1';
		context.lineWidth = '4';
		context.stroke();

		// draw colored canvas value
		context.beginPath();
		context.strokeStyle = gradient;
		context.arc(posX, posY, radius, (Math.PI / 180) * 270, (Math.PI / 180) * (270 + 3.6 * Math.round(this.value)));
		context.stroke();
	}

	drawAnimatedGradient(angle: number): void {
		const canvas = this.canvas.nativeElement;
		const context = canvas.getContext('2d');
		if (!context) {
			return;
		}

		const posX = canvas.width / 2;
		const posY = canvas.height / 2;
		const radius = this.sizeRadius[this.size];
		context.clearRect(0, 0, canvas.width, canvas.height);

		// The gradient's start angle is updated in each frame
		const gradient = context.createConicGradient((Math.PI / 180) * angle, posX, posY);
		gradient.addColorStop(0, '#f1f1f1');
		gradient.addColorStop(1, this.color);

		context.beginPath();
		context.arc(posX, posY, radius, 0, 2 * Math.PI);
		context.strokeStyle = gradient;
		context.lineWidth = 4;
		context.stroke();
	}

	ngOnDestroy(): void {
		if (this.animationId) {
			cancelAnimationFrame(this.animationId);
		}
	}
}
