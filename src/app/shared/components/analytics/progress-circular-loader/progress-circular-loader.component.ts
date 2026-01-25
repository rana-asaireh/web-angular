import { AfterViewInit, Component, ElementRef, Input, OnDestroy, ViewChild } from '@angular/core';
import { NUMBER_ROUND_1_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-progress-circular-loader',
	templateUrl: './progress-circular-loader.component.html',
	styleUrls: ['./progress-circular-loader.component.scss'],
})
export class ProgressCircularLoaderComponent implements AfterViewInit, OnDestroy {
	@Input() size: 'sm' | 'md' | 'lg' = 'md';
	@Input() color = '#0577E4';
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
		this.startContinuousAnimation();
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
