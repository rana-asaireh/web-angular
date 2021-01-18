import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-sectors',
	templateUrl: './sectors.component.html',
})
export class SectorsComponent implements OnInit {
	constructor() {}

	ngOnInit(): void {}

	onDelete(id: string): void {
		console.log('delete: ' + id);
	}
	onEdit(id: string): void {
		console.log('edit: ' + id);
	}
}
