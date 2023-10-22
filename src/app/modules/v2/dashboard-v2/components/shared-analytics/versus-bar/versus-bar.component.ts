import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-versus-bar',
	templateUrl: './versus-bar.component.html',
	styleUrls: ['./versus-bar.component.scss'],
})
export class VersusBarComponent implements OnInit {
	@Input() dataList = [
		{
			closed_vacancies: 128,
			open_vacancies: 50,
			key: '60db6728070e030025f120dd',
			key_as_string: 'Afghanistan',
		},
		{
			closed_vacancies: 18,
			open_vacancies: 60,
			key: '60db6728070e030025f120e1',
			key_as_string: 'Angola',
		},
		{
			closed_vacancies: 10,
			open_vacancies: 200,
			key: '60db6728070e030025f120de',
			key_as_string: 'Albania',
		},
		{
			closed_vacancies: 1,
			open_vacancies: 300,
			key: '638476510f2949acec06e2a2',
			key_as_string: 'noor city',
		},
		{
			closed_vacancies: 0,
			open_vacancies: 10,
			key: '6384e71bbbb6f14e44694588',
			key_as_string: 'DANA',
		},
	];
	@Input() chartProperties!: {
		firstChartKey?: string;
		secondChartKey?: string;
		firstChartDescription?: string;
		secondChartDescription?: string;
	};
	totalOpenedVacancies = 0;
	totalClosedVacancies = 0;

	constructor() {}

	ngOnInit(): void {
		this.dataList.forEach((element: any) => {
			if (this.chartProperties?.firstChartKey) {
				this.totalOpenedVacancies =
					element?.[this.chartProperties?.firstChartKey] > this.totalOpenedVacancies
						? element?.[this.chartProperties?.firstChartKey]
						: this.totalOpenedVacancies;
			}
			if (this.chartProperties?.secondChartKey) {
				this.totalClosedVacancies =
					element?.[this.chartProperties?.secondChartKey] > this.totalOpenedVacancies
						? element?.[this.chartProperties?.secondChartKey]
						: this.totalOpenedVacancies;
			}
		});
	}

	getHeight(value: number, total: number): number {
		return Math.ceil((value / total) * 100);
	}
}
