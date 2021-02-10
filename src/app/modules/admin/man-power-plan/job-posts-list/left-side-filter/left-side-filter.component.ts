import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-left-side-filter',
	templateUrl: './left-side-filter.component.html',
	styleUrls: ['./left-side-filter.component.scss'],
})
export class LeftSideFilterComponent implements OnInit {
	levels = ['level1', 'level2', 'level3', 'level4'];
	units = ['unit1', 'unit2', 'unit3', 'unit4'];

	constructor() {}

	ngOnInit(): void {}

	log(event: any, id: string): void {
		console.log(event);
		console.log(id);
		const x = document.getElementById(id) as HTMLElement;
		if (event) {
			x.innerHTML = '-';
		} else {
			x.innerHTML = '+';
		}
	}
}
