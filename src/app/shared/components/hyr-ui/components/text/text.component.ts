import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-text',
	templateUrl: './text.component.html',
	styleUrls: ['./text.component.scss'],
})
export class TextComponent implements OnInit {
	@Input() withTruncate = false;
	@Input() text = '';
	@Input() bold = false;
	@Input() capitalize = false;
	classes = {};

	ngOnInit(): void {
		this.generateClasses();
	}

	generateClasses() {
		this.classes = {
			'text-truncate-one-line word-break-all': this.withTruncate,
			'break-word': !this.withTruncate,
			'text-capitalize': this.capitalize,
			'font-weight-bold': this.bold,
		};
	}
}
