import { Component, OnInit } from '@angular/core';
import { GeoMapDataService } from '@shared/components/analytics/geo-map/geo-map-data.service';

@Component({
	selector: 'hyr-geo-map',
	templateUrl: './geo-map.component.html',
	styleUrls: ['./geo-map.component.scss'],
})
export class GeoMapComponent implements OnInit {
	countriesData = [];

	constructor(private geoMapDataService: GeoMapDataService) {}

	ngOnInit(): void {
		// load himaps inside component just when needed to enhance the performance
		const highmaps = document.createElement('script');
		highmaps.setAttribute('src', 'assets/geo-map/highmaps.src.js');
		document.body.appendChild(highmaps);
		this.countriesData = this.geoMapDataService.loadMapCountries();

		highmaps.addEventListener('load', () => {
			const world = document.createElement('script');
			world.setAttribute('src', 'assets/geo-map/world.js');
			world.defer = true;
			document.body.appendChild(world);

			world.addEventListener('load', () => {
				// The script is loaded completely
				// Do something
				(window as any).Highcharts.mapChart('geo-map-container', {
					chart: {
						map: 'custom/world-palestine',
					},
					title: {
						text: '',
					},
					mapNavigation: {
						enabled: true,
						buttonOptions: {
							verticalAlign: 'bottom',
						},
					},
					colorAxis: {
						min: 0,
					},

					series: [
						{
							data: this.countriesData,
							name: 'Num. of Applicants',
						},
					],
				});
			});
		});
	}
}
