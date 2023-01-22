import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { JobQuestionsGroup } from '@shared/models/job-questions.model';
@Component({
	selector: 'hyr-job-questions-builder-item',
	templateUrl: './job-questions-builder-item.component.html',
	styleUrls: ['./job-questions-builder-item.component.scss'],
})
export class JobQuestionsBuilderItemComponent implements OnInit {
	@Input() jobQuestionsGroupItem!: JobQuestionsGroup;
	@Input() isCanDelete = false;
	@Input() isCanUpdate = false;
	@Input() isCanRestore = false;
	@Output() deleteClicked = new EventEmitter();
	@Output() updateClicked = new EventEmitter();
	@Output() restoreClicked = new EventEmitter();

	constructor() {}

	ngOnInit(): void {}
}
