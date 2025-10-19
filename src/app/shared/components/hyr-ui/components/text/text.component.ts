import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-text',
	templateUrl: './text.component.html',
	styleUrls: ['./text.component.scss'],
})
export class TextComponent implements OnInit {
	@Input() withTruncate = true;
	@Input() text = '';
	@Input() bold = false;
	@Input() capitalize = false;
	@Input() isBreakWordAll = false;
	classes = {};

	ngOnInit(): void {
		this.generateClasses();
	}

	generateClasses() {
		this.classes = {
			'text-truncate-one-line': this.withTruncate,
			'text-capitalize': this.capitalize,
			'font-weight-bold': this.bold,
			'break-word': !this.isBreakWordAll,
			'word-break-all': this.isBreakWordAll,
		};
	}
}
