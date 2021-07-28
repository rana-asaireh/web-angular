import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, Input, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { GoogleMap } from '@angular/google-maps';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { TextBox } from '../form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-maps',
	templateUrl: './maps.component.html',
	styleUrls: ['./maps.component.scss'],
})
export class MapsComponent implements OnInit, AfterViewInit {
	@Input() width: any;
	@Input() height: any;
	@Input() options!: google.maps.MapOptions;
	@ViewChildren(GoogleMap) map!: QueryList<GoogleMap>;

	formGroup = new FormGroup({});
	mapSearchFieldInput = new TextBox({
		key: 'mapSearchFieldInput',
		label: '',
		placeholder: '',
		config: {
			classes: 'w-75',
		},
		validation: { required: true },
	});
	apiLoaded: Observable<boolean>;
	markerOptions: google.maps.MarkerOptions = { draggable: false };
	markerPositions: google.maps.LatLngLiteral[] = [];

	constructor(httpClient: HttpClient, private inputGeneratorService: InputsGeneratorService) {
		this.apiLoaded = httpClient
			.jsonp(
				'https://maps.googleapis.com/maps/api/js?key=AIzaSyDmo7PHzc55S4pseVdHxsacfueGbqD88oY&sensor=false&libraries=places&_=1627466597739',
				'callback',
			)
			.pipe(
				map(() => true),
				catchError(() => of(false)),
			);
	}

	ngOnInit(): void {
		this.formGroup.addControl(
			'mapSearchFieldInput',
			this.inputGeneratorService.generateFormControl(this.mapSearchFieldInput),
		);
	}

	ngAfterViewInit(): void {
		this.map.changes.subscribe((comps: QueryList<GoogleMap>) => {
			const mmap = comps.first;
			const input = document.querySelector('input[name="mapSearchFieldInput"]');
			const searchBox = new google.maps.places.SearchBox(input as any);
			mmap.controls[google.maps.ControlPosition.TOP_CENTER].push(input as any);
			searchBox.addListener('places_changed', () => {
				const places = searchBox.getPlaces();
				if (places.length === 0) {
					return;
				}
				const bounds = new google.maps.LatLngBounds();
				places.forEach(place => {
					if (!place.geometry || !place.geometry.location) {
						return;
					}
					if (place.geometry.viewport) {
						// only geocodes have viewport
						bounds.union(place.geometry.viewport);
					} else {
						bounds.extend(place.geometry.location);
					}
				});
				(mmap as GoogleMap).fitBounds(bounds);
			});
		});
	}

	addMarker(event: any): void {
		this.markerPositions.push(event.latLng);
	}
}
