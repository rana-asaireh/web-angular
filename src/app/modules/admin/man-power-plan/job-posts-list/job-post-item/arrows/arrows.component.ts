import { Component, OnInit, Input } from '@angular/core';

@Component({
	selector: 'hyr-arrows',
	templateUrl: './arrows.component.html',
	styleUrls: ['./arrows.component.scss'],
})
export class ArrowsComponent implements OnInit {
	@Input() steps: any[] = [];
	constructor() {}

	ngOnInit(): void {}

	getClassName(index: number): string {
		if (this.steps[index].status === 'approved') {
			return 'bg-success';
		} else if (this.steps[index].status === 'rejected') {
			return 'bg-danger';
		}
		return '';
	}
}
