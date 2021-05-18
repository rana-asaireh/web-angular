import { ActionCategory, Stage } from '@shared/models/stages.model';
import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-checklist-category',
	templateUrl: './checklist-category.component.html',
	styleUrls: ['./checklist-category.component.scss'],
})
export class ChecklistCategoryComponent implements OnInit {
	@Input() category!: ActionCategory;
	@Input() currentStage!: Stage;
	@Input() applicationId = '';

	constructor() {}

	ngOnInit(): void {}
}
