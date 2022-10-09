import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { environment } from 'src/environments/environment';

@Component({
	selector: 'hyr-map',
	templateUrl: './map.component.html',
	styleUrls: ['./map.component.scss'],
})
export class MapComponent implements OnInit, OnChanges {
	@Input() placeToSearchFor = '/';
	@Input() width = '';
	@Input() height = '';
	apiKey = environment.googleMapsApiKey;
	srcUrl: any;
	errorOcurred = false;
	iframeElement: HTMLElement | null = null;
	modalSchema: ModalWrapper = { title: 'others.maps.error_msg', isSubmitButtonShown: false, type: 'alert' };

	constructor(private sanitizer: DomSanitizer) {}

	ngOnInit(): void {
		this.srcUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
			`${environment.googleMapsApiPath}?key=${this.apiKey}&q=${this.placeToSearchFor}`,
		);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.placeToSearchFor) {
			this.srcUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
				`${environment.googleMapsApiPath}?key=${this.apiKey}&q=${this.placeToSearchFor}`,
			);
		}
	}

	onError(): void {
		this.errorOcurred = true;
	}
}
