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
	@Input() isTag = false;
	@Input() tagBgClass = 'bg-primary-100';
	classes = {};

	ngOnInit(): void {
		this.generateClasses();
	}

	generateClasses() {
		const tagClasses = `p-2 text-primary ${this.tagBgClass} fit-width-content rounded fs-14`;
		this.classes = {
			'text-truncate-one-line': this.withTruncate,
			'text-capitalize': this.capitalize,
			'font-weight-bold': this.bold,
			[tagClasses]: this.isTag,
		};
	}
}
