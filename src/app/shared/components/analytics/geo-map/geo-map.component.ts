import { Component, Input, OnInit } from '@angular/core';
import { GeoLocation } from '@shared/models/dashboard-data.model';

@Component({
	selector: 'hyr-geo-map',
	templateUrl: './geo-map.component.html',
	styleUrls: ['./geo-map.component.scss'],
})
export class GeoMapComponent implements OnInit {
	@Input() countriesData: GeoLocation[] = [];

	constructor() {}

	ngOnInit(): void {
		// load himaps inside component just when needed to enhance the performance
		const highmaps = document.createElement('script');
		highmaps.setAttribute('src', 'assets/geo-map/highmaps.src.js');
		document.body.appendChild(highmaps);

		highmaps.addEventListener('load', () => {
			const world = document.createElement('script');
			world.setAttribute('src', 'assets/geo-map/world.js');
			world.defer = true;
			document.body.appendChild(world);

			world.addEventListener('load', () => {
				// The script is loaded completely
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
							data: [...this.countriesData],
							name: 'Num. of Applicants',
						},
					],
				});
			});
		});
	}
}
