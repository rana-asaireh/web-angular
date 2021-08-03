import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';

@Component({
	selector: 'hyr-maps',
	templateUrl: './maps.component.html',
	styleUrls: ['./maps.component.scss'],
})
export class MapsComponent implements OnInit, OnChanges {
	@Input() placeToSearchFor = '/';
	@Input() width = '';
	@Input() height = '';
	apiKey = environment.googleMapsApiKey;
	srcUrl: any;
	loading = false;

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
			this.loading = true;
		}
	}

	onLoad(): void {
		this.loading = !this.loading;
	}
}
