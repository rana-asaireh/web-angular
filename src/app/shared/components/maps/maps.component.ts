import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component, Input, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { GoogleMap } from '@angular/google-maps';
import { combineLatest, Observable, of } from 'rxjs';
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
	@ViewChildren('searchField') searchField!: QueryList<any>;
	@ViewChildren(GoogleMap) map!: QueryList<GoogleMap>;

	formGroup = new FormGroup({});
	locationName = new TextBox({
		key: 'locationName',
		label: 'settings.dropdown_values.locations.location_name',
		placeholder: '',
		validation: { required: true },
	});
	apiLoaded: Observable<boolean>;
	markerOptions: google.maps.MarkerOptions = { draggable: false };
	markerPositions: google.maps.LatLngLiteral[] = [];

	constructor(httpClient: HttpClient, private inputGeneratorService: InputsGeneratorService) {
		this.apiLoaded = httpClient
			.jsonp(
				'https://maps.googleapis.com/maps/api/js?key=AIzaSyALA8y1kknEvm94MntDQpvljXanJ13zni8&libraries=places',
				'callback',
			)
			.pipe(
				map(() => true),
				catchError(() => of(false)),
			);
	}

	ngOnInit(): void {
		this.formGroup.addControl('locationName', this.inputGeneratorService.generateFormControl(this.locationName));
	}

	ngAfterViewInit(): void {
		// console.log(this.searchField);
		// console.log(this.map);
		// new google.maps.places.SearchBox(this.searchField.nativeElement);
		// this.map.controls[google.maps.ControlPosition.TOP_CENTER].push(this.searchField.nativeElement);

		// this.map.changes.subscribe((comps: QueryList <GoogleMap>) =>
		// {
		//     console.log(comps.first);
		// });

		// this.searchField.changes.subscribe((comps: QueryList <any>) =>
		// {
		//     console.log(comps.first);
		// });

		combineLatest([this.map.changes, this.searchField.changes]).subscribe(([comps, comps2]) => {
			const search = comps2.first;
			const mmap = comps.first;
			const searchBox = new google.maps.places.SearchBox(search.nativeElement);
			mmap.controls[google.maps.ControlPosition.TOP_CENTER].push(search.nativeElement);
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
		// console.log(this.searchField);
		// console.log(this.map);
		this.markerPositions.push(event.latLng);
	}
}
