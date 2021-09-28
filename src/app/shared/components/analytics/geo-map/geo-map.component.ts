import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-geo-map',
	templateUrl: './geo-map.component.html',
	styleUrls: ['./geo-map.component.scss'],
})
export class GeoMapComponent implements OnInit {
	@Input() countriesData: any[] = [];

	constructor() {}

	ngOnInit(): void {
		// load himaps inside component just when needed to enhance the performance
		if (!document.getElementById('highmaps-js')) {
			const highmaps = document.createElement('script');
			highmaps.setAttribute('src', 'assets/geo-map/highmaps.src.js');
			highmaps.setAttribute('id', 'highmaps-js');
			document.body.appendChild(highmaps);
			highmaps.addEventListener('load', () => {
				const world = document.createElement('script');
				world.setAttribute('src', 'assets/geo-map/world.js');
				world.defer = true;
				document.body.appendChild(world);

				world.addEventListener('load', () => {
					// The script is loaded completely
					this.loadHiChars();
				});
			});
		} else {
			this.loadHiChars();
		}
	}

	loadHiChars(): void {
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
				min: 1,
				type: 'logarithmic',
				minColor: '#fff',
				maxColor: getComputedStyle(document.documentElement).getPropertyValue('--primary'),
				stops: [
					[0, '#fff'],
					[1, getComputedStyle(document.documentElement).getPropertyValue('--primary')],
				],
			},
			series: [
				{
					data: [...this.countriesData],
					name: 'Num. of Applicants',
				},
			],
		});
	}
}
