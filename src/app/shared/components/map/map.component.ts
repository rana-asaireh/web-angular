import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MODAL_TYPE } from '@shared/constants/general';
import { ModalType, ModalWrapper } from '@shared/models/modal-wrapper.model';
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
	// Needed to show as a modal on interview page and as a regular component on location page
	@Input() isModalMode = false;
	apiKey = environment.googleMapsApiKey;
	srcUrl: any;
	errorOcurred = false;
	iframeElement: HTMLElement | null = null;
	modalSchema: ModalWrapper = { title: 'others.interview_location_map', isSubmitButtonShown: false, type: 'info' };

	constructor(private sanitizer: DomSanitizer) {}

	ngOnInit(): void {
		this.srcUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
			`${environment.googleMapsApiPath}?key=${this.apiKey}&q=${this.placeToSearchFor}`,
		);
		this.modalSchema.type = (this.isModalMode ? MODAL_TYPE.SUBMIT : MODAL_TYPE.INFO) as ModalType;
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
