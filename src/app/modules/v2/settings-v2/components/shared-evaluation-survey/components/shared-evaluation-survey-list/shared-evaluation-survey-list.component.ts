import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { EvaluationForm, EvaluationForms } from '@shared/models/evaluation-forms.model';
import { Survey, Surveys } from '@shared/models/survey.model';

@Component({
	selector: 'hyr-shared-evaluation-survey-list',
	templateUrl: './shared-evaluation-survey-list.component.html',
	styleUrls: ['./shared-evaluation-survey-list.component.scss'],
})
export class SharedEvaluationSurveyListComponent implements OnChanges {
	@Input() forms!: Surveys | EvaluationForms;
	@Input() canDelete = false;
	@Input() canCreate = false;
	@Input() canUpdate = false;
	@Input() loaded = false;
	@Input() noResultsFound = false;
	@Input() searchQuery!: any;
	@Output() createButtonClicked = new EventEmitter<any>();
	@Output() pageChanged = new EventEmitter<any>();
	@Output() editClicked = new EventEmitter<any>();
	@Output() deleteClicked = new EventEmitter<any>();
	items?: Iterable<EvaluationForm | Survey>;
	isLoading = true;

	// alertType = ALERT_TYPES.SUCCESS;

	constructor(private router: Router, public paginationService: PaginationService) {}
	ngOnChanges(): void {
		this.items = this.forms.docs as Iterable<EvaluationForm | Survey>;
		this.items = [...this.items];
		console.log(this.items);
	}

	reset($event: FormGroup): void {
		$event.reset();
		// this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
