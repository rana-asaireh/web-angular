import { Component, Input, OnInit } from '@angular/core';
import { JOB_SOURCING } from '@shared/constants/general';

@Component({
	selector: 'hyr-info-with-icon',
	templateUrl: './info-with-icon.component.html',
	styleUrls: ['./info-with-icon.component.scss'],
})
export class InfoWithIconComponent implements OnInit {
	@Input() info?: {
		count: number;
		description: string;
		icon: string;
		backgroundClass: string;
		textColor: string;
		sectionName?: string;
	};
	JOB_SOURCING = JOB_SOURCING;
	containerClass?: string;
	iconFontSizeClass?: string;
	countFontSizeClass?: string;
	descriptionTextTransformClass?: string;

	ngOnInit(): void {
		this.setSectionClassNames();
	}

	setSectionClassNames(): void {
		this.containerClass =
			this.info?.sectionName === JOB_SOURCING ? 'job-sourcing-icon-container' : 'icon-container';
		this.iconFontSizeClass = this.info?.sectionName === JOB_SOURCING ? 'fs-32' : 'fs-18';
		this.countFontSizeClass = this.info?.sectionName === JOB_SOURCING ? 'fs-32' : 'fs-20';
		this.descriptionTextTransformClass = this.info?.sectionName === JOB_SOURCING ? 'text-capitalize' : '';
	}
}
