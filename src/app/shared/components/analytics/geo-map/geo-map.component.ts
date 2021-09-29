import { Component, Input, OnInit } from '@angular/core';
import { apiPaths } from '@shared/api-paths';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { ListService } from '../../../../modules/admin/dropdown-values/list/list.service';
import { AnalyticsDetailsModalComponent } from '@shared/components/analytics/analytics-details-modal/analytics-details-modal.component';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-geo-map',
	templateUrl: './geo-map.component.html',
	styleUrls: ['./geo-map.component.scss'],
})
export class GeoMapComponent implements OnInit {
	@Input() countriesData: any[] = [];
	analyticsDetailsModalReference: NgbModalRef | null = null;

	constructor(private listService: ListService, public modalService: NgbModal) {}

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
		const thisRef = this;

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
			plotOptions: {
				series: {
					events: {
						click(e: any): void {
							console.log(e.point);
							console.log(e.point.name);
							thisRef.listService
								.getList(
									apiPaths.admin.dropdownValues.countries,
									{ name: e.point.name },
									DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
								)
								.subscribe((data: any) => {
									// TODO show popup
									console.log(data.docs[0]);
									thisRef.showQuestionBuilderModal();
								});
						},
					},
				},
			},
		});
	}

	showQuestionBuilderModal(): void {
		this.analyticsDetailsModalReference = this.modalService.open(AnalyticsDetailsModalComponent, {
			size: 'md',
			centered: true,
		});

		this.analyticsDetailsModalReference.result.then(
			() => {},
			() => {},
		);
	}
}
