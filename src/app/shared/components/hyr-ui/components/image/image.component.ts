import { Component, OnInit, Input, OnChanges, SimpleChanges } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { ProfileService } from '@v2/profile-v2/services/profile.service';
import { isNotNullable } from '@shared/utilities/object';
import { rounded } from '@shared/models/image.model';

@Component({
	selector: 'hyr-image',
	templateUrl: './image.component.html',
	styleUrls: ['./image.component.scss'],
})
export class ImageComponent implements OnInit, OnChanges {
	@Input() url?: string = '';
	@Input() height?: number = 160;
	@Input() width?: number = 160;
	@Input() rounded?: rounded = 'rounded';
	@Input() icon?: string = 'ri-user-2-fill';
	@Input() iconClasses: { size: string; color: string; fontWeight: string; backgroundColor: string } = {
		size: 'fs-40',
		color: 'text-primary',
		fontWeight: 'font-weight-bolder',
		backgroundColor: 'bg-primary-100',
	};
	image?: SafeUrl = '';
	isLoading = true;
	constructor(private profileService: ProfileService) {}
	ngOnInit(): void {
		if (!this.url) {
			this.isLoading = false;
		}
	}
	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.url && isNotNullable(this.url) && this.url) {
			this.profileService.getUserProfilePicture(this.url).subscribe(result => {
				const img = new Image();
				img.src = result.imgUrl;
				img.addEventListener('error', () => {
					this.isLoading = false;
				});
				img.addEventListener('load', () => {
					this.image = result.sanitizedImg;
					this.isLoading = false;
				});
			});
		} else {
			this.isLoading = false;
		}
	}
	handleImageError(): void {
		this.isLoading = true;
	}
}
