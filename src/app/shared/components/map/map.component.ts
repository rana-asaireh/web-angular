import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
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
