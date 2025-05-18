import { Component, Input } from '@angular/core';
import { rounded } from '@shared/models/image.model';

@Component({
	selector: 'hyr-skeleton-loader',
	templateUrl: './skeleton-loader.component.html',
	styleUrls: ['./skeleton-loader.component.scss'],
})
export class SkeletonLoaderComponent {
	@Input() minHeight = '40px';
	@Input() rounded?: rounded = 'rounded-lg';
}
